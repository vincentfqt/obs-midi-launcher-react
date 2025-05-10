import React from "react";
import { SampleButton } from "./SampleButton";
import type { MidiMapping } from "../../libs/midiMappingDbClient";

interface AudioSamplesPanelProps {
  samples: File[];
  mappings: MidiMapping[];
  onSampleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setAssignMode: (mode: { type: "sample"; value: string }) => void;
}

export const AudioSamplesPanel: React.FC<AudioSamplesPanelProps> = ({
  samples,
  mappings,
  onSampleUpload,
  setAssignMode,
}) => (
  <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow">
    <h2 className="text-xl font-semibold mb-2">Samples audio</h2>
    <input
      type="file"
      accept="audio/mp3"
      multiple
      onChange={onSampleUpload}
      className="mb-2"
    />
    <div className="flex flex-wrap gap-2">
      {samples.map((file) => (
        <SampleButton
          key={file.name}
          file={file}
          assigned={mappings.some(
            (m) => m.actionType === "sample" && m.actionValue === file.name
          )}
          onClick={() => setAssignMode({ type: "sample", value: file.name })}
        />
      ))}
    </div>
  </section>
);
