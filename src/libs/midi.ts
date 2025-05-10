// Bibliothèque pour gérer les interactions avec le Web MIDI API
// src/libs/midi.ts

export type MidiDevice = {
  id: string;
  name: string;
  manufacturer: string;
  type: "input" | "output";
};

export class MidiController {
  private midiAccess: WebMidi.MIDIAccess | null = null;

  async init(): Promise<void> {
    if (!navigator.requestMIDIAccess) {
      throw new Error("Web MIDI API non supportée par ce navigateur.");
    }
    this.midiAccess = await navigator.requestMIDIAccess();
  }

  getInputs(): MidiDevice[] {
    if (!this.midiAccess) return [];
    return Array.from(this.midiAccess.inputs.values()).map((input) => ({
      id: input.id,
      name: input.name || "",
      manufacturer: input.manufacturer || "",
      type: "input",
    }));
  }

  getOutputs(): MidiDevice[] {
    if (!this.midiAccess) return [];
    return Array.from(this.midiAccess.outputs.values()).map((output) => ({
      id: output.id,
      name: output.name || "",
      manufacturer: output.manufacturer || "",
      type: "output",
    }));
  }

  onMidiMessage(
    deviceId: string,
    callback?: (event: MIDIMessageEvent) => void
  ): void {
    if (!this.midiAccess) return;
    const input = Array.from(this.midiAccess.inputs.values()).find(
      (i) => i.id === deviceId
    );
    if (input) {
      input.onmidimessage = callback || null;
    }
  }

  sendMidiMessage(deviceId: string, data: number[]): void {
    if (!this.midiAccess) return;
    const output = Array.from(this.midiAccess.outputs.values()).find(
      (o) => o.id === deviceId
    );
    if (output) {
      output.send(data);
    }
  }
}
