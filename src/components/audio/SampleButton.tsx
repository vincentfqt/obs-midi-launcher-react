import React from "react";

interface SampleButtonProps {
  file: File;
  onClick: () => void;
  assigned: boolean;
  missing?: boolean;
  children?: React.ReactNode;
  onDelete?: () => void;
}

export const SampleButton: React.FC<SampleButtonProps> = ({
  file,
  onClick,
  assigned,
  missing = false,
  children,
  onDelete,
}) => (
  <button
    onClick={missing ? undefined : onClick}
    // Le bouton n'est plus disabled, mais on désactive l'action play si missing
    className={`px-3 py-2 rounded font-semibold border transition-colors duration-150 flex items-center w-full min-w-0 relative
      ${
        missing
          ? "bg-yellow-100 text-yellow-700 border-yellow-400 cursor-not-allowed opacity-70"
          : assigned
          ? "bg-blue-600 text-white border-blue-700"
          : "bg-gray-700 text-white border-gray-800 hover:bg-blue-700"
      }
    `}
    title={file.name}
  >
    {children}
    {onDelete && (
      <span
        className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs cursor-pointer hover:bg-red-700 z-10"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        title="Supprimer le sample"
      >
        ×
      </span>
    )}
  </button>
);
