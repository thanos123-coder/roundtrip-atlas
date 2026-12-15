# Roundtrip Atlas

Engineering and data · Product report · Version 0.2.0 · 15 December 2026

**Locate the first destructive export in a sequence of spreadsheet and system transfers.**

## Who would open it

A support engineer needs to know which export removed the leading zero from code 004. Stage two writes 4 and stage three puts back 004, so a first-to-last comparison misses the incident.

## Find identifiers that collide in transit

A formatting change can collapse two distinct codes into one temporary identifier. A cell history may even end at its original value after a later export. Reviewing only the final differences would miss the stage at which a join could already have merged records.

Added stage-by-stage impact counts and literal collisions against the earliest stage, including temporary ones.

Select `stageReview` in **Results**. Review each step for newly shared spellings. Open collisions for the original values and row IDs to check before using that field as a key. Each affected row is counted separately per field.

**Worked example** — If a second row has code 4 throughout, its value collides with 004 on Sheet even though Final restores the original.

## Research and comparison

* [Microsoft Support · Leading zeros and large numbers](https://support.microsoft.com/en-us/office/keeping-leading-zeros-and-large-numbers-1bf7b935-36e1-4985-842f-5dfa51f85fe7) — Excel can remove leading zeros during conversion to numbers. Product codes should be examined as text even when they represent the same number.

* [W3C · Tabular data model](https://www.w3.org/TR/tabular-data-model/) — A primary key identifies a row through its values. Reusing the same key across different rows violates that uniqueness condition.

Importing a column as text can prevent coercion. The original tool labels numeric rewrites and restorations, yet neither tells an operator whether two source values have become indistinguishable in a specific intermediate file.

## Design and verification for version 0.2

Add a collision report by stage and field. Provide the affected row IDs and distinct source spellings, including cases restored before delivery. Summarize stage damage so a reviewer can check the first risky converter.

Use the earliest declared stage as a fixed reference. For each present later cell with a present reference, bucket by numeric stage ID, literal field and current text. Require two different reference values in a bucket. Track changed and restored cells separately. Work is linear in stored cells plus the existing stage traversal. Do not equate missing cells with empty strings.

**Check this case** — Add row 43 with code 4 throughout. Row 42 goes from 004 to 4 and back. Only the Sheet stage collides. Two identical source values are excluded, but a collapse to an explicitly present blank is retained.

A shared value can be intentional for a field that is not a key. The results are review candidates, and rely on a stable row identity supplied outside the changing field.

**Implementation limits** — A shared value is a candidate for review. The calculation requires stable row IDs and cannot infer key fields.

## Follow-up review

Each recorded change now has a numeric stage boundary and explicit presence indicators.

Match the one-based transition number in boundaries with the detailed change to identify steps even when stage labels repeat.

**Regression case** — If every stage is called Export, the restored code still has changes at 1 to 2 and 2 to 3.

Stage order follows the supplied integer step numbers. The earliest stage remains the collision reference.

## Alternate example · Keep codes as text

Preserve 004 in the Sheet stage. Both changes to the code disappear, leaving just the removal of the empty note.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `transitions` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Review numeric formatting changes on identifier fields. Dropping leading zeros can change an account code even when its decimal value stays equal.

## Why build a separate tool

Find the first transfer that changed each field, even when a later stage restored the original value.

Try that task with [datafold/data-diff](https://github.com/datafold/data-diff) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`data roundtrip stars:>=1000`](https://github.com/search?type=repositories&q=data+roundtrip+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`csv roundtrip stars:1..999`](https://github.com/search?type=repositories&q=csv+roundtrip+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`stages`** — step is a unique integer ordering the stages, label names each tool.

* **`cells`** — step links a stage, row and field form a stable coordinate and value is literal text, including an empty string.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Build a union of coordinates across all stages. Walk every coordinate in order, distinguishing absence from empty text. Record each boundary change and classify trimming, case, numeric representation, insertion, deletion and other edits. Compare the end with the beginning.

## What to do with the result

Use the first-change list and complete transitions to isolate the responsible boundary. Repeat after changing a column type and verify that both lists shrink.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`stages`** — `step` (number), `label` (string)

* **`cells`** — `step` (number), `row` (string), `field` (string), `value` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`changes`** · 2 → 2 rows. `row`, `field`, `first`, `count`, `status`.

* **`transitions`** · 3 → 1 rows. `row`, `field`, `from`, `to`, `before`, `after`, `kind`.

* **`stageReview`** · 2 → 2 rows. `step`, `stage`, `changedCells`, `backToOriginal`, `collisionGroups`, `affectedRows`.

* **`collisions`** · 0 → 0 rows. Empty in both examples.

* **`boundaries`** · 3 → 1 rows. `transition`, `fromStep`, `toStep`, `row`, `field`, `kind`, `beforePresent`, `afterPresent`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Coordinates must survive the round trip. A renamed identifier looks like removal and insertion. Numeric equivalence is a clue only.

## Acceptance cases

004 becoming 4 is flagged even if later restored. A missing cell differs from a present empty value. Duplicate coordinates fail.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Leading zero restoration
* Blank versus absent
* Duplicate coordinates
* Compare decimal text beyond binary precision without expanding exponent notation
* Later recovery cannot hide a shared intermediate code
* Repeated identical input values are not new collisions
* A blank can collapse codes while an absent row cannot
* Numeric boundaries disambiguate labels and literal absent markers

## Pilot before broader release

Run a seeded spreadsheet transfer and measure how many planted intermediate edits an endpoint diff would miss.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
