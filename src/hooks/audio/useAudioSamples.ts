import { useRef, useState, useEffect } from "react";

const SAMPLES_STORAGE_KEY = "audio_samples_list";

export interface AudioSample {
  name: string;
  type: string;
  file: File;
  missing: boolean;
}

export function useAudioSamples() {
  const [samples, setSamples] = useState<AudioSample[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  // Charger la liste des samples depuis le localStorage au démarrage
  useEffect(() => {
    const saved = localStorage.getItem(SAMPLES_STORAGE_KEY);
    if (saved) {
      try {
        const filesMeta = JSON.parse(saved) as { name: string; type: string }[];
        setSamples(
          filesMeta.map((meta) => ({
            name: meta.name,
            type: meta.type,
            file: new File([], meta.name, { type: meta.type }),
            missing: true,
          }))
        );
      } catch {
        // Erreur de parsing JSON ou format inattendu, on ignore et on ne restaure rien
      }
    }
  }, []);

  // Sauvegarder la liste des samples (métadonnées) à chaque ajout
  useEffect(() => {
    if (samples.length > 0) {
      const meta = samples.map((s) => ({ name: s.name, type: s.type }));
      localStorage.setItem(SAMPLES_STORAGE_KEY, JSON.stringify(meta));
    } else {
      // Si plus aucun sample, on vide le localStorage
      localStorage.removeItem(SAMPLES_STORAGE_KEY);
    }
  }, [samples]);

  const addSample = (file: File) => {
    setSamples((prev) => [
      ...prev,
      { name: file.name, type: file.type, file, missing: false },
    ]);
  };

  // Remplacer le fichier d'un sample manquant
  const replaceSample = (name: string, file: File) => {
    setSamples((prev) =>
      prev.map((s) =>
        s.name === name ? { ...s, file, missing: false, type: file.type } : s
      )
    );
  };

  // Suppression d'un sample
  const removeSample = (name: string) => {
    setSamples((prev) => prev.filter((s) => s.name !== name));
    // Met à jour le localStorage
    const saved = localStorage.getItem(SAMPLES_STORAGE_KEY);
    if (saved) {
      try {
        const filesMeta = JSON.parse(saved) as { name: string; type: string }[];
        const filtered = filesMeta.filter((meta) => meta.name !== name);
        localStorage.setItem(SAMPLES_STORAGE_KEY, JSON.stringify(filtered));
      } catch {
        // TODO useAudioSamples: Gérer l'erreur de parsing JSON
        console.error(
          "Erreur de parsing JSON lors de la suppression du sample"
        );
      }
    }
  };

  const playSample = (sample: AudioSample) => {
    if (sample.missing) return; // Ne rien faire si le fichier est manquant
    if (audioRef.current) {
      if (playing === sample.name && audioRef.current.src) {
        audioRef.current.play();
      } else {
        audioRef.current.src = URL.createObjectURL(sample.file);
        audioRef.current.play();
      }
      setPlaying(sample.name);
    }
  };

  const pauseSample = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const stopSample = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlaying(null);
    }
  };

  const setupEndedListener = () => {
    if (!audioRef.current) return;
    const onEnded = () => setPlaying(null);
    audioRef.current.addEventListener("ended", onEnded);
    return () => audioRef.current?.removeEventListener("ended", onEnded);
  };

  return {
    samples,
    addSample,
    replaceSample,
    removeSample,
    playSample,
    pauseSample,
    stopSample,
    playing,
    audioRef,
    setupEndedListener,
  };
}
