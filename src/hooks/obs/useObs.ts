import { useEffect, useRef, useState } from "react";
import OBSWebSocket from "obs-websocket-js";
import type { Scene } from "../../features/control-room/controlRoomTypes";

type Session = { client: OBSWebSocket; listVersion: number; programVersion: number; ready: boolean };

const connectionError = "Connexion à OBS impossible. Vérifie l’adresse WebSocket et le mot de passe.";

export function useObs() {
  const sessionRef = useRef<Session | null>(null);
  const [status, setStatus] = useState<"idle" | "connecting" | "connected">("idle");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [activeScene, setActiveScene] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => {
    const session = sessionRef.current;
    sessionRef.current = null;
    if (session) void session.client.disconnect().catch(() => undefined);
  }, []);

  function clearConnection() {
    sessionRef.current = null;
    setStatus("idle");
    setScenes([]);
    setActiveScene("");
  }

  async function refreshScenes(session: Session) {
    const listVersion = ++session.listVersion;
    const programVersion = session.programVersion;
    const response = await session.client.call("GetSceneList");
    if (sessionRef.current !== session || listVersion !== session.listVersion) return;
    setScenes(response.scenes.flatMap(({ sceneName }) =>
      typeof sceneName === "string" ? [{ id: sceneName, name: sceneName }] : [],
    ));
    if (session.programVersion === programVersion) setActiveScene(response.currentProgramSceneName ?? "");
  }

  async function connect(address: string, password: string) {
    if (sessionRef.current) return false;
    const client = new OBSWebSocket();
    const session = { client, listVersion: 0, programVersion: 0, ready: false };
    sessionRef.current = session;
    setStatus("connecting");
    setError("");

    client.on("ConnectionClosed", () => {
      if (sessionRef.current !== session) return;
      clearConnection();
      setError(session.ready ? "Connexion OBS interrompue. Ouvre les réglages OBS pour te reconnecter." : connectionError);
    });
    client.on("CurrentProgramSceneChanged", ({ sceneName }) => {
      if (sessionRef.current !== session) return;
      session.programVersion++;
      setActiveScene(sceneName);
    });
    const onSceneListChange = () => {
      if (sessionRef.current !== session) return;
      void refreshScenes(session).catch(() => {
        if (sessionRef.current === session) setError("La liste des scènes OBS n’a pas pu être actualisée.");
      });
    };
    client.on("SceneListChanged", onSceneListChange);
    client.on("SceneNameChanged", onSceneListChange);
    client.on("CurrentSceneCollectionChanged", onSceneListChange);

    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        client.connect(address, password || undefined).then(() => {
          if (sessionRef.current === session) return refreshScenes(session);
        }),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(new Error("Délai de connexion OBS dépassé.")), 10_000);
        }),
      ]);
      if (sessionRef.current !== session) return false;
      session.ready = true;
      setStatus("connected");
      return true;
    } catch {
      if (sessionRef.current === session) {
        clearConnection();
        setError(connectionError);
        void client.disconnect().catch(() => undefined);
      }
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function disconnect() {
    const session = sessionRef.current;
    clearConnection();
    setError("");
    if (session) await session.client.disconnect().catch(() => undefined);
  }

  async function changeScene(sceneName: string) {
    const session = sessionRef.current;
    if (status !== "connected" || !session) {
      setError("Connecte OBS pour changer de scène.");
      return;
    }
    setError("");
    try {
      await session.client.call("SetCurrentProgramScene", { sceneName });
    } catch {
      if (sessionRef.current === session) setError(`OBS n’a pas pu afficher « ${sceneName} ».`);
    }
  }

  return { status, scenes, activeScene, error, connect, disconnect, changeScene };
}
