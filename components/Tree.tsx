import { ChevronRight } from "lucide-react";
import { useWorkspace } from "@/lib/store";
import { childrenOf, findItem, ROOT } from "@/lib/workspace";
import { ItemIcon } from "./ItemIcon";

export function Tree({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <ul>
      <Branch id={ROOT} onOpen={onOpen} />
    </ul>
  );
}

function Branch({ id, onOpen }: { id: string; onOpen: (id: string) => void }) {
  const { items, openId, expandedIds, toggle } = useWorkspace();
  const item = findItem(items, id);
  if (!item) return null;
  const children = item.type === "folder" ? childrenOf(items, id) : [];
  const expanded = expandedIds.includes(id);
  return (
    <li>
      <div className={`flex items-center rounded ${id === openId ? "bg-white/20" : "hover:bg-white/10"}`}>
        {children.length > 0 ? (
          <button
            type="button"
            aria-label={`Contents of ${item.name}`}
            aria-expanded={expanded}
            onClick={() => toggle(id)}
            className="grid size-9 shrink-0 place-items-center rounded"
          >
            <ChevronRight
              aria-hidden
              className={`size-4 transition-transform ${expanded ? "rotate-90" : ""}`}
            />
          </button>
        ) : (
          <span className="w-9 shrink-0" />
        )}
        <button
          type="button"
          aria-current={id === openId || undefined}
          onClick={() => onOpen(id)}
          className="flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded pr-2 text-left"
        >
          <ItemIcon type={item.type} />
          <span className="truncate">{item.name}</span>
        </button>
      </div>
      {expanded && children.length > 0 && (
        <ul className="ml-4">
          {children.map((child) => (
            <Branch key={child.id} id={child.id} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </li>
  );
}
