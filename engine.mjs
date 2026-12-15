function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function unique(rows, k) {
  let m = new Map();
  for (const r of rows) {
    let id = r[k];
    check((typeof id !== "string" || id.trim()) && !m.has(id), "Blank or duplicate " + k + " " + id);
    m.set(id, r);
  }
  return m;
}
function bucket(rows, key) {
  let m = new Map();
  for (const r of rows) {
    let k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
}
export const example = {
  stages: [
    { step: 1, label: "Source" },
    { step: 2, label: "Sheet" },
    { step: 3, label: "Final" },
  ],
  cells: [
    { step: 1, row: "42", field: "code", value: "004" },
    { step: 2, row: "42", field: "code", value: "4" },
    { step: 3, row: "42", field: "code", value: "004" },
    { step: 1, row: "42", field: "note", value: "" },
  ],
};
// Canonicalize the coefficient and exponent separately so even long codes remain distinct.
function decimal(text) {
  const match = /^([+-]?)(\d+(?:\.\d*)?|\.\d+)(?:[eE]([+-]?\d+))?$/.exec(text.trim());
  if (!match) return null;
  const [, sign, value, power = "0"] = match;
  const [whole, fraction = ""] = value.split(".");
  const digits = (whole + fraction).replace(/^0+/, "");
  if (!digits) return "0";
  let end = digits.length;
  while (digits[end - 1] === "0") end--;
  const exponent = BigInt(power) + BigInt(digits.length - end - fraction.length);
  return (sign === "-" ? "-" : "") + digits.slice(0, end) + "e" + exponent;
}
function sameDecimal(a, b) {
  const value = decimal(a);
  return value !== null && value === decimal(b);
}
export function analyze({ stages, cells }) {
  let map = unique(stages, "step"),
    order = [...map.keys()].sort((a, b) => a - b);
  check(order.length >= 2 && order.every(Number.isSafeInteger), "Supply at least two integer stage IDs");
  let groups = bucket(cells, (c) => JSON.stringify([c.row, c.field]));
  check(order.length * groups.size <= 500000, "Too many cells to expand");
  const stats = new Map(
    order.slice(1).map((step) => [
      step,
      {
        step,
        stage: map.get(step).label,
        changedCells: 0,
        backToOriginal: 0,
        collisionGroups: 0,
        affectedRows: 0,
      },
    ]),
  );
  const indexed = new Map(),
    collisions = [];
  const boundaries = [];
  let transitions = [],
    changes = [];
  for (let rows of groups.values()) {
    let by = unique(rows, "step");
    for (let s of by.keys()) check(map.has(s), "Unknown stage");
    let { row, field } = rows[0],
      values = order.map((k) => by.get(k)?.value),
      start = transitions.length;
    for (let i = 1; i < values.length; i++) {
      let a = values[i - 1],
        b = values[i];
      const step = order[i],
        stat = stats.get(step);
      if (values[0] !== undefined && b !== undefined) {
        const key = JSON.stringify([step, field, b]);
        if (!indexed.has(key)) indexed.set(key, { step, field, value: b, originals: new Set(), ids: [] });
        const entry = indexed.get(key);
        entry.originals.add(values[0]);
        entry.ids.push(row);
      }
      if (a === b) continue;
      stat.changedCells++;
      if (b === values[0]) stat.backToOriginal++;
      let kind =
        a === undefined
          ? "added"
          : b === undefined
            ? "removed"
            : a.trim() === b.trim()
              ? "whitespace"
              : a.toLowerCase() === b.toLowerCase()
                ? "case"
                : sameDecimal(a, b)
                  ? "numeric form"
                  : "edited";
      boundaries.push({
        transition: transitions.length + 1,
        fromStep: order[i - 1],
        toStep: order[i],
        row,
        field,
        kind,
        beforePresent: a !== undefined,
        afterPresent: b !== undefined,
      });
      transitions.push({
        row,
        field,
        from: map.get(order[i - 1]).label,
        to: map.get(order[i]).label,
        before: a ?? "(absent)",
        after: b ?? "(absent)",
        kind,
      });
    }
    changes.push({
      row,
      field,
      first: transitions[start]?.to ?? "",
      count: transitions.length - start,
      status: start === transitions.length ? "stable" : values[0] === values.at(-1) ? "restored" : "changed",
    });
  }
  for (const { step, field, value, originals, ids } of indexed.values()) {
    if (originals.size < 2) continue;
    const stat = stats.get(step);
    stat.collisionGroups++;
    stat.affectedRows += ids.length;
    collisions.push({
      step,
      stage: stat.stage,
      field,
      value,
      rows: ids.length,
      sourceCount: originals.size,
      sourceValues: JSON.stringify([...originals]),
      rowIds: JSON.stringify(ids),
    });
  }
  collisions.sort((a, b) => a.step - b.step);
  return { changes, transitions, stageReview: [...stats.values()], collisions, boundaries };
}
