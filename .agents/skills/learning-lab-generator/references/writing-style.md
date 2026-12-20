# Writing Style

This contract applies to all generated theory chapters, extension theory, exercise README explanations, and hints. Code, tests, and metadata follow their own schemas. Course content uses the language requested by the user; apply equivalent rules in that language.

## Accuracy and objectivity

- State only what can be verified or is standard, stable knowledge for the stated toolchain and version. Mention version, edition, or other preconditions when behavior depends on them.
- Distinguish facts, recommendations, and analogies. Label recommendations as recommendations and give the condition under which they apply.
- Define technical terms before using them. Use one term for one concept throughout a chapter.
- Explain mechanisms with cause and effect. Do not replace an explanation with praise or a slogan.
- If a detail is uncertain or not verified, state the limitation or omit the claim. Do not invent API behavior, benchmarks, edge cases, quotations, or official recommendations.
- Ensure examples and test statements are consistent with each other and with code that actually compiles and runs when applicable.

## Language to avoid

Avoid language that reads like marketing copy or generated filler. Remove patterns such as:

- Unsupported evaluative adjectives and intensifiers: "powerful", "amazing", "seamless", "revolutionary", "cutting-edge", "incredible", "effortless", "extremely", "truly", "massively", and similar praise.
- Filler and meta commentary: "It is worth noting that", "Let's dive in", "In today's fast-paced world", "As we all know", "In conclusion", "Simply put", and similar phrases.
- Rhetorical questions, exclamation marks, emojis, all-caps emphasis, and decorative metaphors in headings.
- Absolute claims without conditions: "always", "never", "completely eliminates", "zero cost", "the best", "industry standard", "guaranteed". State the scope and conditions or remove the claim.
- Anthropomorphism of compilers, runtimes, or tools, such as "the compiler wants ..." or "the runtime is happy ...". Describe the actual rule or behavior.
- Repeated summaries of the same point, motivational filler, and bold or italic introduced for emphasis instead of structure.
- In `whyImportant`, praise ("very important", "essential") in place of a causal reason.

Objective writing can be clear and readable. It does not need a cold tone; it must omit unsupported style effects.

## Analogies

- Prompt 3 requires one everyday-life analogy per core concept. Label it as an analogy, keep it short, and immediately restate the precise mechanism.
- An analogy must not imply facts the concept does not have. State where the mapping breaks down when that matters.
- Do not add extra analogies where a direct technical explanation is clearer. Do not use an analogy in place of the technical explanation.

## Structure

- Use short headings and paragraphs with one main point each. Use lists and tables for enumerable facts, not for single claims.
- Introduce a rule once and refer to it when needed instead of restating it in the introduction, body, and summary.
- Set the tier label (for example, `20% Core` or `80% Extension`) at the start of each theory section so learners can identify its role. Keep the labels required by `references/lab-schema.md`.

## Examples

- Avoid: "Ownership is an incredibly powerful feature that completely eliminates memory bugs!"
- Prefer: "Ownership assigns each value to one owner. Moving a value transfers ownership, and the compiler rejects use-after-move. The compiler prevents some classes of memory errors at compile time; it does not make every program memory-bug-free."
- Avoid: "Let's dive into the magical world of traits!"
- Prefer: "A trait defines a set of methods that a type can implement."

These examples are illustrative. Apply equivalent rules in the target language.

## Review

Before delivery, reread all theory and explanatory prose for:

- Unsupported adjectives, hype, filler, or absolute claims.
- Technical claims that do not match the tested toolchain or examples.
- Analogies that are unlabeled, too long, or contradicted by the precise explanation.
- Missing tier labels on theory sections.

This review is an editorial gate; no keyword linter is used because word lists produce false positives across languages and code contexts. Record the review in the final validation report.
