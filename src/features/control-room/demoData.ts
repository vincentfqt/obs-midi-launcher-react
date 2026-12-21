import type { Assignment, Sample, Transport } from "./controlRoomTypes";

export const scenes = [
  { id: "waiting", name: "Écran d’attente", icon: "clock" },
  { id: "studio", name: "Plateau", icon: "camera" },
  { id: "screen", name: "Partage d’écran", icon: "screen" },
  { id: "wide", name: "Caméra large", icon: "scenes" },
  { id: "break", name: "Pause", icon: "pause" },
  { id: "ending", name: "Fin de live", icon: "stop" },
] as const;

export const demoSamples: Sample[] = [
  { id: "intro", name: "Jingle d’ouverture", duration: 8 },
  { id: "ambiance", name: "Ambiance plateau", duration: 154 },
  { id: "applause", name: "Applaudissements", duration: 12 },
  { id: "transition", name: "Transition courte", duration: null, missing: true },
];

export const demoAssignments: Assignment[] = [
  { note: 48, target: { type: "scene", id: "waiting", label: "Écran d’attente" } },
  { note: 50, target: { type: "scene", id: "studio", label: "Plateau" } },
  { note: 52, target: { type: "scene", id: "screen", label: "Partage d’écran" } },
  { note: 53, target: { type: "scene", id: "wide", label: "Caméra large" } },
  { note: 60, target: { type: "sample", id: "intro", label: "Jingle d’ouverture" } },
  { note: 62, target: { type: "sample", id: "ambiance", label: "Ambiance plateau" } },
];

export const demoTransport: Transport = { sampleId: "ambiance", elapsed: 41, status: "playing" };
