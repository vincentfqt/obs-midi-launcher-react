import { useState } from "react";
import { noteName } from "./controlRoomTypes";
import type { Assignment, Target } from "./controlRoomTypes";

const notes = Array.from({ length: 128 }, (_, note) => note);
const targetKey = ({ type, id }: Target) => `${type}:${id}`;

export function AssignmentEditor({ initial, note, onNote, assignments, targets, midiReady, onSave, onRemove, onClose }: {
  initial: { id?: number; target: Target };
  note?: number;
  onNote: (value: number | undefined) => void;
  assignments: Assignment[];
  targets: Target[];
  midiReady: boolean;
  onSave: (assignment: Assignment, conflicts: number[]) => Promise<void>;
  onRemove: (id: number) => Promise<void>;
  onClose: () => void;
}) {
  const [target, setTarget] = useState(initial.target);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const conflicts = assignments.filter((item) => item.note === note && item.id !== initial.id);
  const conflictSignature = JSON.stringify([note, targetKey(target), conflicts.map(({ id }) => id)]);
  const confirmConflict = conflicts.length > 0 && confirmation === conflictSignature;
  const options = targets.some((item) => targetKey(item) === targetKey(initial.target))
    ? targets
    : [initial.target, ...targets];

  async function commit(operation: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await operation();
      onClose();
    } catch (reason) {
      setConfirmation("");
      setError(reason instanceof Error && !(reason instanceof DOMException)
        ? reason.message
        : "Impossible d’enregistrer l’assignation dans ce navigateur.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="cr-form" onSubmit={(event) => {
      event.preventDefault();
      if (note === undefined || busy) return;
      if (conflicts.length > 0 && !confirmConflict) {
        setConfirmation(conflictSignature);
        return;
      }
      const confirmed = conflicts.flatMap(({ id }) => id === undefined ? [] : [id]);
      void commit(() => onSave({ id: initial.id, note, target }, confirmed));
    }}>
      {initial.id !== undefined ? (
        <label>
          Cible
          <select value={targetKey(target)} disabled={busy} onChange={(event) => {
            const next = options.find((item) => targetKey(item) === event.target.value);
            if (next) setTarget(next);
            setConfirmation("");
          }}>
            {options.map((item) => <option key={targetKey(item)} value={targetKey(item)}>{item.type === "scene" ? "Scène" : "Sample"} · {item.label}</option>)}
          </select>
        </label>
      ) : <p className="cr-field-context"><strong>{target.label}</strong><span>{target.type === "scene" ? "Scène OBS" : "Sample audio"}</span></p>}
      <p className="cr-muted" id="cr-capture-help">
        {midiReady ? "Appuie sur une touche de ton contrôleur pour capturer sa note." : "Choisis une note ici ou active le MIDI pour la capturer depuis un contrôleur."}
      </p>
      <label>
        Note MIDI
        <select value={note ?? ""} disabled={busy} aria-describedby="cr-capture-help" onChange={(event) => {
          onNote(event.target.value === "" ? undefined : Number(event.target.value));
          setConfirmation("");
        }}>
          <option value="">Choisir une note</option>
          {notes.map((value) => <option key={value} value={value}>{noteName(value)} · {value}</option>)}
        </select>
      </label>
      <span className="cr-sr-only" role="status">{note !== undefined ? `Note ${noteName(note)} sélectionnée` : ""}</span>
      {confirmConflict && (
        <p className="cr-conflict" role="alert">
          {noteName(conflicts[0].note)} est déjà assignée à {conflicts.map(({ target: item }) => `« ${item.label} »`).join(", ")}. Réassigner cette note à « {target.label} »&nbsp;?
        </p>
      )}
      {error && <p className="cr-conflict" role="alert">{error}</p>}
      <div className="cr-dialog-actions">
        {initial.id !== undefined && (
          <button type="button" className="cr-text-button cr-danger" disabled={busy} onClick={() => {
            const id = initial.id;
            if (id !== undefined) void commit(() => onRemove(id));
          }}>Supprimer</button>
        )}
        <button type="button" className="cr-button cr-cancel" onClick={onClose}>Annuler</button>
        <button type="submit" className="cr-button cr-primary" disabled={busy || note === undefined}>
          {busy ? "Enregistrement…" : confirmConflict ? "Réassigner" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
