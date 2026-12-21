import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { noteName } from "./controlRoomTypes";
import type { Assignment, Target } from "./controlRoomTypes";

export function ControlRoomDialog({ children, title, onClose }: {
  children: ReactNode;
  title: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    element?.showModal();
    element?.querySelector<HTMLElement>("input:not([readonly]), select")?.focus();
    return () => {
      element?.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="cr-dialog"
      aria-labelledby="cr-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
    >
      <header className="cr-dialog-header">
        <h2 id="cr-dialog-title">{title}</h2>
        <button type="button" className="cr-icon-button" aria-label="Fermer" onClick={onClose}>
          <XMarkIcon aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  );
}

export function AssignmentForm({ target, previousNote, assignments, onSave, onRemove, onClose }: {
  target: Target;
  previousNote?: number;
  assignments: Assignment[];
  onSave: (note: number) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const notes = Array.from({ length: 128 }, (_, note) => note);
  const [note, setNote] = useState(previousNote ?? notes.find((value) => value >= 48 && !assignments.some((item) => item.note === value)) ?? 48);
  const [confirmConflict, setConfirmConflict] = useState(false);
  const conflict = assignments.find((item) => item.note === note && item.note !== previousNote);

  return (
    <form className="cr-form" onSubmit={(event) => {
      event.preventDefault();
      if (conflict && !confirmConflict) {
        setConfirmConflict(true);
        return;
      }
      onSave(note);
    }}>
      <p className="cr-field-context"><strong>{target.label}</strong><span>{target.type === "scene" ? "Scène OBS" : "Sample audio"}</span></p>
      <label>
        Note MIDI simulée
        <select value={note} onChange={(event) => { setNote(Number(event.target.value)); setConfirmConflict(false); }}>
          {notes.map((value) => <option key={value} value={value}>{noteName(value)} · {value}</option>)}
        </select>
      </label>
      {confirmConflict && conflict && (
        <p className="cr-conflict" role="alert">
          {noteName(note)} déclenche déjà « {conflict.target.label} ». Réassigner cette note à « {target.label} »&nbsp;?
        </p>
      )}
      <div className="cr-dialog-actions">
        {previousNote !== undefined && (
          <button type="button" className="cr-text-button cr-danger" onClick={onRemove}>Supprimer</button>
        )}
        <button type="button" className="cr-button cr-cancel" onClick={onClose}>Annuler</button>
        <button type="submit" className="cr-button cr-primary">
          {confirmConflict ? "Réassigner" : "Simuler l’appui"}
        </button>
      </div>
    </form>
  );
}
