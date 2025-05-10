import React from "react";
import type { MidiMapping } from "../../libs/midiMappingDbClient";

interface MidiMappingsTableProps {
  mappings: MidiMapping[];
  loading: boolean;
  onEdit: (mapping: MidiMapping) => void;
  onRemove: (id: number) => void;
}

export const MidiMappingsTable: React.FC<MidiMappingsTableProps> = ({
  mappings,
  loading,
  onEdit,
  onRemove,
}) => (
  <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow">
    <h2 className="text-xl font-semibold mb-2">Mappings MIDI</h2>
    {loading ? (
      <div>Chargement...</div>
    ) : (
      <table className="w-full text-sm bg-gray-800 rounded">
        <thead>
          <tr className="text-gray-400">
            <th className="py-2">Note MIDI</th>
            <th>Type</th>
            <th>Action</th>
            <th>Éditer</th>
            <th>Supprimer</th>
          </tr>
        </thead>
        <tbody>
          {mappings.map((m) => (
            <tr key={m.id} className="border-t border-gray-700">
              <td className="py-1 text-center">{m.midiKey}</td>
              <td className="text-center">{m.actionType}</td>
              <td className="text-center">{m.actionValue}</td>
              <td className="text-center">
                <button
                  className="px-2 py-1 bg-yellow-500 hover:bg-yellow-600 rounded text-black font-semibold"
                  onClick={() => onEdit(m)}
                >
                  Éditer
                </button>
              </td>
              <td className="text-center">
                <button
                  className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white font-semibold"
                  onClick={() => m.id && onRemove(m.id)}
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </section>
);
