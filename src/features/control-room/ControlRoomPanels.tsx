import { useState } from "react";
import {
  ArrowUpTrayIcon, BoltIcon, ClockIcon, ComputerDesktopIcon, LinkIcon,
  MusicalNoteIcon, PauseIcon, PencilSquareIcon, PlayIcon, RectangleStackIcon,
  StopIcon, TrashIcon, VideoCameraIcon, ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { clock, noteName } from "./controlRoomTypes";
import type { Assignment, Sample, Scene, Target, Transport } from "./controlRoomTypes";

const sceneIcons = {
  clock: ClockIcon,
  camera: VideoCameraIcon,
  screen: ComputerDesktopIcon,
  scenes: RectangleStackIcon,
  pause: PauseIcon,
  stop: StopIcon,
};

export function NoteBadge({ note }: { note: number }) {
  return <span className="cr-note" title={`Note MIDI ${note}`}><span>{noteName(note)}</span><span>{note}</span></span>;
}

function TargetAssignment({ notes, label, onClick }: { notes: number[]; label: string; onClick: () => void }) {
  return (
    <button className="cr-target-assignment" type="button" aria-label={`${notes.length ? "Modifier l’assignation de" : "Assigner"} ${label}`} onClick={onClick}>
      {notes.length > 0 ? <><NoteBadge note={notes[0]} />{notes.length > 1 && <span className="cr-muted">+{notes.length - 1}</span>}</> : <LinkIcon aria-hidden="true" />}
    </button>
  );
}

type TargetControls = {
  notesFor: (type: Target["type"], id: string) => number[];
  onAssign: (target: Target) => void;
};

export function ScenePanel({ connected, scenes, activeScene, error, notesFor, onAssign, onScene, onConnect }: TargetControls & {
  connected: boolean;
  scenes: readonly Scene[];
  activeScene: string;
  error?: string;
  onScene: (id: string) => void;
  onConnect: () => void;
}) {
  return (
    <section className="cr-panel cr-scenes" aria-labelledby="cr-scenes-title">
      <header className="cr-panel-header">
        <h2 id="cr-scenes-title"><RectangleStackIcon aria-hidden="true" /> Scènes OBS</h2>
        {connected && <span className="cr-panel-meta">Programme</span>}
      </header>
      <span className="cr-sr-only" role="status">{connected && activeScene ? `À l’antenne : ${activeScene}` : ""}</span>
      {error && <p className="cr-panel-error" role="alert">{error}</p>}
      {connected && scenes.length > 0 ? (
        <div className="cr-scene-grid">
          {scenes.map(({ id, name, icon }) => {
            const Icon = sceneIcons[icon ?? "scenes"];
            const active = id === activeScene;
            return (
              <article className={`cr-scene${active ? " cr-scene-active" : ""}`} key={id}>
                <button className="cr-scene-trigger" type="button" aria-pressed={active} onClick={() => onScene(id)}>
                  <span className="cr-scene-icon"><Icon aria-hidden="true" /></span>
                  <span className="cr-scene-title">{name}</span>
                </button>
                <TargetAssignment notes={notesFor("scene", id)} label={name} onClick={() => onAssign({ type: "scene", id, label: name })} />
                {active && <span className="cr-live-label"><span className="cr-dot" /> À l’antenne</span>}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="cr-empty cr-empty-scenes">
          <RectangleStackIcon aria-hidden="true" />
          <strong>{connected ? "Aucune scène disponible" : "OBS est déconnecté"}</strong>
          <p>{connected ? "Ajoute une scène dans ta collection OBS." : "Connecte OBS pour afficher et lancer tes scènes."}</p>
          {!connected && <button type="button" className="cr-button cr-primary" onClick={onConnect}>Connecter OBS</button>}
        </div>
      )}
    </section>
  );
}

export function SamplesPanel({ samples, transport, error, notesFor, onAssign, onPlay, onStop, onImport, onRemove }: TargetControls & {
  samples: Sample[];
  transport: Transport | null;
  error?: string;
  onPlay: (id: string) => void;
  onStop: () => void;
  onImport: (replacementId?: string) => void;
  onRemove?: (id: string) => void;
}) {
  return (
    <section className="cr-panel" aria-labelledby="cr-samples-title">
      <header className="cr-panel-header">
        <h2 id="cr-samples-title"><MusicalNoteIcon aria-hidden="true" /> Samples audio</h2>
        {samples.length > 0 && <button type="button" className="cr-button cr-import" onClick={() => onImport()}><ArrowUpTrayIcon aria-hidden="true" /> Importer</button>}
      </header>
      {error && <p className="cr-panel-error" role="alert">{error}</p>}
      {samples.length === 0 ? (
        <div className="cr-empty cr-empty-samples">
          <MusicalNoteIcon aria-hidden="true" />
          <strong>Aucun sample importé</strong>
          <p>Ajoute un fichier audio pour le lancer depuis la régie.</p>
          <button type="button" className="cr-button" onClick={() => onImport()}><ArrowUpTrayIcon aria-hidden="true" /> Importer un sample</button>
        </div>
      ) : (
        <ul className="cr-sample-list">
          {samples.map(({ id, name, duration, missing }) => {
            const current = transport?.sampleId === id ? transport : null;
            const playing = current?.status === "playing";
            const PlaybackIcon = playing ? PauseIcon : PlayIcon;
            return (
              <li className={`cr-sample${current ? " cr-sample-current" : ""}`} key={id}>
                {missing ? <span className="cr-sample-missing-icon"><ExclamationTriangleIcon aria-hidden="true" /></span> : (
                  <button type="button" className="cr-play" aria-label={`${playing ? "Mettre en pause" : current ? "Reprendre" : "Lire"} ${name}`} onClick={() => onPlay(id)}><PlaybackIcon aria-hidden="true" /></button>
                )}
                <div className="cr-sample-info">
                  <strong>{name}</strong>
                  {missing && <span className="cr-missing">Fichier manquant</span>}
                  {current && (
                    <div className="cr-progress-group">
                      <span>{playing ? "En lecture" : "En pause"}</span>
                      {duration !== null && <progress aria-label={`Progression de ${name}`} value={current.elapsed} max={duration} />}
                    </div>
                  )}
                </div>
                <div className="cr-sample-actions">
                  {missing ? (
                    <button className="cr-text-button" type="button" onClick={() => onImport(id)}>Réimporter</button>
                  ) : (
                    <>
                      <span className="cr-time">{current && clock(current.elapsed)}{current && duration !== null && " / "}{duration !== null && clock(duration)}</span>
                      {current && <button type="button" className="cr-icon-button cr-stop" aria-label={`Arrêter ${name}`} onClick={onStop}><StopIcon aria-hidden="true" /></button>}
                      <TargetAssignment notes={notesFor("sample", id)} label={name} onClick={() => onAssign({ type: "sample", id, label: name })} />
                    </>
                  )}
                  {onRemove && <button className="cr-icon-button cr-sample-remove" type="button" aria-label={`Retirer ${name}`} onClick={() => onRemove(id)}><TrashIcon aria-hidden="true" /></button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const filters = [
  { value: "all", label: "Tout" },
  { value: "scene", label: "Scènes" },
  { value: "sample", label: "Samples" },
] as const;

export function AssignmentsPanel({ assignments, midiReady, loading, error, isDuplicate, isMissing, onRetry, onEdit, onMidi }: {
  assignments: Assignment[];
  midiReady: boolean;
  loading?: boolean;
  error?: string;
  isDuplicate?: (assignment: Assignment) => boolean;
  isMissing?: (target: Target) => boolean;
  onRetry?: () => void;
  onEdit: (assignment: Assignment) => void;
  onMidi: () => void;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("all");
  const visible = filter === "all" ? assignments : assignments.filter(({ target }) => target.type === filter);

  return (
    <aside className="cr-panel cr-assignments" aria-labelledby="cr-assignments-title">
      <header className="cr-panel-header">
        <h2 id="cr-assignments-title"><BoltIcon aria-hidden="true" /> Assignations MIDI</h2>
        {assignments.length > 0 && <span className="cr-count" aria-label={`${assignments.length} assignations`}>{assignments.length}</span>}
      </header>
      {error && <div className="cr-panel-error" role="alert">{error} {onRetry && <button className="cr-text-button" onClick={onRetry}>Réessayer</button>}</div>}
      {loading ? <p className="cr-filter-empty" role="status">Chargement des assignations…</p> : assignments.length > 0 ? (
        <>
          <div className="cr-filters" role="group" aria-label="Filtrer les assignations">
            {filters.map(({ value, label }) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
          </div>
          {visible.length > 0 ? (
            <ul className="cr-assignment-list">
              {visible.map((assignment) => (
                <li key={assignment.id ?? assignment.note}>
                  <NoteBadge note={assignment.note} />
                  <div className="cr-assignment-target">
                    <strong>{assignment.target.label}</strong>
                    <span>{assignment.target.type === "scene" ? "Scène OBS" : "Sample audio"}{isDuplicate?.(assignment) ? " · Doublon inactif" : isMissing?.(assignment.target) ? " · Cible indisponible" : ""}</span>
                  </div>
                  <button className="cr-icon-button" type="button" aria-label={`Modifier ${noteName(assignment.note)} pour ${assignment.target.label}`} onClick={() => onEdit(assignment)}><PencilSquareIcon aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          ) : <p className="cr-filter-empty">Aucune assignation dans ce filtre.</p>}
        </>
      ) : !error && (
        <div className="cr-empty cr-empty-assignments">
          <BoltIcon aria-hidden="true" />
          <strong>Aucune assignation MIDI</strong>
          <p>{midiReady ? "Utilise l’icône de lien sur une scène ou un sample pour l’assigner." : "Active le MIDI pour assigner une note à une scène ou à un sample."}</p>
          {!midiReady && <button type="button" className="cr-button" onClick={onMidi}>Configurer le MIDI</button>}
        </div>
      )}
    </aside>
  );
}
