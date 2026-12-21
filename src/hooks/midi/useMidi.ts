import { useEffect, useLayoutEffect, useRef, useState } from "react";

export function useMidi(onNote: (note: number) => void) {
  const onNoteRef = useRef(onNote);
  const [access, setAccess] = useState<MIDIAccess | null>(null);
  const [inputs, setInputs] = useState<MIDIInput[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");
  const selected = inputs.find((input) => input.id === selectedId);

  useLayoutEffect(() => { onNoteRef.current = onNote; }, [onNote]);

  useEffect(() => {
    if (!access) return;
    const refresh = () => setInputs(Array.from(access.inputs.values()).filter((input) => input.state === "connected"));
    refresh();
    access.addEventListener("statechange", refresh);
    return () => access.removeEventListener("statechange", refresh);
  }, [access]);

  useLayoutEffect(() => {
    if (!selected) return;
    const pressed = new Set<number>();
    const receive = (event: MIDIMessageEvent) => {
      const data = event.data;
      if (!data || data.length !== 3) return;
      const [status, note, velocity] = data;
      const command = status & 0xf0;
      if (note > 127) return;
      const key = (status & 0x0f) * 128 + note;
      if (command === 0x80 || (command === 0x90 && velocity === 0)) pressed.delete(key);
      else if (command === 0x90 && !pressed.has(key)) {
        pressed.add(key);
        onNoteRef.current(note);
      }
    };
    selected.addEventListener("midimessage", receive);
    return () => selected.removeEventListener("midimessage", receive);
  }, [selected]);

  async function enable() {
    if (requesting || access) return;
    if (!navigator.requestMIDIAccess) {
      setError("Ce navigateur ne prend pas en charge Web MIDI. Ouvre la régie dans un navigateur compatible.");
      return;
    }
    setRequesting(true);
    setError("");
    try {
      const midi = await navigator.requestMIDIAccess();
      const connected = Array.from(midi.inputs.values()).filter((input) => input.state === "connected");
      if (connected.length === 1) setSelectedId(connected[0].id);
      setAccess(midi);
    } catch {
      setError("Accès MIDI refusé. Vérifie les autorisations du navigateur, puis réessaie.");
    } finally {
      setRequesting(false);
    }
  }

  return { enabled: Boolean(access), inputs, selected, selectedId, setSelectedId, requesting, error, enable };
}
