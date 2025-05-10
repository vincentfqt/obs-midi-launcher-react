import React from "react";
import { SceneButton } from "./SceneButton";
import { PencilSquareIcon } from "@heroicons/react/24/solid";
import type { MidiMapping } from "../../libs/midiMappingDbClient";

interface ObsScenesPanelProps {
  scenes: string[];
  mappings: MidiMapping[];
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  setAssignMode: (mode: { type: "scene"; value: string } | null) => void;
  changeScene: (scene: string) => void;
}

export const ObsScenesPanel: React.FC<ObsScenesPanelProps> = ({
  scenes,
  mappings,
  editMode,
  setEditMode,
  setAssignMode,
  changeScene,
}) => (
  <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow relative">
    <h2 className="text-xl font-semibold mb-2 flex items-center justify-between">
      Scènes OBS
      <button
        className={`ml-2 p-1 rounded ${
          editMode
            ? "bg-yellow-500 text-black"
            : "bg-gray-800 text-gray-400 hover:bg-gray-700"
        }`}
        title={editMode ? "Quitter le mode mapping" : "Activer le mode mapping"}
        onClick={() => setEditMode(!editMode)}
      >
        <PencilSquareIcon className="w-5 h-5" />
      </button>
    </h2>
    <div className="flex flex-wrap gap-2">
      {scenes.map((scene) => (
        <SceneButton
          key={scene}
          scene={scene}
          assigned={mappings.some(
            (m) => m.actionType === "scene" && m.actionValue === scene
          )}
          onClick={() => {
            if (editMode) {
              setAssignMode({ type: "scene", value: scene });
            } else {
              changeScene(scene);
            }
          }}
        />
      ))}
    </div>
  </section>
);
