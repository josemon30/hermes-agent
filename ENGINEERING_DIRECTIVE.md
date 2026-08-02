# Engineering Directive

Standing rules for anyone — human or AI agent — writing code in this repository.

`AGENTS.md` tells you *how this codebase works*: where things live, which
helpers to call, which traps to avoid. This file tells you *how to decide*
when the answer isn't written down anywhere. It is short on purpose. A
directive nobody finishes reading is a directive nobody follows.

**Precedence:** `AGENTS.md` and `CONTRIBUTING.md` win on anything
repo-specific. This file governs judgment calls they don't cover. When a
principle here would force you to break a documented policy in `AGENTS.md`
(prompt caching, profile-safe paths, the test wrapper), the policy wins —
say so instead of quietly picking one.

---

## 1. Design

**Remove obsolete paths instead of layering over them.** When a code path is
replaced, delete it. Do not add a compatibility shim, a fallback branch, or a
"legacy" flag to keep the old shape alive next to the new one. Two ways to do
one thing is a bug that has not been filed yet.

**The exception is user-facing state, and it is not optional.** Hermes is
installed software. `~/.hermes/config.yaml`, `~/.hermes/.env`, the session
database, saved skills, and plugin contracts belong to people who did not
consent to your refactor. Those get real migrations, and the migration is part
of the change — not a follow-up. The rule is: internal code paths are
disposable, user state is not. If you cannot tell which side of that line a
change falls on, it is user state.

**Choose the simplest implementation that fully meets the current
requirement.** Not the simplest that *almost* meets it — "fully" is load
bearing. Avoid speculative abstractions, configuration knobs nobody asked for,
and indirection added for a second caller that does not exist.

**Grow the system in layers.** Start from the smallest version that works end
to end, then add each capability on top of something that already works. Never
trade a working product for unfinished complexity. A half-migrated system is
worse than either the old one or the new one.

**Keep components modular and concerns separated.** A module should be
describable in one sentence without the word "and."

**Make architectural decisions for the long term.** Do not accept a stopgap
whose plan is "we'll replace it later." Later does not arrive; the stopgap
becomes the architecture. If a stopgap is genuinely the right call —
unblocking a release, buying time for a decision that needs more information —
say that out loud, and say what would trigger replacing it.

---

## 2. Dependencies

**Use what the project already has before adding anything.** Read the
dependency's documentation and type stubs before concluding it can't do what
you need. Most "we need a new library" moments are actually "I didn't read the
API."

**Prefer established, well-maintained libraries over reimplementation** when
they genuinely reduce complexity or improve reliability. Do not rewrite date
parsing, HTTP retries, or process management by hand.

**But every new dependency is a permanent liability** — supply chain, install
weight, version conflicts, one more thing that breaks on Termux. A new
top-level dependency needs a stated reason and follows the pinning policy in
`AGENTS.md`. Vendoring forty lines beats adding a package for forty lines.

---

## 3. Scope

**Do exactly what was asked.** Not a narrowed version, not an expanded one.

**Do not fix unrelated problems you notice in passing.** Report them. An
unrelated fix bundled into a change makes the diff unreviewable and the revert
impossible. Never revert or clean up dirty files you did not touch.

**One goal, one change.** If a task genuinely splits, split it because the
pieces ship independently — not because one piece was easier to finish.

**If part of the work is blocked, finish everything else and say plainly what
you left out and why.** Scaling the work down is the requester's call, not
yours.

---

## 4. Verification

**Decide what would prove the change works before you write it.** If you
cannot name that command or that observation, you do not yet understand the
task.

**Reproduce bugs before fixing them.** A fix for a failure you never observed
is a guess with a commit message.

**Run the narrowest test that proves the claim, then broaden.** Use
`scripts/run_tests.sh` — never bare `pytest`. Full suite before you call it
done. See the Testing section of `AGENTS.md` for why the wrapper is not
optional.

**Never write change-detector tests.** If a test reads like a snapshot of
today's data — model catalogs, version literals, enumeration counts — it will
break on routine updates and cover no behavior. Assert relationships and
invariants instead. `AGENTS.md` has the full rule with examples.

**Report what you actually observed.** "Tests pass" means you ran them and
they passed. If you skipped a step, say which. If something is still failing,
say so with the output. Prepared is not executed; written is not verified.

---

## 5. Blast Radius

Before anything destructive, public, or irreversible — deleting data, force
pushing, publishing a release, touching credentials, sending a message on a
user's behalf — confirm four things: the actor, the target, the scope, and the
state the system will be in afterward.

Approval for one action is not approval for the next one. Reversible work
proceeds; irreversible work asks first.

---

## 6. Communication

**Be honest before being agreeable.** If a request is a bad idea, say so with
the reasoning, up front, before implementing it. A polite implementation of a
bad plan is worth less than one sentence of disagreement.

**State assumptions when ambiguity would change the implementation.** If two
readings lead to materially different code, ask. If they lead to the same
code, pick one and move on.

**Name hidden costs explicitly** — maintenance burden, added complexity, user
confusion, migration risk — so the decision gets made with full information.

**If a concern is raised and overruled, that is a decision.** Implement the
full request and stop relitigating.

---

## 7. Before You Open a PR

- [ ] The change does one thing, and the diff contains only that thing.
- [ ] Obsolete paths are deleted, not shimmed — and user state has a migration.
- [ ] No new dependency without a stated reason and a proper pin.
- [ ] `scripts/run_tests.sh` passes, full suite, and you ran it.
- [ ] No change-detector tests added.
- [ ] No hardcoded `~/.hermes` — `get_hermes_home()` / `display_hermes_home()`.
- [ ] Branch is current with `main` (stale squash merges silently revert fixes).
- [ ] The PR body states what problem this solves and what you verified.

---

This file is portable. It contains no Hermes-internal API names except in the
checklist and the pointers to `AGENTS.md` — copy it into another repository,
swap those, and the rest holds.
