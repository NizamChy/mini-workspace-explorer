import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import { findItem, pathOf, readItems, removeItem, ROOT, SAMPLE, type Item, type ItemType } from "./workspace";

interface Saved {
  items: Item[];
  /** The folder or file on the desk. */
  openId: string;
  /** Folders that are unfolded in the tree. */
  expandedIds: string[];
}

interface Workspace extends Saved {
  /** The last thing taken away, until it is brought back or something else is taken away. */
  undoable: { message: string; bringBack: (now: Item[]) => Item[]; openId?: string } | null;
  /** False when the browser refused to keep the workspace. */
  kept: boolean;
  open: (id: string) => void;
  toggle: (id: string) => void;
  create: (folderId: string, type: ItemType, name: string) => void;
  rename: (id: string, name: string) => void;
  write: (id: string, content: string) => void;
  remove: (id: string) => void;
  startOver: () => void;
  undo: () => void;
  dismiss: () => void;
}

export const STORAGE_KEY = "mini-workspace-explorer";

const START: Saved = { items: SAMPLE, openId: ROOT, expandedIds: [ROOT, "projects"] };

/** Reads a saved workspace. The first version kept the open folder and the open file apart. */
export const restore = (saved: unknown): Partial<Saved> => {
  const old = (saved ?? {}) as Record<string, unknown>;
  const items = readItems(old.items);
  if (!items) return {};
  const openId = [old.openId, old.openFileId, old.selectedId].find(
    (id): id is string => typeof id === "string" && !!findItem(items, id),
  );
  const expandedIds = Array.isArray(old.expandedIds)
    ? old.expandedIds.filter((id): id is string => typeof id === "string" && !!findItem(items, id))
    : [ROOT];
  return { items, openId: openId ?? ROOT, expandedIds };
};

const storage: PersistStorage<Saved> = {
  getItem: (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null");
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    let kept = true;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      kept = false; // Storage is full or blocked.
    }
    // Later, because this runs in the middle of another change.
    queueMicrotask(() => {
      if (useWorkspace.getState().kept !== kept) useWorkspace.setState({ kept });
    });
  },
  removeItem: (key) => localStorage.removeItem(key),
};

export const useWorkspace = create<Workspace>()(
  persist(
    (set) => ({
      ...START,
      undoable: null,
      kept: true,

      open: (id) =>
        set(({ items, expandedIds }) => {
          const above = pathOf(items, id)
            .slice(0, -1)
            .map((folder) => folder.id);
          return { openId: id, expandedIds: [...new Set([...expandedIds, ...above])] };
        }),

      toggle: (id) =>
        set(({ expandedIds }) => ({
          expandedIds: expandedIds.includes(id)
            ? expandedIds.filter((other) => other !== id)
            : [...expandedIds, id],
        })),

      create: (folderId, type, name) =>
        set(({ items, openId, expandedIds }) => {
          const item: Item = { id: crypto.randomUUID(), name: name.trim(), type, parentId: folderId };
          if (type === "file") item.content = "";
          return {
            items: [...items, item],
            openId: type === "file" ? item.id : openId,
            expandedIds: [...new Set([...expandedIds, folderId])],
          };
        }),

      rename: (id, name) =>
        set(({ items }) => ({
          items: items.map((item) => (item.id === id ? { ...item, name: name.trim() } : item)),
        })),

      write: (id, content) =>
        set(({ items }) => ({ items: items.map((item) => (item.id === id ? { ...item, content } : item)) })),

      remove: (id) =>
        set(({ items, openId }) => {
          const item = findItem(items, id);
          if (!item?.parentId) return {};
          const left = removeItem(items, id);
          const removed = items.filter((other) => !left.includes(other));
          const wasOpen = removed.some((other) => other.id === openId);
          return {
            items: left,
            openId: wasOpen ? item.parentId : openId,
            undoable: {
              message: `Deleted ${item.name}`,
              bringBack: (now) => [...now, ...removed],
              openId: wasOpen ? openId : undefined,
            },
          };
        }),

      startOver: () =>
        set(({ items, openId }) => ({
          ...START,
          undoable: { message: "Started over with the sample workspace", bringBack: () => items, openId },
        })),

      undo: () =>
        set(({ items, openId, undoable }) =>
          undoable
            ? { items: undoable.bringBack(items), openId: undoable.openId ?? openId, undoable: null }
            : {},
        ),

      dismiss: () => set({ undoable: null }),
    }),
    {
      name: STORAGE_KEY,
      storage,
      partialize: ({ items, openId, expandedIds }) => ({ items, openId, expandedIds }),
      merge: (saved, current) => ({ ...current, ...restore(saved) }),
    },
  ),
);
