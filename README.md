# Roundtrip Atlas

Locate the first destructive export in a sequence of spreadsheet and system transfers.

A support engineer needs to know which export removed the leading zero from code 004. Stage two writes 4 and stage three puts back 004, so a first-to-last comparison misses the incident.

## Find identifiers that collide in transit

Added stage-by-stage impact counts and literal collisions against the earliest stage, including temporary ones. If a second row has code 4 throughout, its value collides with 004 on Sheet even though Final restores the original.

Each recorded change now has a numeric stage boundary and explicit presence indicators.

![Roundtrip Atlas offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `stageReview` in Results. Review each step for newly shared spellings. Open collisions for the original values and row IDs to check before using that field as a key. Each affected row is counted separately per field.

Match the one-based transition number in boundaries with the detailed change to identify steps even when stage labels repeat.

A shared value is a candidate for review. The calculation requires stable row IDs and cannot infer key fields. Stage order follows the supplied integer step numbers. The earliest stage remains the collision reference.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Keep codes as text** — Preserve 004 in the Sheet stage. Both changes to the code disappear, leaving just the removal of the empty note.

Choose **Compare examples** to load the second case and inspect `transitions`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Review numeric formatting changes on identifier fields. Dropping leading zeros can change an account code even when its decimal value stays equal.

## Input reference

- **`stages`** · step is a unique integer ordering the stages, label names each tool.
  
  Headers — `step`, `label`
- **`cells`** · step links a stage, row and field form a stable coordinate and value is literal text, including an empty string.
  
  Headers — `step`, `row`, `field`, `value`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `changes` · 2 sample rows
- `transitions` · 3 sample rows
- `stageReview` · 2 sample rows
- `collisions` · 0 sample rows
- `boundaries` · 3 sample rows

First row of `stageReview` from the included example

```json
{
  "step": 2,
  "stage": "Sheet",
  "changedCells": 2,
  "backToOriginal": 0,
  "collisionGroups": 0,
  "affectedRows": 0
}
```

Use the first-change list and complete transitions to isolate the responsible boundary. Repeat after changing a column type and verify that both lists shrink.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv stageReview
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace stages=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `roundtrip-atlas --demo`. Remove it with `npm uninstall --global roundtrip-atlas`.

## Method and limits

Build a union of coordinates across all stages. Walk every coordinate in order, distinguishing absence from empty text. Record each boundary change and classify trimming, case, numeric representation, insertion, deletion and other edits. Compare the end with the beginning.

Coordinates must survive the round trip. A renamed identifier looks like removal and insertion. Numeric equivalence is a clue only.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
