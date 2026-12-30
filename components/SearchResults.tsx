import { useWorkspace } from "@/lib/store";
import { pathOf, search } from "@/lib/workspace";
import { ItemIcon } from "./ItemIcon";

export function SearchResults({ query, onOpen }: { query: string; onOpen: (id: string) => void }) {
  const items = useWorkspace((state) => state.items);
  const matches = search(items, query);
  return (
    <>
      <p role="status" className="px-2 pb-2 text-sm text-white/80">
        {matches.length === 0
          ? `Nothing has “${query.trim()}” in its name or text.`
          : `${matches.length} found`}
      </p>
      <ul>
        {matches.map(({ item, line }) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onOpen(item.id)}
              className="flex w-full gap-2 rounded p-2 text-left hover:bg-white/10"
            >
              <ItemIcon type={item.type} />
              <span className="min-w-0">
                <span className="block truncate">{item.name}</span>
                <span className="block truncate text-sm text-white/75">
                  {line ??
                    `in ${pathOf(items, item.id)
                      .slice(0, -1)
                      .map((folder) => folder.name)
                      .join(" / ")}`}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
