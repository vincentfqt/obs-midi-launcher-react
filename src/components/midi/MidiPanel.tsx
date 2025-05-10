import React from "react";
import { MidiDeviceSelector } from "./MidiDeviceSelector";

interface MidiPanelProps {
  midiReady: boolean;
  midiError: string | null;
  requestMidiAccess: () => void;
  inputs: WebMidi.MIDIInput[];
  selectedInput: string | null;
  setSelectedInput: (id: string) => void;
}

export const MidiPanel: React.FC<MidiPanelProps> = ({
  midiReady,
  midiError,
  requestMidiAccess,
  inputs,
  selectedInput,
  setSelectedInput,
}) => (
  <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow">
    <h2 className="text-xl font-semibold mb-2">Appareil MIDI</h2>
    {!midiReady && (
      <button
        className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white font-semibold mb-2"
        onClick={requestMidiAccess}
      >
        Activer le MIDI
      </button>
    )}
    {midiError && <div className="text-red-400 mb-2">{midiError}</div>}
    {midiReady && (
      <MidiDeviceSelector
        devices={inputs}
        selected={selectedInput}
        onSelect={setSelectedInput}
      />
    )}
  </section>
);
