// Bibliothèque pour gérer la connexion à OBS via obs-websocket-js
// src/libs/obs.ts

import OBSWebSocket, {
  OBSRequestTypes,
  OBSResponseTypes,
} from "obs-websocket-js";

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

  async sendRequest<T extends keyof OBSRequestTypes>(
    requestType: T,
    requestData?: OBSRequestTypes[T]
  ): Promise<OBSResponseTypes[T]> {
    if (!this.connected) throw new Error("OBS non connecté");
    // @ts-ignore
    return this.obs.call(requestType, requestData);
  }

  on(event: string, callback: (...args: any[]) => void): void {
    this.obs.on(event, callback);
  }
}
