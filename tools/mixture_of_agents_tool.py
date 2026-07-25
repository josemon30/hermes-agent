#!/usr/bin/env python3
"""
Mixture-of-Agents Tool Module

This module implements the Mixture-of-Agents (MoA) methodology that leverages
the collective strengths of multiple LLMs through a layered architecture to
achieve state-of-the-art performance on complex reasoning tasks.

Based on the research paper: "Mixture-of-Agents Enhances Large Language Model Capabilities"
by Junlin Wang et al. (arXiv:2406.04692v1)

Key Features:
- Multi-layer LLM collaboration for enhanced reasoning
- Parallel processing of reference models for efficiency
- Intelligent aggregation and synthesis of diverse responses
- Specialized for extremely difficult problems requiring intense reasoning
- Optimized for coding, mathematics, and complex analytical tasks

Available Tool:
- mixture_of_agents_tool: Process complex queries using multiple frontier models

Architecture:
1. Reference models generate diverse initial responses in parallel
2. Aggregator model synthesizes responses into a high-quality output
3. Multiple layers can be used for iterative refinement (future enhancement)

Models Used (hybrid, by default):
- Reference Models: a mix of local Ollama models (free, parallel, run on your
  own hardware) and frontier OpenRouter models
- Aggregator Model: claude-opus-4.6 via OpenRouter (highest capability for synthesis)

Local Ollama Support:
    Any entry in REFERENCE_MODELS (or AGGREGATOR_MODEL) prefixed with
    "ollama/" is routed to a local Ollama server instead of OpenRouter, e.g.
    "ollama/qwen2.5:14b". This lets reference models run for free on local
    hardware while the aggregator still uses a strong cloud model for
    synthesis -- or the whole pipeline can run fully local if every model is
    ollama-prefixed. If the local Ollama server is unreachable, that
    reference model fails fast (no wasted retries) and the tool falls back
    to whichever reference models did respond, per MIN_SUCCESSFUL_REFERENCES.

Configuration:
    To customize the MoA setup, modify the configuration constants at the top
    of this file, or override them per-deployment via the `moa:` section of
    config.yaml (see cli-config.yaml.example):
    - REFERENCE_MODELS: List of models for generating diverse initial responses
    - AGGREGATOR_MODEL: Model used to synthesize the final response
    - REFERENCE_TEMPERATURE/AGGREGATOR_TEMPERATURE: Sampling temperatures
    - MIN_SUCCESSFUL_REFERENCES: Minimum successful models needed to proceed
    - ollama_base_url: Local Ollama server endpoint (default http://localhost:11434/v1)

Usage:
    from mixture_of_agents_tool import mixture_of_agents_tool
    import asyncio
    
    # Process a complex query
    result = await mixture_of_agents_tool(
        user_prompt="Solve this complex mathematical proof..."
    )
"""

import json
import logging
import os
import asyncio
import datetime
from typing import Dict, Any, List, Optional
from tools.openrouter_client import get_async_client as _get_openrouter_client, check_api_key as check_openrouter_api_key
from agent.auxiliary_client import extract_content_or_reasoning
from tools.debug_helpers import DebugSession
import sys

logger = logging.getLogger(__name__)

# Configuration for MoA processing
# Reference models - these generate diverse initial responses in parallel.
# Hybrid by default: "ollama/<tag>" entries run for free on a local Ollama
# server (see _get_ollama_client below); the rest route through OpenRouter.
# Local entries that fail (Ollama not running, model not pulled) fail fast
# and simply drop out -- MIN_SUCCESSFUL_REFERENCES still governs the floor.
REFERENCE_MODELS = [
    "ollama/qwen2.5:14b",
    "ollama/llama3.1:8b",
    "anthropic/claude-opus-4.6",
    "deepseek/deepseek-v3.2",
]

# Aggregator model - synthesizes reference responses into final output.
# Prefer the strongest synthesis model in the current OpenRouter lineup.
# Can also be "ollama/<tag>" for a fully local pipeline.
AGGREGATOR_MODEL = "anthropic/claude-opus-4.6"

# Default local Ollama endpoint (OpenAI-compatible). Overridable via
# moa.ollama_base_url in config.yaml or the OLLAMA_BASE_URL env var.
DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434/v1"

_OLLAMA_MODEL_PREFIXES = ("ollama/", "ollama:")

# Substrings identifying "service unreachable" errors (local Ollama server
# not running, wrong port, etc.) as opposed to transient rate limits or
# invalid requests. These fail fast instead of burning through the retry
# loop's exponential backoff, since retrying a dead local server wastes the
# whole MoA call's latency waiting on a model that was never going to answer.
_UNREACHABLE_ERROR_MARKERS = (
    "connection refused",
    "connect call failed",
    "errno 111",
    "connection error",
    "failed to establish a new connection",
    "cannot connect to host",
    "name or service not known",
    "max retries exceeded",
    "connecterror",
)


def _load_moa_config() -> Dict[str, Any]:
    """Load the `moa:` section from CLI_CONFIG or persistent config.yaml.

    Mirrors tools/delegate_tool.py's _load_config() pattern so `moa.*`
    settings are picked up regardless of entry point (CLI, gateway, cron).
    """
    try:
        from cli import CLI_CONFIG

        cfg = CLI_CONFIG.get("moa") or {}
        if cfg:
            return cfg
    except Exception:
        pass
    try:
        from hermes_cli.config import load_config

        full = load_config()
        return full.get("moa") or {}
    except Exception:
        return {}


def _split_ollama_model(model: str) -> Optional[str]:
    """Return the bare Ollama model tag if `model` is ollama-prefixed, else None."""
    for prefix in _OLLAMA_MODEL_PREFIXES:
        if model.startswith(prefix):
            return model[len(prefix):]
    return None


def _get_ollama_base_url() -> str:
    cfg = _load_moa_config()
    return (
        str(cfg.get("ollama_base_url") or "").strip()
        or os.getenv("OLLAMA_BASE_URL", "").strip()
        or DEFAULT_OLLAMA_BASE_URL
    )


def _get_ollama_client(model: str):
    """Build an async OpenAI-compatible client pointed at the local Ollama server.

    Reuses the centralized provider router (resolve_provider_client) so auth
    headers, retries, and client construction stay consistent with the rest
    of Hermes rather than hand-rolling a new client.
    """
    from agent.auxiliary_client import resolve_provider_client

    base_url = _get_ollama_base_url()
    client, resolved_model = resolve_provider_client(
        "custom",
        model=model,
        async_mode=True,
        explicit_base_url=base_url,
        explicit_api_key="ollama",
    )
    if client is None:
        raise ValueError(f"Could not build local Ollama client for '{model}' (base_url={base_url})")
    return client, resolved_model


def _resolve_moa_client_and_model(model: str):
    """Route a MoA model slug to its client.

    "ollama/<tag>" -> local Ollama server; anything else -> shared OpenRouter
    client. Returns (client, bare_model_name_for_api_call).
    """
    ollama_model = _split_ollama_model(model)
    if ollama_model is not None:
        return _get_ollama_client(ollama_model)
    return _get_openrouter_client(), model


def _is_unreachable_error(error_str: str) -> bool:
    """True when an error looks like 'service not running' rather than a
    transient rate limit/invalid-request error that's worth retrying."""
    lowered = error_str.lower()
    return any(marker in lowered for marker in _UNREACHABLE_ERROR_MARKERS)

# Temperature settings optimized for MoA performance
REFERENCE_TEMPERATURE = 0.6  # Balanced creativity for diverse perspectives
AGGREGATOR_TEMPERATURE = 0.4  # Focused synthesis for consistency

# Failure handling configuration
MIN_SUCCESSFUL_REFERENCES = 1  # Minimum successful reference models needed to proceed

# System prompt for the aggregator model (from the research paper)
AGGREGATOR_SYSTEM_PROMPT = """You have been provided with a set of responses from various open-source models to the latest user query. Your task is to synthesize these responses into a single, high-quality response. It is crucial to critically evaluate the information provided in these responses, recognizing that some of it may be biased or incorrect. Your response should not simply replicate the given answers but should offer a refined, accurate, and comprehensive reply to the instruction. Ensure your response is well-structured, coherent, and adheres to the highest standards of accuracy and reliability.

Responses from models:"""

_debug = DebugSession("moa_tools", env_var="MOA_TOOLS_DEBUG")


def _construct_aggregator_prompt(system_prompt: str, responses: List[str]) -> str:
    """
    Construct the final system prompt for the aggregator including all model responses.
    
    Args:
        system_prompt (str): Base system prompt for aggregation
        responses (List[str]): List of responses from reference models
        
    Returns:
        str: Complete system prompt with enumerated responses
    """
    response_text = "\n".join([f"{i+1}. {response}" for i, response in enumerate(responses)])
    return f"{system_prompt}\n\n{response_text}"


async def _run_reference_model_safe(
    model: str,
    user_prompt: str,
    temperature: float = REFERENCE_TEMPERATURE,
    max_tokens: int = 32000,
    max_retries: int = 6
) -> tuple[str, str, bool]:
    """
    Run a single reference model with retry logic and graceful failure handling.
    
    Args:
        model (str): Model identifier to use
        user_prompt (str): The user's query
        temperature (float): Sampling temperature for response generation
        max_tokens (int): Maximum tokens in response
        max_retries (int): Maximum number of retry attempts
        
    Returns:
        tuple[str, str, bool]: (model_name, response_content_or_error, success_flag)
    """
    try:
        client, api_model = _resolve_moa_client_and_model(model)
    except Exception as e:
        error_msg = f"{model} failed to build client: {e}"
        logger.error("%s", error_msg, exc_info=True)
        return model, error_msg, False

    for attempt in range(max_retries):
        try:
            logger.info("Querying %s (attempt %s/%s)", model, attempt + 1, max_retries)

            # Build parameters for the API call
            api_params = {
                "model": api_model,
                "messages": [{"role": "user", "content": user_prompt}],
                "max_tokens": max_tokens,
                "extra_body": {
                    "reasoning": {
                        "enabled": True,
                        "effort": "xhigh"
                    }
                }
            }

            # GPT models (especially gpt-4o-mini) don't support custom temperature values
            # Only include temperature for non-GPT models
            if not api_model.lower().startswith('gpt-'):
                api_params["temperature"] = temperature

            response = await client.chat.completions.create(**api_params)

            content = extract_content_or_reasoning(response)
            if not content:
                # Reasoning-only response — let the retry loop handle it
                logger.warning("%s returned empty content (attempt %s/%s), retrying", model, attempt + 1, max_retries)
                if attempt < max_retries - 1:
                    await asyncio.sleep(min(2 ** (attempt + 1), 60))
                    continue
            logger.info("%s responded (%s characters)", model, len(content))
            return model, content, True

        except Exception as e:
            error_str = str(e)

            if _is_unreachable_error(error_str):
                # Local Ollama server (or other endpoint) isn't reachable --
                # retrying with exponential backoff just delays the whole MoA
                # call for a model that was never going to answer. Fail fast.
                error_msg = f"{model} unreachable, skipping retries: {error_str}"
                logger.warning("%s", error_msg)
                return model, error_msg, False

            # Keep retry-path logging concise; full tracebacks are reserved for
            # terminal failure paths so long-running MoA retries don't flood logs.
            if "invalid" in error_str.lower():
                logger.warning("%s invalid request error (attempt %s): %s", model, attempt + 1, error_str)
            elif "rate" in error_str.lower() or "limit" in error_str.lower():
                logger.warning("%s rate limit error (attempt %s): %s", model, attempt + 1, error_str)
            else:
                logger.warning("%s unknown error (attempt %s): %s", model, attempt + 1, error_str)

            if attempt < max_retries - 1:
                # Exponential backoff for rate limiting: 2s, 4s, 8s, 16s, 32s, 60s
                sleep_time = min(2 ** (attempt + 1), 60)
                logger.info("Retrying in %ss...", sleep_time)
                await asyncio.sleep(sleep_time)
            else:
                error_msg = f"{model} failed after {max_retries} attempts: {error_str}"
                logger.error("%s", error_msg, exc_info=True)
                return model, error_msg, False


async def _run_aggregator_model(
    system_prompt: str,
    user_prompt: str,
    temperature: float = AGGREGATOR_TEMPERATURE,
    max_tokens: int = None,
    model: Optional[str] = None,
) -> str:
    """
    Run the aggregator model to synthesize the final response.

    Args:
        system_prompt (str): System prompt with all reference responses
        user_prompt (str): Original user query
        temperature (float): Focused temperature for consistent aggregation
        max_tokens (int): Maximum tokens in final response
        model (str): Aggregator model to use (defaults to AGGREGATOR_MODEL;
            may be "ollama/<tag>" to run locally)

    Returns:
        str: Synthesized final response
    """
    agg_model = model or AGGREGATOR_MODEL
    logger.info("Running aggregator model: %s", agg_model)

    client, api_model = _resolve_moa_client_and_model(agg_model)

    # Build parameters for the API call
    api_params = {
        "model": api_model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        "max_tokens": max_tokens,
        "extra_body": {
            "reasoning": {
                "enabled": True,
                "effort": "xhigh"
            }
        }
    }

    # GPT models (especially gpt-4o-mini) don't support custom temperature values
    # Only include temperature for non-GPT models
    if not api_model.lower().startswith('gpt-'):
        api_params["temperature"] = temperature

    response = await client.chat.completions.create(**api_params)

    content = extract_content_or_reasoning(response)

    # Retry once on empty content (reasoning-only response)
    if not content:
        logger.warning("Aggregator returned empty content, retrying once")
        response = await client.chat.completions.create(**api_params)
        content = extract_content_or_reasoning(response)

    logger.info("Aggregation complete (%s characters)", len(content))
    return content


async def mixture_of_agents_tool(
    user_prompt: str,
    reference_models: Optional[List[str]] = None,
    aggregator_model: Optional[str] = None
) -> str:
    """
    Process a complex query using the Mixture-of-Agents methodology.
    
    This tool leverages multiple frontier language models to collaboratively solve
    extremely difficult problems requiring intense reasoning. It's particularly
    effective for:
    - Complex mathematical proofs and calculations
    - Advanced coding problems and algorithm design
    - Multi-step analytical reasoning tasks
    - Problems requiring diverse domain expertise
    - Tasks where single models show limitations
    
    The MoA approach uses a fixed 2-layer architecture:
    1. Layer 1: Multiple reference models generate diverse responses in parallel (temp=0.6)
    2. Layer 2: Aggregator model synthesizes the best elements into final response (temp=0.4)
    
    Args:
        user_prompt (str): The complex query or problem to solve
        reference_models (Optional[List[str]]): Custom reference models to use
        aggregator_model (Optional[str]): Custom aggregator model to use
    
    Returns:
        str: JSON string containing the MoA results with the following structure:
             {
                 "success": bool,
                 "response": str,
                 "models_used": {
                     "reference_models": List[str],
                     "aggregator_model": str
                 },
                 "processing_time": float
             }
    
    Raises:
        Exception: If MoA processing fails or API key is not set
    """
    start_time = datetime.datetime.now()
    
    debug_call_data = {
        "parameters": {
            "user_prompt": user_prompt[:200] + "..." if len(user_prompt) > 200 else user_prompt,
            "reference_models": reference_models or REFERENCE_MODELS,
            "aggregator_model": aggregator_model or AGGREGATOR_MODEL,
            "reference_temperature": REFERENCE_TEMPERATURE,
            "aggregator_temperature": AGGREGATOR_TEMPERATURE,
            "min_successful_references": MIN_SUCCESSFUL_REFERENCES
        },
        "error": None,
        "success": False,
        "reference_responses_count": 0,
        "failed_models_count": 0,
        "failed_models": [],
        "final_response_length": 0,
        "processing_time_seconds": 0,
        "models_used": {}
    }
    
    try:
        logger.info("Starting Mixture-of-Agents processing...")
        logger.info("Query: %s", user_prompt[:100])

        # Use provided models, then config.yaml `moa:` overrides, then defaults
        moa_cfg = _load_moa_config()
        ref_models = reference_models or moa_cfg.get("reference_models") or REFERENCE_MODELS
        agg_model = aggregator_model or moa_cfg.get("aggregator_model") or AGGREGATOR_MODEL

        # Only require an OpenRouter key when at least one configured model
        # actually routes there -- a fully-local ("ollama/*") setup needs no
        # cloud credentials at all.
        needs_openrouter = any(_split_ollama_model(m) is None for m in ref_models) or (
            _split_ollama_model(agg_model) is None
        )
        if needs_openrouter and not os.getenv("OPENROUTER_API_KEY"):
            raise ValueError(
                "OPENROUTER_API_KEY environment variable not set "
                "(required because reference_models/aggregator_model include non-Ollama entries)"
            )

        logger.info("Using %s reference models in 2-layer MoA architecture", len(ref_models))
        
        # Layer 1: Generate diverse responses from reference models (with failure handling)
        logger.info("Layer 1: Generating reference responses...")
        model_results = await asyncio.gather(*[
            _run_reference_model_safe(model, user_prompt, REFERENCE_TEMPERATURE)
            for model in ref_models
        ])
        
        # Separate successful and failed responses
        successful_responses = []
        failed_models = []
        
        for model_name, content, success in model_results:
            if success:
                successful_responses.append(content)
            else:
                failed_models.append(model_name)
        
        successful_count = len(successful_responses)
        failed_count = len(failed_models)
        
        logger.info("Reference model results: %s successful, %s failed", successful_count, failed_count)
        
        if failed_models:
            logger.warning("Failed models: %s", ', '.join(failed_models))
        
        # Check if we have enough successful responses to proceed
        if successful_count < MIN_SUCCESSFUL_REFERENCES:
            raise ValueError(f"Insufficient successful reference models ({successful_count}/{len(ref_models)}). Need at least {MIN_SUCCESSFUL_REFERENCES} successful responses.")
        
        debug_call_data["reference_responses_count"] = successful_count
        debug_call_data["failed_models_count"] = failed_count
        debug_call_data["failed_models"] = failed_models
        
        # Layer 2: Aggregate responses using the aggregator model
        logger.info("Layer 2: Synthesizing final response...")
        aggregator_system_prompt = _construct_aggregator_prompt(
            AGGREGATOR_SYSTEM_PROMPT, 
            successful_responses
        )
        
        final_response = await _run_aggregator_model(
            aggregator_system_prompt,
            user_prompt,
            AGGREGATOR_TEMPERATURE,
            model=agg_model,
        )
        
        # Calculate processing time
        end_time = datetime.datetime.now()
        processing_time = (end_time - start_time).total_seconds()
        
        logger.info("MoA processing completed in %.2f seconds", processing_time)
        
        # Prepare successful response (only final aggregated result, minimal fields)
        result = {
            "success": True,
            "response": final_response,
            "models_used": {
                "reference_models": ref_models,
                "aggregator_model": agg_model
            }
        }
        
        debug_call_data["success"] = True
        debug_call_data["final_response_length"] = len(final_response)
        debug_call_data["processing_time_seconds"] = processing_time
        debug_call_data["models_used"] = result["models_used"]
        
        # Log debug information
        _debug.log_call("mixture_of_agents_tool", debug_call_data)
        _debug.save()
        
        return json.dumps(result, indent=2, ensure_ascii=False)
        
    except Exception as e:
        error_msg = f"Error in MoA processing: {str(e)}"
        logger.error("%s", error_msg, exc_info=True)
        
        # Calculate processing time even for errors
        end_time = datetime.datetime.now()
        processing_time = (end_time - start_time).total_seconds()
        
        # Prepare error response (minimal fields)
        result = {
            "success": False,
            "response": "MoA processing failed. Please try again or use a single model for this query.",
            "models_used": {
                "reference_models": reference_models or REFERENCE_MODELS,
                "aggregator_model": aggregator_model or AGGREGATOR_MODEL
            },
            "error": error_msg
        }
        
        debug_call_data["error"] = error_msg
        debug_call_data["processing_time_seconds"] = processing_time
        _debug.log_call("mixture_of_agents_tool", debug_call_data)
        _debug.save()
        
        return json.dumps(result, indent=2, ensure_ascii=False)


def check_moa_requirements() -> bool:
    """
    Check if all requirements for MoA tools are met.

    A fully-local configuration (every reference model AND the aggregator
    prefixed with "ollama/") needs no cloud credentials at all. Otherwise
    OPENROUTER_API_KEY is required for whichever models route there.

    Returns:
        bool: True if requirements are met, False otherwise
    """
    cfg = _load_moa_config()
    ref_models = cfg.get("reference_models") or REFERENCE_MODELS
    agg_model = cfg.get("aggregator_model") or AGGREGATOR_MODEL
    needs_openrouter = any(_split_ollama_model(m) is None for m in ref_models) or (
        _split_ollama_model(agg_model) is None
    )
    if not needs_openrouter:
        return True
    return check_openrouter_api_key()



def get_moa_configuration() -> Dict[str, Any]:
    """
    Get the current MoA configuration settings (config.yaml overrides applied).

    Returns:
        Dict[str, Any]: Dictionary containing all configuration parameters
    """
    cfg = _load_moa_config()
    ref_models = cfg.get("reference_models") or REFERENCE_MODELS
    agg_model = cfg.get("aggregator_model") or AGGREGATOR_MODEL
    return {
        "reference_models": ref_models,
        "aggregator_model": agg_model,
        "reference_temperature": REFERENCE_TEMPERATURE,
        "aggregator_temperature": AGGREGATOR_TEMPERATURE,
        "min_successful_references": MIN_SUCCESSFUL_REFERENCES,
        "total_reference_models": len(ref_models),
        "failure_tolerance": f"{len(ref_models) - MIN_SUCCESSFUL_REFERENCES}/{len(ref_models)} models can fail",
        "ollama_base_url": _get_ollama_base_url(),
    }


if __name__ == "__main__":
    """
    Simple test/demo when run directly
    """
    print("🤖 Mixture-of-Agents Tool Module")
    print("=" * 50)
    
    # Check if API key is available
    api_available = check_openrouter_api_key()
    
    if not api_available:
        print("❌ OPENROUTER_API_KEY environment variable not set")
        print("Please set your API key: export OPENROUTER_API_KEY='your-key-here'")
        print("Get API key at: https://openrouter.ai/")
        sys.exit(1)
    else:
        print("✅ OpenRouter API key found")
    
    print("🛠️  MoA tools ready for use!")
    
    # Show current configuration
    config = get_moa_configuration()
    print("\n⚙️  Current Configuration:")
    print(f"  🤖 Reference models ({len(config['reference_models'])}): {', '.join(config['reference_models'])}")
    print(f"  🧠 Aggregator model: {config['aggregator_model']}")
    print(f"  🌡️  Reference temperature: {config['reference_temperature']}")
    print(f"  🌡️  Aggregator temperature: {config['aggregator_temperature']}")
    print(f"  🛡️  Failure tolerance: {config['failure_tolerance']}")
    print(f"  📊 Minimum successful models: {config['min_successful_references']}")
    
    # Show debug mode status
    if _debug.active:
        print(f"\n🐛 Debug mode ENABLED - Session ID: {_debug.session_id}")
        print(f"   Debug logs will be saved to: ./logs/moa_tools_debug_{_debug.session_id}.json")
    else:
        print("\n🐛 Debug mode disabled (set MOA_TOOLS_DEBUG=true to enable)")
    
    print("\nBasic usage:")
    print("  from mixture_of_agents_tool import mixture_of_agents_tool")
    print("  import asyncio")
    print("")
    print("  async def main():")
    print("      result = await mixture_of_agents_tool(")
    print("          user_prompt='Solve this complex mathematical proof...'")
    print("      )")
    print("      print(result)")
    print("  asyncio.run(main())")
    
    print("\nBest use cases:")
    print("  - Complex mathematical proofs and calculations")
    print("  - Advanced coding problems and algorithm design")
    print("  - Multi-step analytical reasoning tasks")
    print("  - Problems requiring diverse domain expertise")
    print("  - Tasks where single models show limitations")
    
    print("\nPerformance characteristics:")
    print("  - Higher latency due to multiple model calls")
    print("  - Significantly improved quality for complex tasks")
    print("  - Parallel processing for efficiency")
    print(f"  - Optimized temperatures: {REFERENCE_TEMPERATURE} for reference models, {AGGREGATOR_TEMPERATURE} for aggregation")
    print("  - Token-efficient: only returns final aggregated response")
    print("  - Resilient: continues with partial model failures")
    print("  - Configurable: easy to modify models and settings at top of file")
    print("  - State-of-the-art results on challenging benchmarks")
    
    print("\nDebug mode:")
    print("  # Enable debug logging")
    print("  export MOA_TOOLS_DEBUG=true")
    print("  # Debug logs capture all MoA processing steps and metrics")
    print("  # Logs saved to: ./logs/moa_tools_debug_UUID.json")


# ---------------------------------------------------------------------------
# Registry
# ---------------------------------------------------------------------------
from tools.registry import registry

MOA_SCHEMA = {
    "name": "mixture_of_agents",
    "description": "Route a hard problem through multiple LLMs collaboratively (hybrid local Ollama + frontier cloud models by default). Makes 5 API calls (4 reference models + 1 aggregator) with maximum reasoning effort — use sparingly for genuinely difficult problems. Best for: complex math, advanced algorithms, multi-step analytical reasoning, problems benefiting from diverse perspectives.",
    "parameters": {
        "type": "object",
        "properties": {
            "user_prompt": {
                "type": "string",
                "description": "The complex query or problem to solve using multiple AI models. Should be a challenging problem that benefits from diverse perspectives and collaborative reasoning."
            }
        },
        "required": ["user_prompt"]
    }
}

registry.register(
    name="mixture_of_agents",
    toolset="moa",
    schema=MOA_SCHEMA,
    handler=lambda args, **kw: mixture_of_agents_tool(user_prompt=args.get("user_prompt", "")),
    check_fn=check_moa_requirements,
    requires_env=["OPENROUTER_API_KEY"],
    is_async=True,
    emoji="🧠",
)
