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
    className={`px-3 py-2 rounded font-semibold border transition-colors duration-150 ${
      assigned
        ? "bg-blue-600 text-white border-blue-700"
        : "bg-gray-700 text-white border-gray-800 hover:bg-blue-700"
    }`}
  >
    {file.name}
  </button>
);
