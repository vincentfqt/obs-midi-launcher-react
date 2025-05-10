import React from "react";

interface SceneButtonProps {
  scene: string;
  onClick: () => void;
  assigned: boolean;
}

export const SceneButton: React.FC<SceneButtonProps> = ({
  scene,
  onClick,
  assigned,
}) => (
  <button
    onClick={onClick}
    className={`px-3 py-2 rounded font-semibold border transition-colors duration-150 ${
      assigned
        ? "bg-green-600 text-white border-green-700"
        : "bg-gray-700 text-white border-gray-800 hover:bg-green-700"
    }`}
  >
    {scene}
  </button>
);
