# Changes

## 0.2.0 · 15 December 2026

Added stage-by-stage impact counts and literal collisions against the earliest stage, including temporary ones.

If a second row has code 4 throughout, its value collides with 004 on Sheet even though Final restores the original.

Each recorded change now has a numeric stage boundary and explicit presence indicators.

If every stage is called Export, the restored code still has changes at 1 to 2 and 2 to 3.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Locate the first destructive export in a sequence of spreadsheet and system transfers. Includes offline editing, example inputs, CLI, result exports and automated checks.
