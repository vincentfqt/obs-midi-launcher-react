// Bibliothèque pour gérer la connexion à OBS via obs-websocket-js
// src/libs/obs.ts

import OBSWebSocket from "obs-websocket-js";

// Liste des events connus d'obs-websocket-js v5 (extrait de la doc officielle)
type ObsEvent =
  | "ConnectionOpened"
  | "ConnectionClosed"
  | "ConnectionError"
  | "Hello"
  | "Identified"
  | "CurrentSceneCollectionChanging"
  | "CurrentSceneCollectionChanged"
  | "SceneCollectionListChanged"
  | "CurrentProfileChanging"
  | "CurrentProfileChanged"
  | "ProfileListChanged"
  | "SceneCreated"
  | "SceneRemoved"
  | "SceneNameChanged"
  | "CurrentProgramSceneChanged"
  | "CurrentPreviewSceneChanged"
  | "SceneListChanged"
  | "InputCreated"
  | "InputRemoved"
  | "InputNameChanged"
  | "InputActiveStateChanged"
  | "InputShowStateChanged"
  | "InputMuteStateChanged"
  | "InputVolumeChanged"
  | "InputAudioBalanceChanged"
  | "InputAudioSyncOffsetChanged"
  | "InputAudioTracksChanged"
  | "InputAudioMonitorTypeChanged"
  | "InputVolumeMeters"
  | "InputSettingsChanged"
  | "StreamStateChanged"
  | "RecordStateChanged"
  | "ReplayBufferStateChanged"
  | "VirtualcamStateChanged"
  | "ReplayBufferSaved"
  | "MediaInputPlaybackStarted"
  | "MediaInputPlaybackEnded"
  | "MediaInputActionTriggered"
  | "CustomEvent";

export class ObsController {
  private obs: OBSWebSocket;
  private connected = false;

  constructor() {
    this.obs = new OBSWebSocket();
  }

  async connect(address: string, password?: string): Promise<void> {
    if (this.connected) return;
    await this.obs.connect(address, password);
    this.connected = true;
  }

  async disconnect(): Promise<void> {
    if (!this.connected) return;
    await this.obs.disconnect();
    this.connected = false;
  }

  async sendRequest(
    requestType: string,
    requestData?: Record<string, unknown>
  ): Promise<unknown> {
    if (!this.connected) throw new Error("OBS non connecté");
    // @ts-expect-error: obs-websocket-js ne fournit pas de typage générique pour call(requestType, requestData)
    return this.obs.call(requestType, requestData);
  }

  on(event: ObsEvent, callback: (...args: unknown[]) => void): void {
    // Adapt callback signature to match obs-websocket-js event signature
    this.obs.on(event, (...args: unknown[]) => {
      if (args !== undefined) {
        callback(...args);
      }
    });
  }
}
