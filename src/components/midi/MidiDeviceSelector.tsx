import React from "react";
import type { MidiDevice } from "../../libs/midi";

interface MidiDeviceSelectorProps {
  devices: MidiDevice[];
  selected: string | null;
  onSelect: (id: string) => void;
}

export const MidiDeviceSelector: React.FC<MidiDeviceSelectorProps> = ({
  devices,
  selected,
  onSelect,
}) => (
  <select
    value={selected || ""}
    onChange={(e) => onSelect(e.target.value)}
    className="w-full px-2 py-2 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
  >
    <option value="">Sélectionner un appareil MIDI</option>
    {devices.map((device) => (
      <option key={device.id} value={device.id}>
        {device.name} ({device.manufacturer})
      </option>
    ))}
  </select>
);
