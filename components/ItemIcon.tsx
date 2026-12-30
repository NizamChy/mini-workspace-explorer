import { FileText, Folder } from "lucide-react";
import type { ItemType } from "@/lib/workspace";

export function ItemIcon({ type, className = "" }: { type: ItemType; className?: string }) {
  const Icon = type === "folder" ? Folder : FileText;
  return (
    <Icon
      aria-hidden
      className={`size-5 shrink-0 ${type === "folder" ? "fill-manila text-manila-dark" : "fill-white text-ink-soft"} ${className}`}
    />
  );
}
