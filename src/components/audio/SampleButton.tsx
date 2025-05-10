import React from "react";

interface SampleButtonProps {
  file: File;
  onClick: () => void;
  assigned: boolean;
  missing?: boolean;
  children?: React.ReactNode;
}

export const SampleButton: React.FC<SampleButtonProps> = ({
  file,
  onClick,
  assigned,
  missing = false,
  children,
}) => (
  <button
    onClick={onClick}
    disabled={missing}
    className={`px-3 py-2 rounded font-semibold border transition-colors duration-150 flex items-center w-full min-w-0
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
  </button>
);
