import React from "react";
import { MidiDevice } from "../libs/midi";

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
  <select value={selected || ""} onChange={(e) => onSelect(e.target.value)}>
    <option value="">Sélectionner un appareil MIDI</option>
    {devices.map((device) => (
      <option key={device.id} value={device.id}>
        {device.name} ({device.manufacturer})
      </option>
    ))}
  </select>
);
