import { ChevronRight, FileText, Folder, FolderOpen } from "lucide-react";
import type { WorkspaceItem } from "@/types/workspace";
import { getChildren } from "@/lib/utils";
import { useWorkspaceStore } from "@/lib/store";

function TreeNode({ item, depth }: { item: WorkspaceItem; depth: number }) {
  const { items, selectedId, expandedIds, select, toggleExpanded, openFile } = useWorkspaceStore();
  const children = item.type === "folder" ? getChildren(items, item.id) : [];
  const expanded = expandedIds.includes(item.id);

  const activate = () => {
    if (item.type === "folder") select(item.id);
    else openFile(item.id);
  };

  return (
    <div>
      <div
        className={`tree-row ${selectedId === item.id ? "selected" : ""}`}
        style={{ paddingLeft: 10 + depth * 17 }}
        onClick={activate}
        title={item.name}
      >
        {item.type === "folder" ? (
          <button
            className="tree-chevron"
            onClick={(e) => { e.stopPropagation(); toggleExpanded(item.id); }}
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            <ChevronRight size={14} className={expanded ? "rotated" : ""} />
          </button>
        ) : <span className="tree-spacer" />}
        {item.type === "folder"
          ? expanded ? <FolderOpen size={17} /> : <Folder size={17} />
          : <FileText size={17} />}
        <span>{item.name}</span>
      </div>
      {item.type === "folder" && expanded && children.map((child) => (
        <TreeNode key={child.id} item={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function Tree() {
  const { items } = useWorkspaceStore();
  const root = items.find((item) => item.parentId === null);
  return root ? <TreeNode item={root} depth={0} /> : null;
}
