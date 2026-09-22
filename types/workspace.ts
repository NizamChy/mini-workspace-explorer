export type ItemType = "folder" | "file";

export interface WorkspaceItem {
  id: string;
  name: string;
  type: ItemType;
  parentId: string | null;
  content?: string;
}

export interface WorkspaceState {
  items: WorkspaceItem[];
  selectedId: string | null;
  openFileId: string | null;
  searchQuery: string;
  expandedIds: string[];
}
