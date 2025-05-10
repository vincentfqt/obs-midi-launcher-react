import { useCallback, useEffect, useState } from "react";
import {
  getAllMappings,
  addOrUpdateMapping,
  deleteMapping,
} from "../../libs/midiMappingDbClient";
import type { MidiMapping } from "../../libs/midiMappingDbClient";

export function useMidiMappings() {
  const [mappings, setMappings] = useState<MidiMapping[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setMappings(await getAllMappings());
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveMapping = useCallback(
    async (mapping: Omit<MidiMapping, "id"> & { id?: number }) => {
      await addOrUpdateMapping(mapping);
      await refresh();
    },
    [refresh]
  );

  const removeMapping = useCallback(
    async (id: number) => {
      await deleteMapping(id);
      await refresh();
    },
    [refresh]
  );

  return { mappings, loading, saveMapping, removeMapping, refresh };
}
