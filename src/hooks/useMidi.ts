import { useEffect, useRef } from "react";
import { MidiController, MidiDevice } from "../libs/midi";

export function useMidi(
  onMessage: (deviceId: string, data: Uint8Array) => void
) {
  const midi = useRef<MidiController>();
  const [inputs, setInputs] = React.useState<MidiDevice[]>([]);
  const [outputs, setOutputs] = React.useState<MidiDevice[]>([]);
  const [selectedInput, setSelectedInput] = React.useState<string | null>(null);

  useEffect(() => {
    midi.current = new MidiController();
    midi.current.init().then(() => {
      setInputs(midi.current!.getInputs());
      setOutputs(midi.current!.getOutputs());
    });
  }, []);

  useEffect(() => {
    if (selectedInput && midi.current) {
      midi.current.onMidiMessage(selectedInput, (event) => {
        onMessage(selectedInput, event.data);
      });
    }
  }, [selectedInput, onMessage]);

  return { inputs, outputs, selectedInput, setSelectedInput };
}
