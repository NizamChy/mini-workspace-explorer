import type { WorkspaceItem } from "@/types/workspace";

export const WORKSPACE_ID = "workspace-root";

export const seedItems: WorkspaceItem[] = [
  { id: WORKSPACE_ID, name: "Workspace", type: "folder", parentId: null },
  { id: "projects", name: "Projects", type: "folder", parentId: WORKSPACE_ID },
  { id: "webbly", name: "Webbly", type: "folder", parentId: "projects" },
  { id: "notes", name: "notes.txt", type: "file", parentId: "webbly", content: "Webbly project notes.\n\n- Review landing page\n- Update responsive navigation" },
  { id: "tasks", name: "tasks.txt", type: "file", parentId: "webbly", content: "Tasks:\n1. Finish dashboard\n2. Add tests\n3. Deploy" },
  { id: "personal", name: "Personal", type: "folder", parentId: "projects" },
  { id: "documents", name: "Documents", type: "folder", parentId: WORKSPACE_ID },
  { id: "readme", name: "README.txt", type: "file", parentId: WORKSPACE_ID, content: "Welcome to your Mini Workspace Explorer.\n\nCreate folders and text files, then organize them however you like." },
];
