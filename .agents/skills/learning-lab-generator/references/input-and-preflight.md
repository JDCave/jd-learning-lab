# Input and Preflight Contract

This file complements `SKILL.md`. It defines accepted inputs, how a user-supplied learning-target document is used, how the generation mode is confirmed, and how missing prerequisites are handled.

## 1. Input sources

Identify and record these before planning content:

- The target repository and domain directory.
- The target domain id.
- A learning-target document when the user references one (for example, a path ending in `learning-target.md`). Read it to extract domain scope, learning goals, phase order, and learner profile. Do not modify it. If the user provides only a bare filename, resolve it under the target domain directory or repository root. If exactly one file matches, use it; if several files match or none matches, report the ambiguity and ask one targeted question. If the reference names a directory, look there for the learning-target document.
- The prompt source: `<domain>/prompt.txt`, or a domain-specific prompt created from `prompt-template/learning-prompt.txt` when the domain has none. The prompt source supplies the four-prompt contract.
- The mode: `core20`, `extend80`, or `full100`, handled as described in section 3.
- Optional inputs: toolchain adapter, content language, learner background, and time budget.

If the user supplies a learning-target path that does not exist or cannot be read, report it and stop. If the target domain is ambiguous, ask one targeted question. Do not use unrelated empty domain directories as content sources. The learning-target document is scope input; it does not replace the prompt source.

## 2. Learning-target precedence

A learning-target document provides scope context. It does not replace the prompt contract or verification. Apply this order:

1. Explicit requirements in the current user request.
2. Hard constraints in `prompt-contract.md` (3-5 core concepts, exactly 3 delayed concepts, one 7-day MVP, one primary mental model) and `lab-schema.md`.
3. The learning-target document: domain scope, phase order, learner profile, and candidate extension topics.
4. Prompt-template defaults.

Use the learning-target document as follows:

- For `core20`, select the 3-5 core concepts and one 7-day MVP from it. Do not copy a multi-week outline wholesale into the core package.
- For `extend80` and `full100`, use the remaining phases and topics to build the extension knowledge map and choose what to generate after the core.
- A target's multi-week timeline does not change the core requirement that the MVP be completable within 7 days.
- Treat facts, APIs, versions, benchmarks, and links in the target as claims to verify, not as validation. Trusted tests and the Skill's verification runner remain authoritative.
- If the target conflicts with current explicit user requirements or the prompt contract, report the conflict and ask the user to resolve it before generating. Examples: the target requires cross-language comparisons while the current request forbids them; the target specifies a multi-week MVP while the core contract requires 7 days. Do not silently merge contradictory requirements.
- Generated course content still follows the language and writing rules in `prompt-contract.md` and `writing-style.md`.

## 3. Mode confirmation

- If the current user request clearly states one of the modes in words, treat it as explicit. Examples: "only the 20% core" (core20), "add the remaining 80%" (extend80), "generate everything in one pass" (full100). Exact mode tokens also count.
- Mode words that appear only inside a learning-target file, prompt file, or earlier unrelated session are not a selection.
- If the mode is not explicit, determine the feasible options from domain state and ask with a single-select question UI:
  - no core content: `core20`, `full100`;
  - core content exists but no extension: `extend80`, `full100`;
  - core and extension both exist: report that the lab is complete; do not ask.
- In DSH, use `ask_user_question` with `multi_select: false`, exactly one question, and only feasible options. Give each option a short description. If the host has no question UI, present one numbered single-choice list in one message and wait for the reply.
- Show only feasible options. Mark one as recommended only when there is a concrete reason; a recommendation is never a default choice. Do not start generation until the user selects.
- Do not infer the mode from the target document's size, filename, timeline, or wording. Do not select a mode on the user's behalf.
- If the user cancels or declines to choose, stop and do not write files.
- Confirm the mode before adapter and toolchain checks. A missing adapter does not permit an implicit mode.

## 4. Prerequisite checks

After the mode is resolved:

- For every toolchain adapter named by `domain.json.toolchain` or an exercise `meta.json.adapter`, confirm that the adapter exists under this Skill's `adapters/<adapter-id>/` directory and that its README is readable.
- Confirm that the adapter's local toolchain is available when generation will run tests. If the adapter or toolchain is missing, report the exact missing pieces and stop. Do not generate content whose verification cannot run, and never fake test results.
- Check the target domain's existing core and extension content and apply the mode rules from `SKILL.md`.
- Do not require or create any external dashboard, CLI runtime, or progress store. The Skill is self-contained.
- An empty user-created directory for the target domain may be used as the new-domain destination. Other empty or unrelated directories remain untouched.
