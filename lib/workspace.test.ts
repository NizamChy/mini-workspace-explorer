import { expect, test } from "vitest";
import {
  childrenOf,
  nameProblem,
  pathOf,
  readItems,
  removeItem,
  ROOT,
  SAMPLE,
  search,
  type Item,
} from "./workspace";

const names = (items: Item[]) => items.map((item) => item.name);

test("a folder lists folders first, then files, by name", () => {
  expect(names(childrenOf(SAMPLE, ROOT))).toEqual(["Documents", "Projects", "README.txt"]);
  const file = (name: string): Item => ({ id: name, name, type: "file", parentId: ROOT });
  expect(names(childrenOf([file("day 10"), file("day 9")], ROOT))).toEqual(["day 9", "day 10"]);
});

test("the path leads from the workspace to the item", () => {
  expect(names(pathOf(SAMPLE, "notes"))).toEqual(["Workspace", "Projects", "Webbly", "notes.txt"]);
  expect(pathOf(SAMPLE, "gone")).toEqual([]);
});

test("a name must be new in its folder, whatever the case", () => {
  expect(nameProblem(SAMPLE, "webbly", " NOTES.txt ")).toMatch(/already/);
  expect(nameProblem(SAMPLE, "personal", "notes.txt")).toBeNull();
  expect(nameProblem(SAMPLE, "webbly", "Notes.txt", "notes")).toBeNull();
  expect(nameProblem(SAMPLE, "webbly", "   ")).toMatch(/Type a name/);
});

test("removing a folder takes everything inside it along", () => {
  expect(names(removeItem(SAMPLE, "projects"))).toEqual(["Workspace", "Documents", "README.txt"]);
  expect(names(removeItem(SAMPLE, "notes"))).not.toContain("notes.txt");
  expect(removeItem(SAMPLE, "notes")).toHaveLength(SAMPLE.length - 1);
});

test("the workspace itself cannot be removed", () => {
  expect(removeItem(SAMPLE, ROOT)).toEqual(SAMPLE);
});

test("search looks at names and inside files", () => {
  expect(search(SAMPLE, " WEBBLY ").map(({ item, line }) => [item.name, line])).toEqual([
    ["Webbly", undefined],
    ["notes.txt", "Webbly project notes."],
  ]);
  expect(search(SAMPLE, "workspace").map(({ item }) => item.id)).toEqual(["readme"]);
  expect(search(SAMPLE, "  ")).toEqual([]);
});

test("a saved workspace opens as it was", () => {
  expect(readItems(JSON.parse(JSON.stringify(SAMPLE)))).toEqual(SAMPLE);
});

test.each([null, "text", {}, [], [{ id: ROOT }], SAMPLE.slice(1), [...SAMPLE, SAMPLE[1]]])(
  "a damaged workspace is refused (%#)",
  (saved) => expect(readItems(saved)).toBeNull(),
);

test("items that lost their folder, or go in circles, are left out", () => {
  const folder = (id: string, parentId: string): Item => ({ id, name: id, type: "folder", parentId });
  const saved = [
    ...SAMPLE,
    folder("lost", "gone"),
    folder("a", "b"),
    folder("b", "a"),
    folder("in-file", "notes"),
  ];
  expect(readItems(saved)).toEqual(SAMPLE);
});
