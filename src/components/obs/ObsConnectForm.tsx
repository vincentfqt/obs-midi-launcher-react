import React from "react";

interface ObsConnectFormProps {
  url: string;
  password: string;
  setUrl: (url: string) => void;
  setPassword: (pwd: string) => void;
  onConnect: () => void;
  loading?: boolean;
  error?: string | null;
}

export const ObsConnectForm: React.FC<ObsConnectFormProps> = ({
  url,
  password,
  setUrl,
  setPassword,
  onConnect,
  loading,
  error,
}) => (
  <form
    className="flex flex-col gap-3"
    onSubmit={(e) => {
      e.preventDefault();
      onConnect();
    }}
  >
    <label className="flex flex-col">
      <span className="mb-1 font-medium">URL OBS WebSocket</span>
      <input
        className="px-2 py-1 rounded bg-gray-900 text-white border border-gray-700"
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="ws://localhost:4455"
        required
      />
    </label>
    <label className="flex flex-col">
      <span className="mb-1 font-medium">Mot de passe</span>
      <input
        className="px-2 py-1 rounded bg-gray-900 text-white border border-gray-700"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
      />
    </label>
    <button
      type="submit"
      className={`px-4 py-2 rounded text-white font-semibold mt-2 transition-colors duration-150 ${
        loading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
      }`}
      disabled={loading}
    >
      {loading ? "Connexion..." : "Se connecter à OBS"}
    </button>
    {error && (
      <div className="mt-2 text-red-400 text-sm font-semibold">{error}</div>
    )}
  </form>
);
