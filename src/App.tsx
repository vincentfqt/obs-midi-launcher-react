import { lazy, Suspense } from "react";

const ControlRoom = lazy(() => import("./features/control-room/ControlRoom"));

export default function App() {
  return (
    <Suspense fallback={<p lang="fr">Ouverture de la régie…</p>}>
      <ControlRoom />
    </Suspense>
  );
}
