import importlib
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

moa = importlib.import_module("tools.mixture_of_agents_tool")


def test_moa_defaults_are_well_formed():
    # Invariants, not a catalog snapshot: the exact model list churns with
    # OpenRouter availability (see PR #6636 where gemini-3-pro-preview was
    # removed upstream). What we care about is that the defaults are present
    # and valid vendor/model slugs.
    assert isinstance(moa.REFERENCE_MODELS, list)
    assert len(moa.REFERENCE_MODELS) >= 1
    for m in moa.REFERENCE_MODELS:
        assert isinstance(m, str) and "/" in m and not m.startswith("/")
    assert isinstance(moa.AGGREGATOR_MODEL, str)
    assert "/" in moa.AGGREGATOR_MODEL


@pytest.mark.asyncio
async def test_reference_model_retry_warnings_avoid_exc_info_until_terminal_failure(monkeypatch):
    fake_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(
                create=AsyncMock(side_effect=RuntimeError("rate limited"))
            )
        )
    )
    warn = MagicMock()
    err = MagicMock()

    monkeypatch.setattr(moa, "_get_openrouter_client", lambda: fake_client)
    monkeypatch.setattr(moa.logger, "warning", warn)
    monkeypatch.setattr(moa.logger, "error", err)

    model, message, success = await moa._run_reference_model_safe(
        "openai/gpt-5.4-pro", "hello", max_retries=2
    )

    assert model == "openai/gpt-5.4-pro"
    assert success is False
    assert "failed after 2 attempts" in message
    assert warn.call_count == 2
    assert all(call.kwargs.get("exc_info") is None for call in warn.call_args_list)
    err.assert_called_once()
    assert err.call_args.kwargs.get("exc_info") is True


@pytest.mark.asyncio
async def test_moa_top_level_error_logs_single_traceback_on_aggregator_failure(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key")
    monkeypatch.setattr(
        moa,
        "_run_reference_model_safe",
        AsyncMock(return_value=("anthropic/claude-opus-4.6", "ok", True)),
    )
    monkeypatch.setattr(
        moa,
        "_run_aggregator_model",
        AsyncMock(side_effect=RuntimeError("aggregator boom")),
    )
    monkeypatch.setattr(
        moa,
        "_debug",
        SimpleNamespace(log_call=MagicMock(), save=MagicMock(), active=False),
    )

    err = MagicMock()
    monkeypatch.setattr(moa.logger, "error", err)

    result = json.loads(
        await moa.mixture_of_agents_tool(
            "solve this",
            reference_models=["anthropic/claude-opus-4.6"],
        )
    )

    assert result["success"] is False
    assert "Error in MoA processing" in result["error"]
    err.assert_called_once()
    assert err.call_args.kwargs.get("exc_info") is True


def test_split_ollama_model_recognizes_both_prefixes():
    assert moa._split_ollama_model("ollama/qwen2.5:14b") == "qwen2.5:14b"
    assert moa._split_ollama_model("ollama:qwen2.5:14b") == "qwen2.5:14b"
    assert moa._split_ollama_model("anthropic/claude-opus-4.6") is None


def test_is_unreachable_error_distinguishes_from_rate_limits():
    assert moa._is_unreachable_error("Connection refused")
    assert moa._is_unreachable_error("Errno 111: connect call failed")
    assert not moa._is_unreachable_error("rate limited, try again later")
    assert not moa._is_unreachable_error("invalid request: bad model name")


@pytest.mark.asyncio
async def test_reference_model_routes_ollama_prefixed_model_to_local_client(monkeypatch):
    """An 'ollama/<tag>' reference model must be resolved via the local
    Ollama client helper, not the shared OpenRouter client, and the bare
    tag (without the 'ollama/' prefix) must be what's sent to the API."""
    captured_params = {}

    async def _fake_create(**kwargs):
        captured_params.update(kwargs)
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content="local response"))]
        )

    fake_ollama_client = SimpleNamespace(
        chat=SimpleNamespace(completions=SimpleNamespace(create=_fake_create))
    )

    monkeypatch.setattr(
        moa, "_get_ollama_client", lambda model: (fake_ollama_client, model)
    )
    # Sanity: openrouter client must never be touched for an ollama-routed model.
    monkeypatch.setattr(
        moa,
        "_get_openrouter_client",
        lambda: (_ for _ in ()).throw(AssertionError("should not use OpenRouter")),
    )

    model, content, success = await moa._run_reference_model_safe(
        "ollama/qwen2.5:14b", "hello"
    )

    assert success is True
    assert model == "ollama/qwen2.5:14b"
    assert content == "local response"
    assert captured_params["model"] == "qwen2.5:14b"


@pytest.mark.asyncio
async def test_reference_model_fails_fast_when_ollama_unreachable(monkeypatch):
    """A local Ollama server that's down should fail on the first attempt,
    not burn through the full exponential-backoff retry loop."""
    sleep_calls = []

    async def _fake_sleep(seconds):
        sleep_calls.append(seconds)

    monkeypatch.setattr(moa.asyncio, "sleep", _fake_sleep)

    async def _fake_create(**kwargs):
        raise RuntimeError("Connection refused - is Ollama running?")

    fake_ollama_client = SimpleNamespace(
        chat=SimpleNamespace(completions=SimpleNamespace(create=_fake_create))
    )
    monkeypatch.setattr(
        moa, "_get_ollama_client", lambda model: (fake_ollama_client, model)
    )

    model, message, success = await moa._run_reference_model_safe(
        "ollama/qwen2.5:14b", "hello", max_retries=6
    )

    assert success is False
    assert "unreachable" in message.lower()
    assert sleep_calls == []  # no backoff sleeps -- failed on first attempt


def test_check_moa_requirements_true_for_fully_local_config(monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    monkeypatch.setattr(
        moa,
        "_load_moa_config",
        lambda: {
            "reference_models": ["ollama/qwen2.5:14b", "ollama/llama3.1:8b"],
            "aggregator_model": "ollama/qwen2.5:14b",
        },
    )
    assert moa.check_moa_requirements() is True


def test_check_moa_requirements_false_when_cloud_model_present_without_key(monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    monkeypatch.setattr(
        moa,
        "_load_moa_config",
        lambda: {
            "reference_models": ["ollama/qwen2.5:14b"],
            "aggregator_model": "anthropic/claude-opus-4.6",
        },
    )
    assert moa.check_moa_requirements() is False
