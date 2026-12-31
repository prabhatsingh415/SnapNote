import assert from "node:assert/strict";
import test from "node:test";
import { noteSchema } from "../src/validation/noteValidation.ts";

test("noteSchema accepts a normal note and trims text", () => {
  const result = noteSchema.safeParse({
    title: "  Vacation  ",
    description: "  Sunset photo  ",
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.deepEqual(result.data, {
      title: "Vacation",
      description: "Sunset photo",
    });
  }
});

test("noteSchema accepts an empty description", () => {
  const result = noteSchema.safeParse({
    title: "Photo",
    description: "",
  });

  assert.equal(result.success, true);
});

test("noteSchema rejects missing or short titles", () => {
  assert.equal(noteSchema.safeParse({ title: "" }).success, false);
  assert.equal(noteSchema.safeParse({ title: "ab" }).success, false);
  assert.equal(noteSchema.safeParse({ description: "Details" }).success, false);
});

test("noteSchema rejects titles and descriptions over their limits", () => {
  assert.equal(
    noteSchema.safeParse({ title: "x".repeat(101) }).success,
    false
  );
  assert.equal(
    noteSchema.safeParse({
      title: "Valid",
      description: "x".repeat(1001),
    }).success,
    false
  );
});

test("noteSchema accepts title and description limits", () => {
  const result = noteSchema.safeParse({
    title: "x".repeat(100),
    description: "x".repeat(1000),
  });

  assert.equal(result.success, true);
});
