import { useEffect, useRef, useState } from "react";
import { ObsController } from "../libs/obs";

export function useObs() {
  const obs = useRef<ObsController | null>(null);
  const [connected, setConnected] = useState(false);
  const [scenes, setScenes] = useState<string[]>([]);

  useEffect(() => {
    obs.current = new ObsController();
  }, []);

  const connect = async (address: string, password?: string) => {
    await obs.current?.connect(address, password);
    setConnected(true);
    // Récupération des scènes OBS
    const { scenes } = await obs.current!.sendRequest("GetSceneList");
    // Typage explicite pour scenes
    setScenes((scenes as Array<{ sceneName: string }>).map((s) => s.sceneName));
  };

  const disconnect = async () => {
    await obs.current?.disconnect();
    setConnected(false);
    setScenes([]);
  };

  const changeScene = async (sceneName: string) => {
    await obs.current?.sendRequest("SetCurrentProgramScene", { sceneName });
  };

  return { connect, connected, scenes, changeScene, disconnect };
}
