import { useEffect, useRef } from "react";
import { ObsController } from "../libs/obs";

export function useObs() {
  const obs = useRef<ObsController>();
  const [connected, setConnected] = React.useState(false);
  const [scenes, setScenes] = React.useState<string[]>([]);

  useEffect(() => {
    obs.current = new ObsController();
  }, []);

  const connect = async (address: string, password?: string) => {
    await obs.current?.connect(address, password);
    setConnected(true);
    // Récupération des scènes OBS
    const { scenes } = await obs.current!.sendRequest("GetSceneList");
    setScenes(scenes.map((s: any) => s.sceneName));
  };

  const changeScene = async (sceneName: string) => {
    await obs.current?.sendRequest("SetCurrentProgramScene", { sceneName });
  };

  return { connect, connected, scenes, changeScene };
}
