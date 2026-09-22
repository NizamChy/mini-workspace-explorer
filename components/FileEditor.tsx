"use client"

import { useEffect, useState } from "react";
import { ArrowLeft, FileText, Save } from "lucide-react";
import { useWorkspaceStore } from "@/lib/store";

export default function FileEditor() {
  const { items, openFileId, closeFile, updateFileContent } = useWorkspaceStore();
  const file = items.find((item) => item.id === openFileId && item.type === "file");
  const [draft, setDraft] = useState(file?.content ?? "");
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    setDraft(file?.content ?? "");
    setSaved(true);
  }, [file?.id]);

  if (!file) return null;

  const save = () => {
    updateFileContent(file.id, draft);
    setSaved(true);
  };

  const back = () => {
    if (!saved && !window.confirm("You have unsaved changes. Leave without saving?")) return;
    closeFile();
  };

  return (
    <section className="editor-panel">
      <div className="editor-toolbar">
        <button className="button secondary" onClick={back}><ArrowLeft size={16} /> Back</button>
        <div className="editor-title"><FileText size={18} /><span>{file.name}</span></div>
        <button className="button primary" onClick={save} disabled={saved}><Save size={16} /> {saved ? "Saved" : "Save"}</button>
      </div>
      <textarea
        className="editor"
        value={draft}
        onChange={(e) => { setDraft(e.target.value); setSaved(false); }}
        spellCheck={false}
        aria-label={`Editing ${file.name}`}
      />
    </section>
  );
}
