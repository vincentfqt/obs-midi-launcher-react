export type Target = { type: "scene" | "sample"; id: string; label: string };
export type Assignment = { id?: number; note: number; target: Target };
export type Scene = {
  id: string;
  name: string;
  icon?: "clock" | "camera" | "screen" | "scenes" | "pause" | "stop";
};
export type Sample = { id: string; name: string; duration: number | null; missing?: boolean };
export type Transport = { sampleId: string; elapsed: number; status: "playing" | "paused" };

const pitches = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

export function noteName(note: number) {
  return `${pitches[note % 12]}${Math.floor(note / 12) - 1}`;
}

export function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export function assignmentIndex(assignments: Assignment[]) {
  const byNote = new Map<number, Assignment>();
  const byTarget = { scene: new Map<string, number[]>(), sample: new Map<string, number[]>() };
  for (const assignment of assignments) {
    if (byNote.has(assignment.note)) continue;
    byNote.set(assignment.note, assignment);
    const targets = byTarget[assignment.target.type];
    const notes = targets.get(assignment.target.id);
    if (notes) notes.push(assignment.note);
    else targets.set(assignment.target.id, [assignment.note]);
  }
  return { byNote, byTarget };
}
