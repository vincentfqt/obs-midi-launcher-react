import React, { useCallback, useState, useEffect } from "react";
import { AudioSamplesPanel } from "../components/audio/AudioSamplesPanel";
import { EditMappingModal } from "../components/mapping/EditMappingModal";
import { MidiAssignPrompt } from "../components/midi/MidiAssignPrompt";
import { MidiDeviceSelector } from "../components/midi/MidiDeviceSelector";
import { MidiMappingsTable } from "../components/midi/MidiMappingsTable";
import { ObsConnectionPanel } from "../components/obs/ObsConnectionPanel";
import { ObsScenesPanel } from "../components/obs/ObsScenesPanel";
import { useAudioSamples } from "../hooks/audio/useAudioSamples";
import { useMidi } from "../hooks/midi/useMidi";
import { useMidiMappings } from "../hooks/midi/useMidiMappings";
import { useObs } from "../hooks/obs/useObs";
import { useObsCredentials } from "../hooks/obs/useObsCredentials";
import type { MidiMapping } from "../libs/midiMappingDbClient";

export const MainApp: React.FC = () => {
  const { mappings, saveMapping, removeMapping, loading } = useMidiMappings();
  const [assignMode, setAssignMode] = useState<null | {
    type: "scene" | "sample";
    value: string;
  }>(null);
  const [editMode, setEditMode] = useState(false);
  const [editMapping, setEditMapping] = useState<MidiMapping | null>(null);
  const [sampleEditMode, setSampleEditMode] = useState(false);
  const [obsError, setObsError] = useState<string | null>(null);
  const midiHook = useMidi((_deviceId, data) => {
    const note = data[1];
    if (assignMode) {
      // Correction : n'autoriser l'assignation sample que si sampleEditMode est actif
      if (assignMode.type === "sample" && !sampleEditMode) return;
      saveMapping({
        midiKey: String(note),
        actionType: assignMode.type,
        actionValue: assignMode.value,
      });
      setAssignMode(null);
    } else {
      const mapping = mappings.find((m) => m.midiKey === String(note));
      if (mapping) {
        if (mapping.actionType === "scene") {
          changeScene(mapping.actionValue);
        } else if (mapping.actionType === "sample") {
          const file = samples.find((f) => f.name === mapping.actionValue);
          if (file) playSample(file);
        }
      }
    }
  });
  const {
    inputs,
    selectedInput,
    setSelectedInput,
    midiError,
    midiReady,
    requestMidiAccess,
    midiRef,
  } = midiHook;
  const obsCred = useObsCredentials();
  const [obsLoading, setObsLoading] = useState(false);
  const { connect, connected, scenes, changeScene, disconnect } = useObs();

  // Nouvelle fonction de connexion OBS avec gestion d'erreur
  const handleObsConnect = async () => {
    setObsLoading(true);
    setObsError(null);
    obsCred.saveCredentials(obsCred.url, obsCred.password);
    try {
      await connect(obsCred.url, obsCred.password);
    } catch (e: any) {
      setObsError(
        "Connexion à OBS impossible : vérifiez l'adresse ou le mot de passe."
      );
    }
    setObsLoading(false);
  };

  const {
    samples,
    addSample,
    replaceSample,
    removeSample,
    playSample,
    pauseSample,
    stopSample,
    playing,
  } = useAudioSamples();

  // Gestion de l'upload de samples
  const handleSampleUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        Array.from(e.target.files).forEach(addSample);
      }
    },
    [addSample]
  );

  // Fermer la popup d'assignation si on quitte le mode édition
  useEffect(() => {
    if (!editMode && assignMode) {
      setAssignMode(null);
    }
  }, [editMode, assignMode]);

  // Désactive l'assignation MIDI lors de la déconnexion OBS
  useEffect(() => {
    if (!connected && midiReady && selectedInput && midiRef.current) {
      midiRef.current.onMidiMessage(selectedInput, undefined);
    }
  }, [connected, midiReady, selectedInput, midiRef]);

  // Désactive l'assignation sample si on quitte le mode édition
  useEffect(() => {
    if (!sampleEditMode && assignMode?.type === "sample") {
      setAssignMode(null);
    }
  }, [sampleEditMode, assignMode]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      <div className="w-full mx-auto px-2 md:px-6 lg:px-12 xl:px-0 max-w-7xl">
        <h1 className="text-3xl font-bold text-center my-8">
          OBS MIDI Launcher
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Colonne principale (scènes + samples) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <section className="w-full bg-gray-900 rounded-lg shadow p-6 flex flex-col gap-6 min-w-0">
              <ObsConnectionPanel
                connected={connected}
                url={obsCred.url}
                password={obsCred.password}
                setUrl={obsCred.setUrl}
                setPassword={obsCred.setPassword}
                onConnect={handleObsConnect}
                onDisconnect={disconnect}
                loading={obsLoading}
                error={obsError}
              />
              <ObsScenesPanel
                scenes={scenes}
                mappings={mappings}
                editMode={editMode}
                setEditMode={setEditMode}
                setAssignMode={setAssignMode}
                changeScene={changeScene}
              />
              <AudioSamplesPanel
                samples={samples}
                mappings={mappings}
                onSampleUpload={handleSampleUpload}
                onSampleReplace={replaceSample}
                onSampleDelete={removeSample}
                setAssignMode={setAssignMode}
                sampleEditMode={sampleEditMode}
                setSampleEditMode={setSampleEditMode}
                playSample={playSample}
                pauseSample={pauseSample}
                stopSample={stopSample}
                playing={playing}
              />
            </section>
          </div>
          {/* Colonne latérale (MIDI, mappings) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <section className="w-full bg-gray-900 rounded-lg shadow p-6 min-w-0">
              <h2 className="text-xl font-semibold mb-2">Appareil MIDI</h2>
              {!midiReady && (
                <button
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white font-semibold mb-2"
                  onClick={requestMidiAccess}
                >
                  Activer le MIDI
                </button>
              )}
              {midiError && (
                <div className="text-red-400 mb-2">{midiError}</div>
              )}
              {midiReady && (
                <MidiDeviceSelector
                  devices={inputs}
                  selected={selectedInput}
                  onSelect={setSelectedInput}
                />
              )}
            </section>
            <section className="w-full bg-gray-900 rounded-lg shadow p-6 min-w-0">
              <MidiMappingsTable
                mappings={mappings}
                loading={loading}
                onEdit={setEditMapping}
                onRemove={removeMapping}
              />
            </section>
          </div>
        </div>
        <EditMappingModal
          mapping={editMapping}
          onSave={(mapping) => {
            saveMapping(mapping);
            setEditMapping(null);
          }}
          onClose={() => setEditMapping(null)}
        />
        <MidiAssignPrompt
          show={
            (assignMode?.type === "scene" && editMode) ||
            (assignMode?.type === "sample" && sampleEditMode)
          }
        />
        <audio style={{ display: "none" }} />
      </div>
    </div>
  );
};
