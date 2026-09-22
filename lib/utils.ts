import type { WorkspaceItem } from "@/types/workspace";

export function getChildren(items: WorkspaceItem[], parentId: string) {
  return items.filter((item) => item.parentId === parentId);
}

export function getItem(items: WorkspaceItem[], id: string | null) {
  return id ? items.find((item) => item.id === id) ?? null : null;
}

export function getPath(items: WorkspaceItem[], id: string): WorkspaceItem[] {
  const result: WorkspaceItem[] = [];
  let current = getItem(items, id);
  while (current) {
    result.unshift(current);
    current = current.parentId ? getItem(items, current.parentId) : null;
  }
  return result;
}

export function getDescendantIds(items: WorkspaceItem[], id: string): string[] {
  const ids: string[] = [];
  const walk = (parentId: string) => {
    for (const child of getChildren(items, parentId)) {
      ids.push(child.id);
      if (child.type === "folder") walk(child.id);
    }
  };
  walk(id);
  return ids;
}

export function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
