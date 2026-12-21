import { useEffect, useRef, useState } from "react";
import type { Transport } from "../../features/control-room/controlRoomTypes";

const STORAGE_KEY = "audio_samples_list";

type AudioSample = { name: string; type: string; file?: File };

function readSamples(): AudioSample[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    const names = new Set<string>();
    return data.flatMap((item) => {
      if (typeof item?.name !== "string" || typeof item.type !== "string" || names.has(item.name)) return [];
      names.add(item.name);
      return [{ name: item.name, type: item.type }];
    });
  } catch {
    return [];
  }
}

export function useAudioSamples() {
  const [samples, setSamples] = useState(readSamples);
  const [durations, setDurations] = useState<Map<string, number>>(() => new Map());
  const [transport, setTransport] = useState<Transport | null>(null);
  const [error, setError] = useState("");
  const elementRef = useRef<HTMLAudioElement>(null);
  const source = useRef<{ id: string; url: string } | null>(null);
  const playVersion = useRef(0);

  useEffect(() => () => {
    if (source.current) URL.revokeObjectURL(source.current.url);
    source.current = null;
  }, []);

  function commit(next: AudioSample[]) {
    setSamples(next);
    setError("");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next.map(({ name, type }) => ({ name, type }))));
    } catch {
      setError("La liste des samples n’a pas pu être enregistrée dans ce navigateur.");
    }
  }

  function stop() {
    const element = elementRef.current;
    playVersion.current++;
    element?.pause();
    element?.removeAttribute("src");
    element?.load();
    if (source.current) URL.revokeObjectURL(source.current.url);
    source.current = null;
    setTransport(null);
  }

  function importFiles(files: FileList, replacement?: string) {
    const next = new Map(samples.map((sample) => [sample.name, sample]));
    for (const file of Array.from(files)) {
      const name = replacement ?? file.name;
      if (source.current?.id === name) stop();
      next.set(name, { name, type: file.type, file });
      if (replacement !== undefined) break;
    }
    const changed = replacement ? [replacement] : Array.from(files, (file) => file.name);
    setDurations((current) => new Map([...current].filter(([name]) => !changed.includes(name))));
    commit([...next.values()]);
  }

  function remove(id: string) {
    if (source.current?.id === id) stop();
    setDurations((current) => new Map([...current].filter(([name]) => name !== id)));
    commit(samples.filter(({ name }) => name !== id));
  }

  async function play(id: string, fromMidi = false) {
    const element = elementRef.current;
    const sample = samples.find(({ name }) => name === id);
    if (!element || !sample?.file) {
      setError(`Réimporte « ${id} » pour le lire.`);
      return;
    }
    setError("");
    const current = source.current;
    if (current?.id === id && !fromMidi && !element.paused) {
      playVersion.current++;
      element.pause();
      updateTransport();
      return;
    }
    if (current?.id !== id) {
      const url = URL.createObjectURL(sample.file);
      source.current = { id, url };
      element.src = url;
      if (current) URL.revokeObjectURL(current.url);
    } else if (fromMidi) {
      element.currentTime = 0;
    }
    const version = ++playVersion.current;
    try {
      await element.play();
      if (playVersion.current === version) updateTransport();
    } catch {
      if (playVersion.current === version) failPlayback();
    }
  }

  function failPlayback() {
    if (!source.current) return;
    const { id } = source.current;
    stop();
    setError(`Impossible de lire « ${id} ». Vérifie le format et les autorisations de lecture du navigateur.`);
  }

  function updateTransport() {
    const element = elementRef.current;
    const current = source.current;
    if (!element || !current || element.readyState === 0 || element.ended) {
      setTransport(null);
      return;
    }
    setTransport({ sampleId: current.id, elapsed: element.currentTime, status: element.paused ? "paused" : "playing" });
  }

  function updateDuration() {
    const duration = elementRef.current?.duration;
    const current = source.current;
    if (current && duration !== undefined && Number.isFinite(duration) && duration > 0) {
      setDurations((previous) => new Map(previous).set(current.id, duration));
    }
  }

  return {
    samples: samples.map(({ name, file }) => ({ id: name, name, missing: !file, duration: durations.get(name) ?? null })),
    transport, error, elementRef, importFiles, remove, play, stop, failPlayback, updateTransport, updateDuration,
  };
}
