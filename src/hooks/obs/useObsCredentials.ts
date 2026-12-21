import { useState } from "react";

const DEFAULT_URL = "ws://localhost:4455";

function readCredentials() {
  try {
    return { url: localStorage.getItem("obs_url") || DEFAULT_URL, password: localStorage.getItem("obs_password") || "" };
  } catch {
    return { url: DEFAULT_URL, password: "" };
  }
}

export function useObsCredentials() {
  const [credentials, setCredentials] = useState(readCredentials);

  function saveCredentials(url: string, password: string) {
    localStorage.setItem("obs_url", url);
    localStorage.setItem("obs_password", password);
  }

  return { credentials, setCredentials, saveCredentials };
}
