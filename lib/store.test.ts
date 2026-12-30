import { beforeEach, expect, test } from "vitest";
import { restore, useWorkspace } from "./store";
import { findItem, ROOT, SAMPLE } from "./workspace";

const state = () => useWorkspace.getState();
beforeEach(() => useWorkspace.setState(useWorkspace.getInitialState(), true));

test("a new file opens at once, a new folder stays in the list", () => {
  state().create("documents", "file", " plan.txt ");
  const file = findItem(state().items, state().openId);
  expect(file).toMatchObject({ name: "plan.txt", type: "file", parentId: "documents", content: "" });
  state().open("documents");
  state().create("documents", "folder", "Old");
  expect(state().openId).toBe("documents");
});

test("deleting what is open goes up to its folder, and undo brings it all back", () => {
  state().open("notes");
  state().remove("projects");
  expect(state().openId).toBe(ROOT);
  expect(findItem(state().items, "notes")).toBeUndefined();
  state().undo();
  expect(state().items).toHaveLength(SAMPLE.length);
  expect(state().items).toEqual(expect.arrayContaining(SAMPLE));
  expect(state().openId).toBe("notes");
  expect(state().undoable).toBeNull();
});

test("deleting something else leaves the open file open", () => {
  state().open("notes");
  state().remove("tasks");
  expect(state().openId).toBe("notes");
});

test("undoing a delete keeps what was written and made since", () => {
  state().remove("tasks");
  state().write("notes", "new words");
  state().create("documents", "folder", "Made since");
  state().undo();
  expect(findItem(state().items, "notes")?.content).toBe("new words");
  expect(findItem(state().items, "tasks")).toBeDefined();
  expect(state().items.some((item) => item.name === "Made since")).toBe(true);
});

test("starting over can be undone", () => {
  state().open("notes");
  state().write("notes", "mine");
  state().startOver();
  expect(state().items).toEqual(SAMPLE);
  state().undo();
  expect(findItem(state().items, "notes")?.content).toBe("mine");
  expect(state().openId).toBe("notes");
});

test("opening a deep item opens the folders above it in the tree", () => {
  useWorkspace.setState({ expandedIds: [] });
  state().open("notes");
  expect(state().expandedIds).toEqual(expect.arrayContaining([ROOT, "projects", "webbly"]));
});

test("a workspace saved by the first version still opens, with its open file", () => {
  const saved = { items: SAMPLE, selectedId: "webbly", openFileId: "tasks", expandedIds: [ROOT] };
  expect(restore(saved)).toEqual({ items: SAMPLE, openId: "tasks", expandedIds: [ROOT] });
  expect(restore({ ...saved, openFileId: null })).toMatchObject({ openId: "webbly" });
});

test("a damaged save falls back to the sample", () => {
  expect(restore({ items: "x" })).toEqual({});
  expect(restore(null)).toEqual({});
  expect(restore({ items: SAMPLE, openId: "gone", expandedIds: 3 })).toEqual({
    items: SAMPLE,
    openId: ROOT,
    expandedIds: [ROOT],
  });
});
