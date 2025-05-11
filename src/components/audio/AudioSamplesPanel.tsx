import React from "react";
import { SampleButton } from "./SampleButton";
import {
  PencilSquareIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";
import type { MidiMapping } from "../../libs/midiMappingDbClient";
import type { AudioSample } from "../../hooks/audio/useAudioSamples";

interface AudioSamplesPanelProps {
  samples: AudioSample[];
  mappings: MidiMapping[];
  onSampleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSampleReplace?: (name: string, file: File) => void;
  onSampleDelete?: (name: string) => void;
  setAssignMode: (
    mode: { type: "scene" | "sample"; value: string } | null
  ) => void;
  sampleEditMode: boolean;
  setSampleEditMode: (v: boolean) => void;
  playSample: (sample: AudioSample) => void;
  pauseSample: () => void;
  stopSample: () => void;
  playing: string | null;
}

export const AudioSamplesPanel: React.FC<AudioSamplesPanelProps> = ({
  samples,
  mappings,
  onSampleUpload,
  onSampleReplace,
  onSampleDelete,
  setAssignMode,
  sampleEditMode,
  setSampleEditMode,
  playSample,
  pauseSample,
  stopSample,
  playing,
}) => {
  return (
    <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow relative">
      <h2 className="text-xl font-semibold mb-2 flex items-center justify-between">
        Samples audio
        <button
          className={`ml-2 p-1 rounded ${
            sampleEditMode
              ? "bg-yellow-500 text-black"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
          title={
            sampleEditMode
              ? "Quitter le mode mapping"
              : "Activer le mode mapping"
          }
          onClick={() => setSampleEditMode(!sampleEditMode)}
        >
          <PencilSquareIcon className="w-5 h-5" />
        </button>
      </h2>
      <input
        type="file"
        accept="audio/mp3"
        multiple
        onChange={onSampleUpload}
        className="mb-2"
      />
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {samples.map((sample) => (
          <div key={sample.name} className="">
            <div className="bg-gray-800 rounded-lg shadow flex flex-col items-stretch p-2 h-full">
              <SampleButton
                file={sample.file}
                assigned={mappings.some(
                  (m) =>
                    m.actionType === "sample" && m.actionValue === sample.name
                )}
                onClick={() => {
                  if (sample.missing) return;
                  if (sampleEditMode) {
                    setAssignMode({ type: "sample", value: sample.name });
                  } else {
                    playSample(sample);
                  }
                }}
                missing={sample.missing}
                onDelete={
                  onSampleDelete ? () => onSampleDelete(sample.name) : undefined
                }
              >
                <span className="truncate max-w-full block text-left w-full">
                  {sample.file.name}
                  {/* Affichage des icônes pause/stop à l'intérieur du bouton pour garantir la visibilité */}
                  {!sampleEditMode &&
                    playing === sample.name &&
                    !sample.missing && (
                      <span className="ml-2 flex gap-2">
                        <button
                          className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-white text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            pauseSample();
                          }}
                          title="Pause"
                          tabIndex={-1}
                        >
                          ⏸️
                        </button>
                        <button
                          className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-white text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            stopSample();
                          }}
                          title="Stop"
                          tabIndex={-1}
                        >
                          ⏹️
                        </button>
                      </span>
                    )}
                </span>
              </SampleButton>
              {/* Affichage de l'état fichier manquant sous le bouton */}
              {sample.missing && (
                <div className="mt-2 flex flex-col items-center gap-1 text-yellow-400 text-center">
                  <span className="flex items-center gap-1">
                    <ExclamationTriangleIcon className="w-4 h-4" />
                    <span className="text-xs">Fichier manquant</span>
                  </span>
                  {onSampleReplace && (
                    <label className="cursor-pointer underline text-xs text-blue-400">
                      Réimporter
                      <input
                        type="file"
                        accept="audio/mp3"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            onSampleReplace(sample.name, e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
