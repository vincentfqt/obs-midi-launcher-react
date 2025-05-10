import React from "react";

interface MidiAssignPromptProps {
  show: boolean;
}

export const MidiAssignPrompt: React.FC<MidiAssignPromptProps> = ({ show }) => {
  if (!show) return null;
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-blue-900 text-white px-6 py-3 rounded shadow-lg z-50 animate-bounce">
      Appuyez sur une touche de votre appareil MIDI pour l'assigner à l'action
      sélectionnée.
    </div>
  );
};
