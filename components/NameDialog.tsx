import { useEffect, useRef, useState, type FormEvent } from "react";
import { useWorkspace } from "@/lib/store";
import { findItem, nameProblem, type Item, type ItemType } from "@/lib/workspace";

/** What the dialog is naming: something new in a folder, or an item that is already there. */
export type Naming = { type: ItemType; folderId: string } | { item: Item };

export function NameDialog({ naming, onClose }: { naming: Naming; onClose: () => void }) {
  const { items, create, rename } = useWorkspace();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const item = "item" in naming ? naming.item : null;
  const folderId = "item" in naming ? naming.item.parentId : naming.folderId;
  const kind = "item" in naming ? naming.item.type : naming.type;

  useEffect(() => {
    dialog.current?.showModal();
    // For a file, leave the ending unselected so that typing replaces only the name.
    const name = input.current?.value ?? "";
    const dot = name.lastIndexOf(".");
    input.current?.setSelectionRange(0, kind === "file" && dot > 0 ? dot : name.length);
  }, [kind]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = input.current?.value ?? "";
    const found = nameProblem(items, folderId ?? "", name, item?.id);
    if (found) {
      setProblem(found);
      input.current?.focus();
      return;
    }
    if (item) rename(item.id, name);
    else if (folderId) create(folderId, kind, name);
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="name-title"
      className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-lg bg-white p-6 text-ink shadow-2xl backdrop:bg-black/50"
    >
      <form onSubmit={submit} noValidate>
        <h2 id="name-title" className="text-xl font-semibold wrap-anywhere">
          {item ? `Rename ${item.name}` : kind === "folder" ? "New folder" : "New text file"}
        </h2>
        {!item && (
          <p className="mt-1 text-ink-soft wrap-anywhere">In {findItem(items, folderId ?? "")?.name}</p>
        )}
        <label htmlFor="name" className="mt-4 block font-medium">
          Name
        </label>
        <input
          ref={input}
          id="name"
          autoComplete="off"
          maxLength={80}
          defaultValue={item?.name ?? (kind === "file" ? "untitled.txt" : "")}
          onChange={() => setProblem(null)}
          aria-invalid={!!problem}
          aria-describedby={problem ? "name-problem" : undefined}
          className="mt-1 h-11 w-full rounded border border-ink-soft px-3"
        />
        {problem && (
          <p id="name-problem" role="alert" className="mt-1 text-stamp">
            {problem}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="h-11 rounded px-4 font-medium hover:bg-rule"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-11 rounded bg-desk px-4 font-medium text-white hover:bg-desk-light"
          >
            {item ? "Rename" : kind === "folder" ? "Create folder" : "Create file"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
