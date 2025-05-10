import React, { useCallback, useState } from "react";
import { MidiDeviceSelector } from "../components/MidiDeviceSelector";
import { SampleButton } from "../components/SampleButton";
import { SceneButton } from "../components/SceneButton";
import { ObsConnectForm } from "../components/ObsConnectForm";
import { useAudioSamples } from "../hooks/useAudioSamples";
import { useMidi } from "../hooks/useMidi";
import { useMidiMappings } from "../hooks/useMidiMappings";
import { useObs } from "../hooks/useObs";
import { useObsCredentials } from "../hooks/useObsCredentials";
import type { MidiMapping } from "../libs/midiMappingDbClient";
import { PencilSquareIcon } from "@heroicons/react/24/solid";

export const MainApp: React.FC = () => {
  const { mappings, saveMapping, removeMapping, loading } = useMidiMappings();
  const [assignMode, setAssignMode] = useState<null | {
    type: "scene" | "sample";
    value: string;
  }>(null);
  const [editMode, setEditMode] = useState(false);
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

  // UI d'édition/suppression des mappings
  const [editMapping, setEditMapping] = useState<MidiMapping | null>(null);
  const [editValue, setEditValue] = useState<string>("");

  const handleEdit = (mapping: MidiMapping) => {
    setEditMapping(mapping);
    setEditValue(mapping.actionValue);
  };

  const handleEditSave = () => {
    if (editMapping) {
      saveMapping({ ...editMapping, actionValue: editValue });
      setEditMapping(null);
    }
  };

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
      <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold mb-2">Connexion OBS</h2>
          {!connected ? (
            <ObsConnectForm
              url={obsCred.url}
              password={obsCred.password}
              setUrl={obsCred.setUrl}
              setPassword={obsCred.setPassword}
              onConnect={handleObsConnect}
              loading={obsLoading}
            />
          ) : (
            <button
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white font-semibold"
              onClick={async () => {
                await disconnect();
              }}
            >
              Se déconnecter d'OBS
            </button>
          )}
        </div>
        <div className="flex flex-col items-center ml-4">
          <span
            className={`w-3 h-3 rounded-full mb-1 ${
              connected ? "bg-green-500 animate-pulse" : "bg-gray-500"
            }`}
          ></span>
          <span className="text-xs text-gray-400">
            {connected ? "Connecté" : "Déconnecté"}
          </span>
        </div>
      </section>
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
      <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow relative">
        <h2 className="text-xl font-semibold mb-2 flex items-center justify-between">
          Scènes OBS
          <button
            className={`ml-2 p-1 rounded ${
              editMode
                ? "bg-yellow-500 text-black"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
            title={
              editMode ? "Quitter le mode mapping" : "Activer le mode mapping"
            }
            onClick={() => setEditMode((v) => !v)}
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
      <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-2">Samples audio</h2>
        <input
          type="file"
          accept="audio/mp3"
          multiple
          onChange={handleSampleUpload}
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
              onClick={() =>
                setAssignMode({ type: "sample", value: file.name })
              }
            />
          ))}
        </div>
      </section>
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
                      onClick={() => handleEdit(m)}
                    >
                      Éditer
                    </button>
                  </td>
                  <td className="text-center">
                    <button
                      className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white font-semibold"
                      onClick={() => m.id && removeMapping(m.id)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {editMapping && (
          <div className="mt-4 p-4 bg-gray-800 rounded">
            <h3 className="font-semibold mb-2">Éditer le mapping</h3>
            <input
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              placeholder="Nouvelle valeur d'action"
              className="px-2 py-1 rounded bg-gray-900 text-white border border-gray-700 mb-2"
            />
            <div className="flex gap-2">
              <button
                className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-white font-semibold"
                onClick={handleEditSave}
              >
                Enregistrer
              </button>
              <button
                className="px-3 py-1 bg-gray-600 hover:bg-gray-700 rounded text-white font-semibold"
                onClick={() => setEditMapping(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </section>
      {assignMode && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-blue-900 text-white px-6 py-3 rounded shadow-lg z-50 animate-bounce">
          Appuyez sur une touche de votre appareil MIDI pour l'assigner à
          l'action sélectionnée.
        </div>
      )}
      <audio ref={audioRef} style={{ display: "none" }} />
    </div>
  );
};
