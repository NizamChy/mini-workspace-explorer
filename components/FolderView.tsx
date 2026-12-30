import { Pencil, Trash2 } from "lucide-react";
import { useWorkspace } from "@/lib/store";
import { childrenOf, type Item } from "@/lib/workspace";
import { ItemIcon } from "./ItemIcon";
import type { Naming } from "./NameDialog";

const summary = (items: Item[], item: Item) => {
  if (item.type === "folder") {
    const count = childrenOf(items, item.id).length;
    return count === 0 ? "Empty" : count === 1 ? "1 item" : `${count} items`;
  }
  return item.content?.trim().split("\n")[0] || "Nothing written yet";
};

export function FolderView({ folder, onName }: { folder: Item; onName: (naming: Naming) => void }) {
  const { items, open, remove } = useWorkspace();
  const children = childrenOf(items, folder.id);

  if (children.length === 0)
    return (
      <p className="grid flex-1 place-items-center p-8 text-center text-lg">
        This folder is empty. Add a folder or a text file to it.
      </p>
    );

  return (
    <ul className="divide-y divide-manila-dark/60">
      {children.map((item) => (
        <li key={item.id} className="flex items-center gap-1 rounded hover:bg-white/40">
          <button
            type="button"
            onClick={() => open(item.id)}
            className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded px-2 text-left"
          >
            <ItemIcon type={item.type} className="size-7 stroke-[1.5] text-ink!" />
            <span className="min-w-0">
              <span className="block truncate font-medium">{item.name}</span>
              <span className="block truncate text-sm">{summary(items, item)}</span>
            </span>
          </button>
          <button
            type="button"
            aria-label={`Rename ${item.name}`}
            title="Rename"
            onClick={() => onName({ item })}
            className="grid size-11 shrink-0 place-items-center rounded hover:bg-white/70"
          >
            <Pencil aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label={`Delete ${item.name}`}
            title="Delete"
            onClick={() => remove(item.id)}
            className="grid size-11 shrink-0 place-items-center rounded text-stamp hover:bg-white/70"
          >
            <Trash2 aria-hidden className="size-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}
