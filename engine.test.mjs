import test from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("leading zero restoration", () => {
  const x = structuredClone(example);
  let y = analyze(x);
  assert.equal(y.changes[0].status, "restored");
  assert.equal(y.transitions[0].kind, "numeric form");
});
test("blank versus absent", () => {
  const x = structuredClone(example);
  x.cells.pop();
  assert.equal(analyze(x).changes.length, 1);
});
test("duplicate coordinates", () => {
  const x = structuredClone(example);
  x.cells.push(x.cells[0]);
  assert.throws(() => analyze(x), /duplicate/);
});

test("Compare decimal text beyond binary precision without expanding exponent notation", () => {
  const x = structuredClone(example);
  for (const [a, b, expected] of [
    ["9007199254740992", "9007199254740993", "edited"],
    ["1e-500", "2e-500", "edited"],
    ["0x10", "16", "edited"],
    ["1.000000000000001001", "1.000000000000001002", "edited"],
    ["+000.00400e+3", "4", "numeric form"],
    ["-0.00", "0e8", "numeric form"],
    ["-200e400", "-2e402", "numeric form"],
  ]) {
    x.cells[0].value = a;
    x.cells[1].value = b;
    assert.equal(analyze(x).transitions[0].kind, expected);
  }
});

test("later recovery cannot hide a shared intermediate code", () => {
  const x = structuredClone(example);
  for (let step of [1, 2, 3]) x.cells.push({ step, row: "43", field: "code", value: "4" });
  const y = analyze(x);
  assert.equal(y.collisions.length, 1);
  assert.deepEqual(JSON.parse(y.collisions[0].sourceValues), ["004", "4"]);
  assert.equal(y.collisions[0].step, 2);
  assert.equal(y.stageReview[1].backToOriginal, 1);
});
test("repeated identical input values are not new collisions", () => {
  const x = structuredClone(example);
  x.cells.push(...x.cells.map((c) => ({ ...c, row: "second" })));
  assert.equal(analyze(x).collisions.length, 0);
});
test("a blank can collapse codes while an absent row cannot", () => {
  const x = structuredClone(example);
  x.cells[1].value = "";
  x.cells.push({ step: 1, row: "r", field: "code", value: "B" });
  assert.equal(analyze(x).collisions.length, 0);
  x.cells.push({ step: 2, row: "r", field: "code", value: "" });
  assert.equal(analyze(x).collisions[0].value, "");
});

test("numeric boundaries disambiguate labels and literal absent markers", () => {
  const x = structuredClone(example);
  x.stages.forEach((r) => (r.label = "Export"));
  x.cells[3].value = "(absent)";
  const y = analyze(x);
  assert.deepEqual(
    y.boundaries.map((r) => [r.fromStep, r.toStep]),
    [
      [1, 2],
      [2, 3],
      [1, 2],
    ],
  );
  assert.equal(y.boundaries[2].beforePresent, true);
  assert.equal(y.boundaries[2].afterPresent, false);
});
