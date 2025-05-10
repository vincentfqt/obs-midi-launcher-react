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
    style={{ background: assigned ? "#4caf50" : undefined }}
  >
    {scene}
  </button>
);
