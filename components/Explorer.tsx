"use client"

import { useMemo, useState } from "react";
import {
  FilePlus2, FolderPlus, MoreVertical, Pencil, Plus, RefreshCcw, Search, Trash2,
  FolderOpen, FileText, PanelLeftClose, PanelLeftOpen
} from "lucide-react";
import { useWorkspaceStore } from "@/lib/store";
import { getChildren } from "@/lib/utils";
import Tree from "./Tree";
import Breadcrumbs from "./Breadcrumbs";
import SearchResults from "./SearchResults";
import FileEditor from "./FileEditor";
import CreateModal from "./CreateModal";
import RenameModal from "./RenameModal";

export default function Explorer() {
  const store = useWorkspaceStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const selected = store.items.find((item) => item.id === store.selectedId);
  const children = useMemo(
    () => selected?.type === "folder" ? getChildren(store.items, selected.id) : [],
    [selected, store.items],
  );

  const deleteSelected = () => {
    if (!selected || selected.id === "workspace-root") return;
    const message = selected.type === "folder"
      ? `Delete "${selected.name}" and all of its contents?`
      : `Delete "${selected.name}"?`;
    if (window.confirm(message)) store.deleteItem(selected.id);
  };

  const reset = () => {
    if (window.confirm("Reset the workspace to its original sample data?")) store.resetWorkspace();
  };

  return (
    <main className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-head">
          <div>
            <div className="brand-mark">MW</div>
            <div>
              <strong>Mini Workspace</strong>
              <span>Explorer</span>
            </div>
          </div>
          <button className="icon-button mobile-only" onClick={() => setSidebarOpen(false)}><PanelLeftClose size={18} /></button>
        </div>
        <div className="tree-title">WORKSPACE</div>
        <div className="tree">
          <Tree />
        </div>
      </aside>

      <section className="main">
        <header className="topbar">
          <button className="icon-button sidebar-toggle" onClick={() => setSidebarOpen((v) => !v)}>
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
          <div className="search-box">
            <Search size={17} />
            <input
              value={store.searchQuery}
              onChange={(e) => store.setSearchQuery(e.target.value)}
              placeholder="Search the workspace..."
            />
            {store.searchQuery && <button className="clear-search" onClick={() => store.setSearchQuery("")}>×</button>}
          </div>
          <button className="icon-button" title="Reset sample workspace" onClick={reset}><RefreshCcw size={17} /></button>
        </header>

        <div className="content">
          <Breadcrumbs />
          <SearchResults />

          {store.openFileId ? <FileEditor /> : (
            <>
              <div className="panel-head">
                <div>
                  <h1>{selected?.name ?? "Workspace"}</h1>
                  <p>{children.length} item{children.length === 1 ? "" : "s"}</p>
                </div>
                <div className="actions">
                  <button className="button secondary" onClick={() => setCreateOpen(true)}><Plus size={16} /> Create</button>
                  {selected && selected.id !== "workspace-root" && (
                    <>
                      <button className="icon-button" title="Rename" onClick={() => setRenameOpen(true)}><Pencil size={17} /></button>
                      <button className="icon-button danger-icon" title="Delete" onClick={deleteSelected}><Trash2 size={17} /></button>
                    </>
                  )}
                </div>
              </div>

              <div className="quick-actions">
                <button onClick={() => setCreateOpen(true)}><FolderPlus size={17} /> New folder</button>
                <button onClick={() => setCreateOpen(true)}><FilePlus2 size={17} /> New text file</button>
              </div>

              {children.length === 0 ? (
                <div className="empty-state">
                  <FolderOpen size={42} />
                  <h2>This folder is empty</h2>
                  <p>Create a folder or text file to get started.</p>
                </div>
              ) : (
                <div className="item-grid">
                  {children.map((item) => (
                    <button
                      key={item.id}
                      className="file-card"
                      onDoubleClick={() => item.type === "file" ? store.openFile(item.id) : store.select(item.id)}
                      onClick={() => item.type === "folder" ? store.select(item.id) : undefined}
                    >
                      <div className={`file-icon ${item.type}`}>
                        {item.type === "folder" ? <FolderOpen size={25} /> : <FileText size={25} />}
                      </div>
                      <div className="file-card-text">
                        <strong>{item.name}</strong>
                        <span>{item.type === "folder" ? "Folder" : "Text file"}</span>
                      </div>
                      <MoreVertical size={17} className="muted" />
                    </button>
                  ))}
                </div>
              )}
              <p className="hint">Tip: double-click a file to edit it, or use the sidebar to navigate folders.</p>
            </>
          )}
        </div>
      </section>

      {createOpen && (
        <CreateModal
          onClose={() => setCreateOpen(false)}
          onCreate={(name, type) => store.addItem(name, type, store.selectedId)}
        />
      )}
      {renameOpen && selected && (
        <RenameModal
          currentName={selected.name}
          onClose={() => setRenameOpen(false)}
          onRename={(name) => store.renameItem(selected.id, name)}
        />
      )}
    </main>
  );
}
