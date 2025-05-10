import React, { useState } from "react";
import type { MidiMapping } from "../../libs/midiMappingDbClient";

interface EditMappingModalProps {
  mapping: MidiMapping | null;
  onSave: (mapping: MidiMapping) => void;
  onClose: () => void;
}

export const EditMappingModal: React.FC<EditMappingModalProps> = ({
  mapping,
  onSave,
  onClose,
}) => {
  const [editValue, setEditValue] = useState<string>(
    mapping?.actionValue || ""
  );

  if (!mapping) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-60">
      <div className="bg-gray-800 p-6 rounded shadow-lg w-full max-w-sm">
        <h3 className="font-semibold mb-2">Éditer le mapping</h3>
        <input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          placeholder="Nouvelle valeur d'action"
          className="px-2 py-1 rounded bg-gray-900 text-white border border-gray-700 mb-2 w-full"
        />
        <div className="flex gap-2 justify-end">
          <button
            className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-white font-semibold"
            onClick={() => onSave({ ...mapping, actionValue: editValue })}
          >
            Enregistrer
          </button>
          <button
            className="px-3 py-1 bg-gray-600 hover:bg-gray-700 rounded text-white font-semibold"
            onClick={onClose}
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};
