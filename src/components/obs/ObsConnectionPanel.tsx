import React from "react";
import { ObsConnectForm } from "./ObsConnectForm";

interface ObsConnectionPanelProps {
  connected: boolean;
  url: string;
  password: string;
  setUrl: (url: string) => void;
  setPassword: (pw: string) => void;
  onConnect: () => Promise<void>;
  onDisconnect: () => Promise<void>;
  loading: boolean;
  error?: string | null;
}

export const ObsConnectionPanel: React.FC<ObsConnectionPanelProps> = ({
  connected,
  url,
  password,
  setUrl,
  setPassword,
  onConnect,
  onDisconnect,
  loading,
  error,
}) => (
  <section className="max-w-xl mx-auto mb-8 p-6 bg-gray-900 rounded-lg shadow flex items-center justify-between">
    <div className="flex flex-col items-center">
      <h2 className="text-xl font-semibold mb-2">Connexion OBS</h2>
      {!connected ? (
        <ObsConnectForm
          url={url}
          password={password}
          setUrl={setUrl}
          setPassword={setPassword}
          onConnect={onConnect}
          loading={loading}
          error={error}
        />
      ) : (
        <button
          className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white font-semibold"
          onClick={onDisconnect}
        >
          Se déconnecter d'OBS
        </button>
      )}
    </div>
    <div className="flex flex-col items-center ml-4">
      <span
        className={`w-3 h-3 rounded-full mb-1 ${
          connected ? "bg-green-500 animate-pulse" : "bg-gray-500"
        }`}
      ></span>
      <span className="text-xs text-gray-400">
        {connected ? "Connecté" : "Déconnecté"}
      </span>
    </div>
  </section>
);
