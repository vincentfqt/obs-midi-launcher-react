import React from "react";

// Pas besoin d'importer MidiMapping ici, le typage reste simple

interface SampleButtonProps {
  file: File;
  onClick: () => void;
  assigned: boolean;
}

export const SampleButton: React.FC<SampleButtonProps> = ({
  file,
  onClick,
  assigned,
}) => (
  <button
    onClick={onClick}
    style={{ background: assigned ? "#2196f3" : undefined }}
  >
    {file.name}
  </button>
);
