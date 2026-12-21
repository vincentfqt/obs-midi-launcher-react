import { lazy, Suspense } from "react";

const ControlRoom = lazy(() => import("./features/control-room/ControlRoom"));
const ControlRoomPreview = lazy(() => import("./features/control-room/ControlRoomPreview"));

export default function App() {
  const preview = new URLSearchParams(window.location.search).get("preview") === "regie";
  return (
    <Suspense fallback={<p lang="fr">Ouverture de la régie…</p>}>
      {preview ? <ControlRoomPreview /> : <ControlRoom />}
    </Suspense>
  );
}
