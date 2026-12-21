import { useEffect, useMemo, useRef, useState } from "react";
import { useAudioSamples } from "../../hooks/audio/useAudioSamples";
import { useMidi } from "../../hooks/midi/useMidi";
import { useMidiMappings } from "../../hooks/midi/useMidiMappings";
import { useObs } from "../../hooks/obs/useObs";
import { useObsCredentials } from "../../hooks/obs/useObsCredentials";
import { deleteMapping, saveMapping } from "../../libs/midiMappingDbClient";
import { AssignmentEditor } from "./AssignmentEditor";
import { ControlRoomDialog } from "./ControlRoomDialog";
import { ControlRoomLayout } from "./ControlRoomLayout";
import { AssignmentsPanel, SamplesPanel, ScenePanel } from "./ControlRoomPanels";
import { assignmentIndex, noteName } from "./controlRoomTypes";
import type { Assignment, Target } from "./controlRoomTypes";

type Overlay =
  | { kind: "obs" }
  | { kind: "midi" }
  | { kind: "assign"; target: Target; id?: number }
  | { kind: "remove-sample"; id: string };

export default function ControlRoom() {
  const obs = useObs();
  const audio = useAudioSamples();
  const { credentials, setCredentials, saveCredentials } = useObsCredentials();
  const mappings = useMidiMappings();
  const { byNote, byTarget } = useMemo(() => assignmentIndex(mappings.assignments), [mappings.assignments]);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [chosenNote, setChosenNote] = useState<number>();
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timeout);
  }, [notice]);

  const midi = useMidi((note) => {
    if (overlay?.kind === "assign") {
      setChosenNote(note);
      return;
    }
    const target = byNote.get(note)?.target;
    if (target?.type === "scene") void obs.changeScene(target.id);
    if (target?.type === "sample") void audio.play(target.id, true);
  });

  const obsConnected = obs.status === "connected";
  const openObs = () => setOverlay({ kind: "obs" });
  const openMidi = () => setOverlay({ kind: "midi" });
  const closeOverlay = () => setOverlay((current) => current === overlay ? null : current);
  const notesFor = (type: Target["type"], id: string) => byTarget[type].get(id) ?? [];
  const targets: Target[] = [
    ...obs.scenes.map(({ id, name }) => ({ type: "scene" as const, id, label: name })),
    ...audio.samples.map(({ id, name }) => ({ type: "sample" as const, id, label: name })),
  ];

  function openAssignment(assignment: { target: Target; note?: number; id?: number }) {
    setChosenNote(assignment.note);
    setOverlay({ kind: "assign", target: assignment.target, id: assignment.id });
    setNotice("");
  }

  function assignTarget(target: Target) {
    const current = byNote.get(notesFor(target.type, target.id)[0]);
    openAssignment(current ?? { target });
  }

  function requestImport(replacement?: string) {
    replacing.current = replacement;
    if (fileInput.current) {
      fileInput.current.multiple = replacement === undefined;
      fileInput.current.click();
    }
  }

  async function persistMapping(assignment: Assignment, conflicts: number[]) {
    try {
      await saveMapping(assignment, conflicts);
      setNotice(`${noteName(assignment.note)} assignée à « ${assignment.target.label} ».`);
    } finally {
      await mappings.refresh();
    }
  }

  return (
    <ControlRoomLayout
      obsStatus={obsConnected ? "Connecté" : obs.status === "connecting" ? "Connexion…" : "Déconnecté"}
      midiStatus={midi.selected ? midi.selected.name || "Connecté" : midi.enabled ? midi.selectedId ? "Débranché" : "À configurer" : "Inactif"}
      obsOnline={obsConnected}
      midiOnline={Boolean(midi.selected)}
      onObs={openObs}
      onMidi={openMidi}
      deck={<>
        <ScenePanel connected={obsConnected} scenes={obs.scenes} activeScene={obs.activeScene}
          error={obs.error} notesFor={notesFor} onAssign={assignTarget}
          onScene={(scene) => { void obs.changeScene(scene); }} onConnect={openObs} />
        <SamplesPanel samples={audio.samples} transport={audio.transport} error={audio.error}
          notesFor={notesFor} onAssign={assignTarget} onPlay={(id) => { void audio.play(id); }}
          onStop={audio.stop} onImport={requestImport} onRemove={(id) => setOverlay({ kind: "remove-sample", id })} />
      </>}
      assignments={<AssignmentsPanel
        assignments={mappings.assignments} midiReady={Boolean(midi.selected)}
        loading={mappings.loading} error={mappings.error}
        isDuplicate={(assignment) => byNote.get(assignment.note)?.id !== assignment.id}
        isMissing={(target) => target.type === "scene"
          ? obsConnected && !obs.scenes.some(({ id }) => id === target.id)
          : !audio.samples.some(({ id, missing }) => id === target.id && !missing)}
        onRetry={() => { void mappings.refresh(); }} onEdit={openAssignment} onMidi={openMidi}
      />}
    >
      <input ref={fileInput} type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a" hidden onChange={(event) => {
        if (event.currentTarget.files?.length) audio.importFiles(event.currentTarget.files, replacing.current);
        event.currentTarget.value = "";
      }} />
      <audio ref={audio.elementRef} hidden onLoadedMetadata={audio.updateDuration} onTimeUpdate={audio.updateTransport}
        onPlaying={audio.updateTransport} onPause={audio.updateTransport} onEnded={audio.stop} onError={audio.failPlayback} />
      <div className={`cr-notice${notice ? " cr-notice-visible" : ""}`} role="status">{notice}</div>

      {overlay?.kind === "obs" && (
        <ControlRoomDialog title="Connexion OBS" onClose={closeOverlay}>
          <form className="cr-form" onSubmit={async (event) => {
            event.preventDefault();
            if (obsConnected) {
              await obs.disconnect();
              closeOverlay();
              return;
            }
            const url = credentials.url.trim();
            if (await obs.connect(url, credentials.password)) {
              try {
                saveCredentials(url, credentials.password);
              } catch {
                setNotice("Connecté à OBS. Les réglages n’ont pas pu être enregistrés dans le navigateur.");
              }
              closeOverlay();
            }
          }}>
            <label>
              Adresse WebSocket
              <input required value={credentials.url} placeholder="ws://localhost:4455" readOnly={obsConnected}
                onChange={(event) => setCredentials({ ...credentials, url: event.target.value })} />
            </label>
            {!obsConnected && <label>
              Mot de passe
              <input type="password" autoComplete="current-password" value={credentials.password}
                onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} />
            </label>}
            {obs.error && <p className="cr-conflict" role="alert">{obs.error}</p>}
            <div className="cr-dialog-actions">
              <button type="button" className="cr-button cr-cancel" onClick={closeOverlay}>Fermer</button>
              <button type="submit" className="cr-button cr-primary" disabled={obs.status === "connecting"}>
                {obsConnected ? "Déconnecter OBS" : obs.status === "connecting" ? "Connexion…" : "Connecter OBS"}
              </button>
            </div>
          </form>
        </ControlRoomDialog>
      )}
      {overlay?.kind === "midi" && (
        <ControlRoomDialog title="Appareil MIDI" onClose={closeOverlay}>
          <div className="cr-form">
            {midi.enabled ? (
              <label>
                Contrôleur
                <select value={midi.selected?.id ?? ""} onChange={(event) => midi.setSelectedId(event.target.value)}>
                  <option value="">{midi.inputs.length === 0 ? "Aucun appareil détecté" : "Choisir un appareil"}</option>
                  {midi.inputs.map((input) => <option key={input.id} value={input.id}>{input.name || input.id}</option>)}
                </select>
              </label>
            ) : <p className="cr-muted">Autorise l’accès MIDI pour utiliser un contrôleur branché à cet ordinateur.</p>}
            {midi.enabled && midi.inputs.length === 0 && <p className="cr-muted">Branche ton contrôleur. Il apparaîtra dans cette liste.</p>}
            {midi.error && <p className="cr-conflict" role="alert">{midi.error}</p>}
            <div className="cr-dialog-actions">
              <button type="button" className="cr-button cr-cancel" onClick={closeOverlay}>{midi.enabled ? "Terminer" : "Fermer"}</button>
              {!midi.enabled && <button type="button" className="cr-button cr-primary" disabled={midi.requesting}
                onClick={() => { void midi.enable(); }}>{midi.requesting ? "Autorisation…" : "Activer le MIDI"}</button>}
            </div>
          </div>
        </ControlRoomDialog>
      )}
      {overlay?.kind === "assign" && (
        <ControlRoomDialog title={overlay.id === undefined ? "Assigner une note" : "Modifier l’assignation"} onClose={closeOverlay}>
          <AssignmentEditor initial={overlay} note={chosenNote} onNote={setChosenNote}
            assignments={mappings.assignments} targets={targets} midiReady={Boolean(midi.selected)}
            onSave={persistMapping} onRemove={async (id) => {
              await deleteMapping(id);
              await mappings.refresh();
              setNotice("Assignation supprimée.");
            }} onClose={closeOverlay} />
        </ControlRoomDialog>
      )}
      {overlay?.kind === "remove-sample" && (
        <ControlRoomDialog title="Retirer le sample" onClose={closeOverlay}>
          <div className="cr-form">
            <p>Retirer « {overlay.id} » de la régie&nbsp;?</p>
            {notesFor("sample", overlay.id).length > 0 && <p className="cr-muted">Les assignations de ce sample seront conservées.</p>}
            <div className="cr-dialog-actions">
              <button type="button" className="cr-button cr-cancel" onClick={closeOverlay}>Annuler</button>
              <button type="button" className="cr-button" onClick={() => { audio.remove(overlay.id); closeOverlay(); }}>Retirer le sample</button>
            </div>
          </div>
        </ControlRoomDialog>
      )}
    </ControlRoomLayout>
  );
}
