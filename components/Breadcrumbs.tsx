import { ChevronRight, Home } from "lucide-react";
import { useWorkspaceStore } from "@/lib/store";
import { getPath } from "@/lib/utils";

export default function Breadcrumbs() {
  const { items, selectedId, select } = useWorkspaceStore();
  const path = getPath(items, selectedId);

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {path.map((item, index) => (
        <div className="crumb-wrap" key={item.id}>
          {index > 0 && <ChevronRight size={15} />}
          <button className="crumb" onClick={() => select(item.id)}>
            {index === 0 && <Home size={15} />}
            {item.name}
          </button>
        </div>
      ))}
    </nav>
  );
}
