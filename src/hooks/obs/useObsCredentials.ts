import { useEffect, useState } from "react";

const OBS_URL_KEY = "obs_url";
const OBS_PASSWORD_KEY = "obs_password";

export function useObsCredentials() {
  const [url, setUrl] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  useEffect(() => {
    setUrl(localStorage.getItem(OBS_URL_KEY) || "ws://localhost:4455");
    setPassword(localStorage.getItem(OBS_PASSWORD_KEY) || "");
  }, []);

  const saveCredentials = (newUrl: string, newPassword: string) => {
    setUrl(newUrl);
    setPassword(newPassword);
    localStorage.setItem(OBS_URL_KEY, newUrl);
    localStorage.setItem(OBS_PASSWORD_KEY, newPassword);
  };

  return { url, password, setUrl, setPassword, saveCredentials };
}
