"use client"

import { useState } from "react";
import Modal from "./Modal";

interface Props {
  onClose: () => void;
  onCreate: (name: string, type: "folder" | "file") => { ok: boolean; error?: string };
}

export default function CreateModal({ onClose, onCreate }: Props) {
  const [type, setType] = useState<"folder" | "file">("folder");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const result = onCreate(name, type);
    if (!result.ok) {
      setError(result.error ?? "Could not create item.");
      return;
    }
    onClose();
  };

  return (
    <Modal title="Create item" onClose={onClose}>
      <div className="modal-form">
        <div className="segmented">
          <button className={type === "folder" ? "active" : ""} onClick={() => setType("folder")}>Folder</button>
          <button className={type === "file" ? "active" : ""} onClick={() => setType("file")}>Text file</button>
        </div>
        <label>
          Name
          <input autoFocus value={name} onChange={(e) => { setName(e.target.value); setError(""); }} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder={type === "file" ? "notes.txt" : "New folder"} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions">
          <button className="button secondary" onClick={onClose}>Cancel</button>
          <button className="button primary" onClick={submit}>Create</button>
        </div>
      </div>
    </Modal>
  );
}
