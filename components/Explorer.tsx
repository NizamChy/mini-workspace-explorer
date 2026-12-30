"use client";

import { FilePlus, FolderPlus, Menu, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { STORAGE_KEY, useWorkspace } from "@/lib/store";
import { pathOf, ROOT, type Item } from "@/lib/workspace";
import { FolderView } from "./FolderView";
import { NameDialog, type Naming } from "./NameDialog";
import { SearchResults } from "./SearchResults";
import { Tree } from "./Tree";

const action = "flex h-11 items-center gap-2 rounded px-3 font-medium hover:bg-white/60";

export function Explorer() {
  const { items, openId, undoable, kept, open, write, remove, startOver, undo, dismiss } = useWorkspace();
  const [query, setQuery] = useState("");
  const [naming, setNaming] = useState<Naming | null>(null);
  const [listOpen, setListOpen] = useState(false);

  // The workspace can be open in two browser tabs; both show the latest save.
  useEffect(() => {
    const follow = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) void useWorkspace.persist.rehydrate();
    };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);

  const path = pathOf(items, openId);
  const current = path[path.length - 1];
  const choose = (id: string) => {
    open(id);
    setQuery("");
    setListOpen(false);
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-7xl flex-col gap-x-6 p-4 md:h-dvh md:flex-row md:p-6">
      <aside className="flex shrink-0 flex-col text-white md:w-72">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Mini Workspace</h1>
          <button
            type="button"
            aria-expanded={listOpen}
            aria-controls="list"
            onClick={() => setListOpen(!listOpen)}
            className="flex h-11 items-center gap-2 rounded bg-desk-light px-3 font-medium md:hidden"
          >
            {listOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            {listOpen ? "Close" : "All files"}
          </button>
        </div>
        <div id="list" className={`${listOpen ? "flex" : "hidden"} min-h-0 flex-1 flex-col md:flex`}>
          <input
            type="search"
            aria-label="Search names and text"
            placeholder="Search names and text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mt-4 h-11 shrink-0 rounded bg-white px-3 text-ink placeholder:text-ink-soft"
          />
          <nav aria-label="All files" className="-mx-1 mt-4 min-h-0 flex-1 overflow-y-auto px-1 py-1">
            {query.trim() ? <SearchResults query={query} onOpen={choose} /> : <Tree onOpen={choose} />}
          </nav>
          <button
            type="button"
            onClick={() => {
              startOver();
              setListOpen(false);
            }}
            className="mt-3 h-11 shrink-0 self-start rounded px-2 text-white/85 underline underline-offset-4 hover:text-white"
          >
            Start over with the sample
          </button>
        </div>
      </aside>

      <main className="mt-4 flex min-h-0 min-w-0 flex-1 flex-col md:mt-0">
        {!kept && (
          <p role="alert" className="mb-3 rounded bg-white px-4 py-2 text-stamp">
            Your browser is not saving changes, so they will be gone when you close this page.
          </p>
        )}
        <Tabs path={path} onOpen={open} />
        {current && (
          <section
            aria-label={current.name}
            className="flex min-h-[60dvh] flex-1 flex-col rounded-lg rounded-tl-none bg-manila p-3 shadow-xl md:min-h-0 md:p-5"
          >
            <div className="mb-3 md:flex md:flex-wrap md:items-center">
              <h2 className="mr-auto mb-1 px-2 text-2xl font-semibold wrap-anywhere">{current.name}</h2>
              <div className="grid grid-cols-2 md:flex">
                {" "}
                {current.type === "folder" && (
                  <>
                    <button
                      type="button"
                      className={action}
                      onClick={() => setNaming({ type: "folder", folderId: current.id })}
                    >
                      <FolderPlus aria-hidden className="size-5" /> New folder
                    </button>
                    <button
                      type="button"
                      className={action}
                      onClick={() => setNaming({ type: "file", folderId: current.id })}
                    >
                      <FilePlus aria-hidden className="size-5" /> New text file
                    </button>
                  </>
                )}
                {current.id !== ROOT && (
                  <>
                    <button type="button" className={action} onClick={() => setNaming({ item: current })}>
                      <Pencil aria-hidden className="size-5" /> Rename
                    </button>
                    <button
                      type="button"
                      className={`${action} text-stamp`}
                      onClick={() => remove(current.id)}
                    >
                      <Trash2 aria-hidden className="size-5" /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
            {current.type === "folder" ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-1">
                <FolderView folder={current} onName={setNaming} />
              </div>
            ) : (
              <>
                <textarea
                  key={current.id}
                  aria-label={`Text of ${current.name}`}
                  value={current.content ?? ""}
                  onChange={(event) => write(current.id, event.target.value)}
                  placeholder="Start writing…"
                  className="min-h-0 flex-1 resize-none rounded-sm bg-white p-4 text-lg leading-relaxed shadow-md md:p-8"
                />
                {kept && <p className="mt-2 px-2 text-sm">Saved in this browser as you type.</p>}
              </>
            )}
          </section>
        )}
      </main>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 flex justify-center">
        {undoable && (
          <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-lg bg-ink py-2 pr-2 pl-4 text-white shadow-2xl ring-1 ring-white/30">
            <span className="truncate">{undoable.message}</span>
            <button
              type="button"
              onClick={undo}
              className="h-10 rounded px-3 font-semibold text-manila hover:bg-white/10"
            >
              Undo
            </button>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={dismiss}
              className="grid size-10 shrink-0 place-items-center rounded hover:bg-white/10"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
        )}
      </div>

      {naming && <NameDialog naming={naming} onClose={() => setNaming(null)} />}
    </div>
  );
}

/** The way to the open item, as the tabs of the folders it is in. */
function Tabs({ path, onOpen }: { path: Item[]; onOpen: (id: string) => void }) {
  return (
    <nav aria-label="Where you are" className="overflow-x-auto pt-1">
      <ol className="flex items-end">
        {path.map((item, index) => {
          const last = index === path.length - 1;
          return (
            <li key={item.id} className="max-w-52 shrink-0">
              <button
                type="button"
                aria-current={last ? "page" : undefined}
                onClick={() => onOpen(item.id)}
                className={`mr-1 block max-w-full truncate rounded-t-lg px-4 font-medium outline-offset-[-3px]! ${
                  last ? "h-11 bg-manila" : "h-9 bg-manila-dark hover:bg-manila"
                }`}
              >
                {item.name}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
