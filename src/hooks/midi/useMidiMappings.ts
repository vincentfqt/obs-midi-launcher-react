import { useCallback, useEffect, useRef, useState } from "react";
import { getAllMappings, MAPPING_STORAGE_KEY } from "../../libs/midiMappingDbClient";
import type { Assignment } from "../../features/control-room/controlRoomTypes";

export function useMidiMappings() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refreshVersion = useRef(0);
  const invalidateRefresh = useCallback(() => { refreshVersion.current++; }, []);

  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current;
    try {
      const current = await getAllMappings();
      if (version !== refreshVersion.current) return;
      setAssignments(current);
      setError("");
    } catch {
      if (version === refreshVersion.current) setError("Impossible de charger les assignations enregistrées.");
    } finally {
      if (version === refreshVersion.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const update = (event: StorageEvent) => {
      if (event.key === MAPPING_STORAGE_KEY || event.key === null) void refresh();
    };
    window.addEventListener("storage", update);
    return () => {
      invalidateRefresh();
      window.removeEventListener("storage", update);
    };
  }, [invalidateRefresh, refresh]);

  return { assignments, loading, error, refresh };
}
