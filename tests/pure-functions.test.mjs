import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function loadFilterPinned() {
  const source = await readFile("src/utils/filterPinned.ts", "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022,
      verbatimModuleSyntax: false,
    },
  });

  const moduleUrl = `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
  return (await import(moduleUrl)).filterPinned;
}

test("filterPinned returns only pinned notes", async () => {
  const filterPinned = await loadFilterPinned();
  const notes = [
    { id: "1", pinned: false },
    { id: "2", pinned: true },
    { id: "3", pinned: true },
  ];

  assert.deepEqual(filterPinned(notes).map((note) => note.id), ["2", "3"]);
});

test("filterPinned handles empty and all-unpinned lists", async () => {
  const filterPinned = await loadFilterPinned();

  assert.deepEqual(filterPinned([]), []);
  assert.deepEqual(
    filterPinned([
      { id: "1", pinned: false },
      { id: "2", pinned: false },
    ]),
    []
  );
});

test("filterPinned does not mutate the input list", async () => {
  const filterPinned = await loadFilterPinned();
  const notes = [
    { id: "1", pinned: true },
    { id: "2", pinned: false },
  ];
  const original = [...notes];

  filterPinned(notes);

  assert.deepEqual(notes, original);
});
