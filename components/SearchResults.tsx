import { FileText, FolderSearch } from "lucide-react";
import { useWorkspaceStore } from "@/lib/store";
import { getPath } from "@/lib/utils";

export default function SearchResults() {
  const { items, searchQuery, select, openFile } = useWorkspaceStore();
  const query = searchQuery.trim().toLowerCase();
  const results = query
    ? items.filter((item) => item.id !== "workspace-root" && item.name.toLowerCase().includes(query))
    : [];

  if (!query) return null;

  return (
    <div className="search-results">
      <div className="search-heading">{results.length} result{results.length === 1 ? "" : "s"}</div>
      {results.length === 0 ? (
        <div className="empty-search">No matching files or folders.</div>
      ) : results.map((item) => {
        const path = getPath(items, item.id);
        return (
          <button
            className="search-result"
            key={item.id}
            onClick={() => item.type === "folder" ? select(item.id) : openFile(item.id)}
          >
            {item.type === "folder" ? <FolderSearch size={18} /> : <FileText size={18} />}
            <span>
              <strong>{item.name}</strong>
              <small>{path.slice(0, -1).map((p) => p.name).join(" / ")}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
