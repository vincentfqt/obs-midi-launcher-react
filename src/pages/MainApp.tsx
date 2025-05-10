import React, { useCallback, useState } from "react";
import { MidiDeviceSelector } from "../components/midi/MidiDeviceSelector";
import { ObsScenesPanel } from "../components/obs/ObsScenesPanel";
import { ObsConnectionPanel } from "../components/obs/ObsConnectionPanel";
import { AudioSamplesPanel } from "../components/audio/AudioSamplesPanel";
import { MidiMappingsTable } from "../components/midi/MidiMappingsTable";
import { EditMappingModal } from "../components/mapping/EditMappingModal";
import { MidiAssignPrompt } from "../components/midi/MidiAssignPrompt";
import { useAudioSamples } from "../hooks/useAudioSamples";
import { useMidi } from "../hooks/useMidi";
import { useObs } from "../hooks/useObs";
import { useObsCredentials } from "../hooks/useObsCredentials";
import { useMidiMappings } from "../hooks/useMidiMappings";
import type { MidiMapping } from "../libs/midiMappingDbClient";

export const MainApp: React.FC = () => {
  const { mappings, saveMapping, removeMapping, loading } = useMidiMappings();
  const [assignMode, setAssignMode] = useState<null | {
    type: "scene" | "sample";
    value: string;
  }>(null);
  const [editMode, setEditMode] = useState(false);
  const [editMapping, setEditMapping] = useState<MidiMapping | null>(null);
  const midiHook = useMidi((_deviceId, data) => {
    const note = data[1];
    if (assignMode) {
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

  // Nouvelle fonction de connexion OBS avec mémorisation
  const handleObsConnect = async () => {
    setObsLoading(true);
    obsCred.saveCredentials(obsCred.url, obsCred.password);
    await connect(obsCred.url, obsCred.password);
    setObsLoading(false);
  };

  const { samples, addSample, playSample, audioRef } = useAudioSamples();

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
  React.useEffect(() => {
    if (!editMode && assignMode) {
      setAssignMode(null);
    }
  }, [editMode, assignMode]);

  // Désactive l'écoute MIDI lors de la déconnexion OBS
  React.useEffect(() => {
    if (!connected && midiReady && selectedInput && midiRef.current) {
      midiRef.current.onMidiMessage(selectedInput, undefined);
    }
  }, [connected, midiReady, selectedInput, midiRef]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      <h1 className="text-3xl font-bold text-center my-8">OBS MIDI Launcher</h1>
      <ObsConnectionPanel
        connected={connected}
        url={obsCred.url}
        password={obsCred.password}
        setUrl={obsCred.setUrl}
        setPassword={obsCred.setPassword}
        onConnect={handleObsConnect}
        onDisconnect={disconnect}
        loading={obsLoading}
      />
      <ObsScenesPanel
        scenes={scenes}
        mappings={mappings}
        editMode={editMode}
        setEditMode={setEditMode}
        setAssignMode={setAssignMode}
        changeScene={changeScene}
      />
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
      <AudioSamplesPanel
        samples={samples}
        mappings={mappings}
        onSampleUpload={handleSampleUpload}
        setAssignMode={setAssignMode}
      />
      <MidiMappingsTable
        mappings={mappings}
        loading={loading}
        onEdit={setEditMapping}
        onRemove={removeMapping}
      />
      <EditMappingModal
        mapping={editMapping}
        onSave={(mapping) => {
          saveMapping(mapping);
          setEditMapping(null);
        }}
        onClose={() => setEditMapping(null)}
      />
      <MidiAssignPrompt show={!!assignMode} />
      <audio ref={audioRef} style={{ display: "none" }} />
    </div>
  );
};
