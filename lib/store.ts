import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { WorkspaceItem } from "@/types/workspace";
import { WORKSPACE_ID, seedItems } from "./seed";
import { getDescendantIds } from "./utils";

interface WorkspaceStore {
  items: WorkspaceItem[];
  selectedId: string;
  openFileId: string | null;
  searchQuery: string;
  expandedIds: string[];
  select: (id: string) => void;
  openFile: (id: string) => void;
  closeFile: () => void;
  setSearchQuery: (query: string) => void;
  toggleExpanded: (id: string) => void;
  addItem: (name: string, type: "folder" | "file", parentId: string) => { ok: boolean; error?: string };
  renameItem: (id: string, name: string) => { ok: boolean; error?: string };
  deleteItem: (id: string) => void;
  updateFileContent: (id: string, content: string) => void;
  resetWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (set, get) => ({
      items: seedItems,
      selectedId: WORKSPACE_ID,
      openFileId: null,
      searchQuery: "",
      expandedIds: [WORKSPACE_ID, "projects", "webbly"],

      select: (id) => set({ selectedId: id, openFileId: null }),

      openFile: (id) => {
        const item = get().items.find((entry) => entry.id === id);
        if (!item || item.type !== "file") return;
        set({ openFileId: id });
      },

      closeFile: () => set({ openFileId: null }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      toggleExpanded: (id) =>
        set((state) => ({
          expandedIds: state.expandedIds.includes(id)
            ? state.expandedIds.filter((entry) => entry !== id)
            : [...state.expandedIds, id],
        })),

      addItem: (name, type, parentId) => {
        const trimmed = name.trim();
        if (!trimmed) return { ok: false, error: "Name cannot be empty." };

        const state = get();
        const parent = state.items.find((item) => item.id === parentId);
        if (!parent || parent.type !== "folder") {
          return { ok: false, error: "The destination folder does not exist." };
        }

        const duplicate = state.items.some(
          (item) =>
            item.parentId === parentId &&
            item.name.toLowerCase() === trimmed.toLowerCase(),
        );
        if (duplicate) {
          return { ok: false, error: "An item with this name already exists here." };
        }

        const item: WorkspaceItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          name: trimmed,
          type,
          parentId,
          ...(type === "file" ? { content: "" } : {}),
        };

        set({
          items: [...state.items, item],
          selectedId: parentId,
          expandedIds: state.expandedIds.includes(parentId)
            ? state.expandedIds
            : [...state.expandedIds, parentId],
        });

        return { ok: true };
      },

      renameItem: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return { ok: false, error: "Name cannot be empty." };

        const state = get();
        const item = state.items.find((entry) => entry.id === id);
        if (!item) return { ok: false, error: "Item not found." };
        if (item.id === WORKSPACE_ID) return { ok: false, error: "Workspace cannot be renamed." };

        const duplicate = state.items.some(
          (entry) =>
            entry.id !== id &&
            entry.parentId === item.parentId &&
            entry.name.toLowerCase() === trimmed.toLowerCase(),
        );
        if (duplicate) return { ok: false, error: "An item with this name already exists here." };

        set({
          items: state.items.map((entry) =>
            entry.id === id ? { ...entry, name: trimmed } : entry,
          ),
        });
        return { ok: true };
      },

      deleteItem: (id) => {
        if (id === WORKSPACE_ID) return;

        const state = get();
        const item = state.items.find((entry) => entry.id === id);
        if (!item) return;

        const removedIds = new Set([id, ...getDescendantIds(state.items, id)]);
        const nextItems = state.items.filter((entry) => !removedIds.has(entry.id));
        const parentId = item.parentId ?? WORKSPACE_ID;
        const selectedWasRemoved = removedIds.has(state.selectedId);
        const openWasRemoved = state.openFileId ? removedIds.has(state.openFileId) : false;

        set({
          items: nextItems,
          selectedId: selectedWasRemoved ? parentId : state.selectedId,
          openFileId: openWasRemoved ? null : state.openFileId,
          expandedIds: state.expandedIds.filter((entry) => !removedIds.has(entry)),
        });
      },

      updateFileContent: (id, content) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id && item.type === "file" ? { ...item, content } : item,
          ),
        })),

      resetWorkspace: () =>
        set({
          items: seedItems,
          selectedId: WORKSPACE_ID,
          openFileId: null,
          searchQuery: "",
          expandedIds: [WORKSPACE_ID, "projects", "webbly"],
        }),
    }),
    {
      name: "mini-workspace-explorer",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        selectedId: state.selectedId,
        openFileId: state.openFileId,
        searchQuery: "",
        expandedIds: state.expandedIds,
      }),
    },
  ),
);
