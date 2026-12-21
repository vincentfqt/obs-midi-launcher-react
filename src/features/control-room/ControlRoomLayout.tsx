import type { ReactNode } from "react";
import { BoltIcon, ChevronDownIcon, ComputerDesktopIcon, Squares2X2Icon } from "@heroicons/react/24/outline";
import "./controlRoom.css";

export function ControlRoomLayout({ obsStatus, midiStatus, obsOnline, midiOnline, onObs, onMidi, controls, deck, assignments, footer, children }: {
  obsStatus: string;
  midiStatus: string;
  obsOnline: boolean;
  midiOnline: boolean;
  onObs: () => void;
  onMidi: () => void;
  controls?: ReactNode;
  deck: ReactNode;
  assignments: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="cr" lang="fr">
      <header className="cr-topbar">
        <div className="cr-shell cr-topbar-content">
          <div className="cr-brand">
            <span className="cr-brand-icon"><Squares2X2Icon aria-hidden="true" /></span>
            <span>OBS MIDI <strong>Launcher</strong></span>
          </div>
          <div className="cr-connection-controls" role="group" aria-label="Connexions">
            <button type="button" className="cr-connection" onClick={onObs}>
              <ComputerDesktopIcon aria-hidden="true" />
              <span className="cr-connection-type">OBS</span>
              <span className={obsOnline ? "cr-connection-state cr-online" : "cr-connection-state"}><span className="cr-dot" />{obsStatus}</span>
              <ChevronDownIcon className="cr-chevron" aria-hidden="true" />
            </button>
            <button type="button" className="cr-connection" onClick={onMidi}>
              <BoltIcon aria-hidden="true" />
              <span className="cr-connection-type">MIDI</span>
              <span className={midiOnline ? "cr-connection-state cr-online" : "cr-connection-state"}><span className="cr-dot" />{midiStatus}</span>
              <ChevronDownIcon className="cr-chevron" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <main className="cr-shell cr-main">
        <div className="cr-page-heading">
          <h1>Régie</h1>
          {controls}
        </div>
        <div className="cr-workspace">
          <div className="cr-deck">{deck}</div>
          {assignments}
        </div>
        {footer && <footer className="cr-footer">{footer}</footer>}
      </main>
      {children}
    </div>
  );
}
