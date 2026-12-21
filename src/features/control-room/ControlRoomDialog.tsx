import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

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
