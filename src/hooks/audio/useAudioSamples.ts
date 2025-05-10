import { useRef, useState } from "react";

export function useAudioSamples() {
  const [samples, setSamples] = useState<File[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const addSample = (file: File) => {
    setSamples((prev) => [...prev, file]);
  };

  const playSample = (file: File) => {
    if (audioRef.current) {
      audioRef.current.src = URL.createObjectURL(file);
      audioRef.current.play();
    }
  };

  return { samples, addSample, playSample, audioRef };
}
