export type ItemType = "folder" | "file";

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  /** The folder that holds this item. Only the workspace itself has none. */
  parentId: string | null;
  content?: string;
}

export const ROOT = "workspace-root";

export const SAMPLE: Item[] = [
  { id: ROOT, name: "Workspace", type: "folder", parentId: null },
  { id: "projects", name: "Projects", type: "folder", parentId: ROOT },
  { id: "webbly", name: "Webbly", type: "folder", parentId: "projects" },
  {
    id: "notes",
    name: "notes.txt",
    type: "file",
    parentId: "webbly",
    content: "Webbly project notes.\n\n- Review landing page\n- Update responsive navigation",
  },
  {
    id: "tasks",
    name: "tasks.txt",
    type: "file",
    parentId: "webbly",
    content: "Tasks:\n1. Finish dashboard\n2. Add tests\n3. Deploy",
  },
  { id: "personal", name: "Personal", type: "folder", parentId: "projects" },
  { id: "documents", name: "Documents", type: "folder", parentId: ROOT },
  {
    id: "readme",
    name: "README.txt",
    type: "file",
    parentId: ROOT,
    content: "Welcome to your workspace.\n\nMake folders and text files, and arrange them however you like.",
  },
];

export const findItem = (items: Item[], id: string) => items.find((item) => item.id === id);

/** What a folder holds: folders first, then files, each by name. */
export const childrenOf = (items: Item[], folderId: string) =>
  items
    .filter((item) => item.parentId === folderId)
    .sort((a, b) =>
      a.type === b.type
        ? a.name.localeCompare(b.name, undefined, { numeric: true })
        : a.type === "folder"
          ? -1
          : 1,
    );

/** The way from the workspace down to an item, the item included. */
export const pathOf = (items: Item[], id: string): Item[] => {
  const path: Item[] = [];
  for (
    let item = findItem(items, id);
    item;
    item = item.parentId ? findItem(items, item.parentId) : undefined
  )
    path.unshift(item);
  return path;
};

/** Why a name cannot be used in a folder, or null when it can. */
export const nameProblem = (items: Item[], folderId: string, name: string, ownId?: string) => {
  const wanted = name.trim().toLowerCase();
  if (!wanted) return "Type a name first.";
  const taken = items.some(
    (item) => item.parentId === folderId && item.id !== ownId && item.name.toLowerCase() === wanted,
  );
  return taken ? "This folder already has something with that name." : null;
};

/** Takes an item out, along with everything inside it. */
export const removeItem = (items: Item[], id: string): Item[] =>
  id === ROOT ? items : items.filter((item) => !pathOf(items, item.id).some((step) => step.id === id));

export interface Match {
  item: Item;
  /** The line of the file where the words were found, when the name does not have them. */
  line?: string;
}

export const search = (items: Item[], query: string): Match[] => {
  const words = query.trim().toLowerCase();
  if (!words) return [];
  return items.flatMap<Match>((item) => {
    if (item.id === ROOT) return [];
    if (item.name.toLowerCase().includes(words)) return [{ item }];
    const line = item.content?.split("\n").find((text) => text.toLowerCase().includes(words));
    return line === undefined ? [] : [{ item, line: line.trim() }];
  });
};

/** Checks items read from the browser, which may be old or damaged. Returns null when they are unusable. */
export const readItems = (saved: unknown): Item[] | null => {
  if (!Array.isArray(saved)) return null;
  const items = saved.filter(
    (item): item is Item =>
      typeof item?.id === "string" &&
      typeof item.name === "string" &&
      (item.type === "folder" || item.type === "file") &&
      (item.parentId === null || typeof item.parentId === "string") &&
      (item.content === undefined || typeof item.content === "string"),
  );
  const byId = new Map(items.map((item) => [item.id, item]));
  if (byId.size !== items.length || byId.get(ROOT)?.type !== "folder" || byId.get(ROOT)?.parentId !== null)
    return null;
  // Every item must lead back to the workspace through folders, without going in circles.
  const reachable = (item: Item) => {
    let step: Item | undefined = item;
    for (let depth = 0; step && depth <= items.length; depth++) {
      if (step.id === ROOT) return true;
      const parent: Item | undefined = step.parentId ? byId.get(step.parentId) : undefined;
      step = parent?.type === "folder" ? parent : undefined;
    }
    return false;
  };
  return items.filter(reachable);
};
