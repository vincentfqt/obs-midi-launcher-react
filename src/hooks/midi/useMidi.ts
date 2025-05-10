import { useEffect, useRef, useState } from "react";
import { MidiController } from "../../libs/midi";
import type { MidiDevice } from "../../libs/midi";

export function useMidi(
  onMessage: (deviceId: string, data: Uint8Array) => void
) {
  const midi = useRef<MidiController | null>(null);
  const [inputs, setInputs] = useState<MidiDevice[]>([]);
  const [outputs, setOutputs] = useState<MidiDevice[]>([]);
  const [selectedInput, setSelectedInput] = useState<string | null>(null);
  const [midiError, setMidiError] = useState<string | null>(null);
  const [midiReady, setMidiReady] = useState(false);

  // UX : Demande explicite d'activation MIDI via un bouton
  const requestMidiAccess = async () => {
    try {
      await navigator.requestMIDIAccess();
      midi.current = new MidiController();
      await midi.current.init();
      setInputs(midi.current.getInputs());
      setOutputs(midi.current.getOutputs());
      setMidiReady(true);
      setMidiError(null);
    } catch (err) {
      setMidiError(
        "L'accès MIDI a été refusé ou n'est pas supporté par ce navigateur. Vérifiez les permissions ou activez l'API Web MIDI dans votre navigateur."
      );
      setMidiReady(false);
      console.error(err);
    }
  };

  useEffect(() => {
    // Ne rien faire au chargement, attendre l'action utilisateur
  }, []);

  useEffect(() => {
    if (selectedInput && midi.current) {
      midi.current.onMidiMessage(selectedInput, (event) => {
        onMessage(selectedInput, event.data);
      });
    }
  }, [selectedInput, onMessage]);

  return {
    inputs,
    outputs,
    selectedInput,
    setSelectedInput,
    midiError,
    midiReady,
    requestMidiAccess,
    midiRef: midi,
  };
}
