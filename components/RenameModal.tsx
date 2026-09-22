import { useState } from "react";
import Modal from "./Modal";

interface Props {
  currentName: string;
  onClose: () => void;
  onRename: (name: string) => { ok: boolean; error?: string };
}

export default function RenameModal({ currentName, onClose, onRename }: Props) {
  const [name, setName] = useState(currentName);
  const [error, setError] = useState("");

  const submit = () => {
    const result = onRename(name);
    if (!result.ok) {
      setError(result.error ?? "Could not rename item.");
      return;
    }
    onClose();
  };

  return (
    <Modal title="Rename item" onClose={onClose}>
      <div className="modal-form">
        <label>
          New name
          <input autoFocus value={name} onChange={(e) => { setName(e.target.value); setError(""); }} onKeyDown={(e) => e.key === "Enter" && submit()} />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions">
          <button className="button secondary" onClick={onClose}>Cancel</button>
          <button className="button primary" onClick={submit}>Rename</button>
        </div>
      </div>
    </Modal>
  );
}
