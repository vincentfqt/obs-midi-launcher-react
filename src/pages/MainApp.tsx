import React, { useCallback, useState } from "react";
import { useMidi } from "../hooks/useMidi";
import { useObs } from "../hooks/useObs";
import { useAudioSamples } from "../hooks/useAudioSamples";
import { useMidiMappings } from "../hooks/useMidiMappings";
import { MidiDeviceSelector } from "../components/MidiDeviceSelector";
import { SceneButton } from "../components/SceneButton";
import { SampleButton } from "../components/SampleButton";

// Utilisation d'un typage inline pour éviter l'utilisation de 'any'
type MidiMappingType = {
  id?: number;
  midiKey: string;
  actionType: "scene" | "sample";
  actionValue: string;
};

export const MainApp: React.FC = () => {
  const { mappings, saveMapping, removeMapping, loading } = useMidiMappings();
  const [assignMode, setAssignMode] = useState<null | {
    type: "scene" | "sample";
    value: string;
  }>(null);
  const { inputs, selectedInput, setSelectedInput } = useMidi(
    (_deviceId, data) => {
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
    }
  );
  const { connect, connected, scenes, changeScene } = useObs();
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
  const [editMapping, setEditMapping] = useState<MidiMappingType | null>(null);
  const [editValue, setEditValue] = useState<string>("");

  const handleEdit = (mapping: MidiMappingType) => {
    setEditMapping(mapping);
    setEditValue(mapping.actionValue);
  };

  const handleEditSave = () => {
    if (editMapping) {
      saveMapping({ ...editMapping, actionValue: editValue });
      setEditMapping(null);
    }
  };

  return (
    <div>
      <h1>OBS MIDI Launcher</h1>
      <section>
        <h2>Connexion OBS</h2>
        {!connected && (
          <button onClick={() => connect("ws://localhost:4455")}>
            Se connecter à OBS
          </button>
        )}
      </section>
      <section>
        <h2>Appareil MIDI</h2>
        <MidiDeviceSelector
          devices={inputs}
          selected={selectedInput}
          onSelect={setSelectedInput}
        />
      </section>
      <section>
        <h2>Scènes OBS</h2>
        <div style={{ display: "flex", gap: 8 }}>
          {scenes.map((scene) => (
            <SceneButton
              key={scene}
              scene={scene}
              assigned={mappings.some(
                (m) => m.actionType === "scene" && m.actionValue === scene
              )}
              onClick={() => setAssignMode({ type: "scene", value: scene })}
            />
          ))}
        </div>
      </section>
      <section>
        <h2>Samples audio</h2>
        <input
          type="file"
          accept="audio/mp3"
          multiple
          onChange={handleSampleUpload}
        />
        <div style={{ display: "flex", gap: 8 }}>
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
      <section>
        <h2>Mappings MIDI</h2>
        {loading ? (
          <div>Chargement...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Note MIDI</th>
                <th>Type</th>
                <th>Action</th>
                <th>Éditer</th>
                <th>Supprimer</th>
              </tr>
            </thead>
            <tbody>
              {mappings.map((m) => (
                <tr key={m.id}>
                  <td>{m.midiKey}</td>
                  <td>{m.actionType}</td>
                  <td>{m.actionValue}</td>
                  <td>
                    <button onClick={() => handleEdit(m)}>Éditer</button>
                  </td>
                  <td>
                    <button onClick={() => m.id && removeMapping(m.id)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {editMapping && (
          <div style={{ marginTop: 16 }}>
            <h3>Éditer le mapping</h3>
            <input
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              placeholder="Nouvelle valeur d'action"
            />
            <button onClick={handleEditSave}>Enregistrer</button>
            <button onClick={() => setEditMapping(null)}>Annuler</button>
          </div>
        )}
      </section>
      {assignMode && (
        <div>
          Appuyez sur une touche de votre appareil MIDI pour l'assigner à
          l'action sélectionnée.
        </div>
      )}
      <audio ref={audioRef} style={{ display: "none" }} />
    </div>
  );
};
