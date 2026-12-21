import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, SignalIcon } from "@heroicons/react/24/outline";
import { AssignmentForm, ControlRoomDialog } from "./ControlRoomDialog";
import { ControlRoomLayout } from "./ControlRoomLayout";
import { AssignmentsPanel, SamplesPanel, ScenePanel } from "./ControlRoomPanels";
import { demoAssignments, demoSamples, demoTransport, scenes } from "./demoData";
import { noteName } from "./controlRoomTypes";
import type { Assignment, Sample, Target, Transport } from "./controlRoomTypes";

type Preset = "ready" | "empty";
type Overlay = { kind: "obs" | "midi" } | { kind: "assign"; target: Target; previousNote?: number };

const defaultAddress = "ws://localhost:4455";
const devices = ["Launchpad Mini MK3", "MPK Mini"];

export default function ControlRoomPreview() {
  const [preset, setPreset] = useState<Preset>("ready");
  const [obsConnected, setObsConnected] = useState(true);
  const [obsAddress, setObsAddress] = useState(defaultAddress);
  const [midiDevice, setMidiDevice] = useState(devices[0]);
  const [activeScene, setActiveScene] = useState("studio");
  const [samples, setSamples] = useState(demoSamples);
  const [transport, setTransport] = useState<Transport | null>(demoTransport);
  const [assignments, setAssignments] = useState(demoAssignments);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [notice, setNotice] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const replacementRef = useRef<string | undefined>(undefined);

  const playingDuration = transport?.status === "playing"
    ? samples.find(({ id }) => id === transport.sampleId)?.duration
    : null;

  useEffect(() => {
    if (!playingDuration) return;
    const timer = window.setInterval(() => {
      setTransport((current) => {
        if (current?.status !== "playing") return current;
        const elapsed = current.elapsed + 1;
        return elapsed >= playingDuration ? null : { ...current, elapsed };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playingDuration, transport?.sampleId]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function changePreset(next: Preset) {
    if (next === preset) return;
    const ready = next === "ready";
    setPreset(next);
    setObsConnected(ready);
    setObsAddress(defaultAddress);
    setMidiDevice(ready ? devices[0] : "");
    setActiveScene("studio");
    setSamples(ready ? demoSamples : []);
    setTransport(ready ? demoTransport : null);
    setAssignments(ready ? demoAssignments : []);
    setNotice("");
  }

  function toggleSample(id: string) {
    setTransport((current) => current?.sampleId === id
      ? { ...current, status: current.status === "playing" ? "paused" : "playing" }
      : { sampleId: id, elapsed: 0, status: "playing" });
  }

  function requestImport(replacementId?: string) {
    replacementRef.current = replacementId;
    const input = inputRef.current;
    if (!input) return;
    input.multiple = replacementId === undefined;
    input.click();
  }

  function importSamples(files: FileList | null) {
    if (!files?.length) return;
    const replacementId = replacementRef.current;
    if (replacementId) {
      setSamples((list) => list.map((sample) => sample.id === replacementId ? { ...sample, duration: 12, missing: false } : sample));
      setNotice("Sample réimporté dans l’aperçu.");
      return;
    }
    const imported: Sample[] = Array.from(files, (file) => ({
      id: crypto.randomUUID(), name: file.name, duration: 12,
    }));
    setSamples((list) => [...list, ...imported]);
    setNotice(imported.length === 1 ? "Sample ajouté à l’aperçu." : `${imported.length} samples ajoutés à l’aperçu.`);
  }

  const notesFor = (type: Target["type"], id: string) => assignments
    .filter(({ target }) => target.type === type && target.id === id)
    .map(({ note }) => note);

  function editAssignment({ note, target }: Assignment) {
    setOverlay({ kind: "assign", target, previousNote: note });
  }

  function assignTarget(target: Target) {
    if (!midiDevice) {
      setOverlay({ kind: "midi" });
      return;
    }
    setOverlay({ kind: "assign", target, previousNote: notesFor(target.type, target.id)[0] });
  }

  const closeOverlay = () => setOverlay(null);
  const openObs = () => setOverlay({ kind: "obs" });
  const openMidi = () => setOverlay({ kind: "midi" });

  return (
    <ControlRoomLayout
      obsStatus={obsConnected ? "Connecté" : "Déconnecté"}
      midiStatus={midiDevice || "Inactif"}
      obsOnline={obsConnected}
      midiOnline={Boolean(midiDevice)}
      onObs={openObs}
      onMidi={openMidi}
      controls={
          <div className="cr-demo-controls">
            <span className="cr-demo-label">Mode démo</span>
            <div className="cr-segments" role="group" aria-label="État de démonstration">
              <button type="button" aria-pressed={preset === "ready"} onClick={() => changePreset("ready")}>En régie</button>
              <button type="button" aria-pressed={preset === "empty"} onClick={() => changePreset("empty")}>Premier lancement</button>
            </div>
          </div>
      }
      deck={<>
            <ScenePanel connected={obsConnected} scenes={scenes} activeScene={activeScene} notesFor={notesFor} onAssign={assignTarget} onScene={setActiveScene} onConnect={openObs} />
            <SamplesPanel samples={samples} transport={transport} notesFor={notesFor} onAssign={assignTarget} onPlay={toggleSample} onStop={() => setTransport(null)} onImport={requestImport} />
      </>}
      assignments={<AssignmentsPanel key={preset} assignments={assignments} midiReady={Boolean(midiDevice)} onEdit={editAssignment} onMidi={openMidi} />}
      footer={<>
          <span><SignalIcon aria-hidden="true" /> Connexions et lecture simulées</span>
          <a href={window.location.pathname}><ArrowLeftIcon aria-hidden="true" /> Régie</a>
      </>}
    >

      <input ref={inputRef} type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a" hidden onChange={(event) => {
        importSamples(event.currentTarget.files);
        event.currentTarget.value = "";
      }} />
      <div className={`cr-notice${notice ? " cr-notice-visible" : ""}`} role="status">{notice}</div>

      {overlay?.kind === "obs" && (
        <ControlRoomDialog title="Connexion OBS" onClose={closeOverlay}>
          <form className="cr-form" onSubmit={(event) => { event.preventDefault(); setObsConnected(!obsConnected); closeOverlay(); }}>
            <label>
              Adresse WebSocket
              <input required value={obsAddress} onChange={(event) => setObsAddress(event.target.value)} placeholder={defaultAddress} readOnly={obsConnected} />
            </label>
            <div className="cr-dialog-actions">
              <button className="cr-button cr-cancel" type="button" onClick={closeOverlay}>Annuler</button>
              <button className="cr-button cr-primary" type="submit">{obsConnected ? "Simuler la déconnexion" : "Simuler la connexion"}</button>
            </div>
          </form>
        </ControlRoomDialog>
      )}
      {overlay?.kind === "midi" && (
        <ControlRoomDialog title="Appareil MIDI" onClose={closeOverlay}>
          <form className="cr-form" onSubmit={(event) => {
            event.preventDefault();
            setMidiDevice(String(new FormData(event.currentTarget).get("device") || ""));
            closeOverlay();
          }}>
            <label>
              Contrôleur simulé
              <select name="device" defaultValue={midiDevice || devices[0]}>
                <option value="">Désactiver le MIDI</option>
                {devices.map((device) => <option key={device} value={device}>{device}</option>)}
              </select>
            </label>
            <div className="cr-dialog-actions">
              <button className="cr-button cr-cancel" type="button" onClick={closeOverlay}>Annuler</button>
              <button className="cr-button cr-primary" type="submit">{midiDevice ? "Enregistrer" : "Activer le MIDI"}</button>
            </div>
          </form>
        </ControlRoomDialog>
      )}
      {overlay?.kind === "assign" && (
        <ControlRoomDialog title={overlay.previousNote === undefined ? "Assigner une note" : "Modifier l’assignation"} onClose={closeOverlay}>
          <AssignmentForm target={overlay.target} previousNote={overlay.previousNote} assignments={assignments} onClose={closeOverlay} onSave={(note) => {
            setAssignments((current) => [...current.filter((item) => item.note !== note && item.note !== overlay.previousNote), { note, target: overlay.target }].sort((a, b) => a.note - b.note));
            setNotice(`${noteName(note)} assignée à « ${overlay.target.label} ».`);
            closeOverlay();
          }} onRemove={() => {
            setAssignments((current) => current.filter(({ note }) => note !== overlay.previousNote));
            setNotice("Assignation supprimée.");
            closeOverlay();
          }} />
        </ControlRoomDialog>
      )}
    </ControlRoomLayout>
  );
}
