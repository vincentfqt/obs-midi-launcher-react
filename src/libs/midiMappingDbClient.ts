import initSqlJs from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import type { Database, SqlJsStatic } from "sql.js";
import type { Assignment } from "../features/control-room/controlRoomTypes";

export const MAPPING_STORAGE_KEY = "midi_mappings_db";

let engine: Promise<SqlJsStatic> | undefined;

async function withDatabase<T>(operation: (database: Database) => T): Promise<T> {
  engine ??= initSqlJs({ locateFile: () => wasmUrl }).catch((error: unknown) => {
    engine = undefined;
    throw error;
  });
  const sql = await engine;
  const saved = localStorage.getItem(MAPPING_STORAGE_KEY);
  const bytes = saved ? Uint8Array.from(atob(saved), (character) => character.charCodeAt(0)) : undefined;
  const database = new sql.Database(bytes);
  try {
    database.exec(`CREATE TABLE IF NOT EXISTS midi_mappings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      midiKey TEXT NOT NULL,
      actionType TEXT NOT NULL,
      actionValue TEXT NOT NULL
    )`);
    return operation(database);
  } finally {
    database.close();
  }
}

function persist(database: Database) {
  const bytes = database.export();
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += 0x8000) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + 0x8000)));
  }
  localStorage.setItem(MAPPING_STORAGE_KEY, btoa(chunks.join("")));
}

function readAssignments(database: Database): Assignment[] {
  const rows = database.exec("SELECT id, midiKey, actionType, actionValue FROM midi_mappings ORDER BY id")[0]?.values ?? [];
  return rows.flatMap(([id, key, type, value]) => {
    if (typeof id !== "number" || typeof key !== "string" || typeof value !== "string") return [];
    const note = Number(key);
    if (String(note) !== key || !Number.isInteger(note) || note < 0 || note > 127) return [];
    if (type !== "scene" && type !== "sample") return [];
    return [{ id, note, target: { type, id: value, label: value } }];
  });
}

function update(operation: (database: Database) => void) {
  const commit = () => withDatabase((database) => {
    operation(database);
    persist(database);
  });
  return navigator.locks ? navigator.locks.request(MAPPING_STORAGE_KEY, commit) : commit();
}

export function getAllMappings() {
  return withDatabase(readAssignments);
}

export function saveMapping(assignment: Assignment, confirmedConflicts: number[]) {
  return update((database) => {
    const current = readAssignments(database);
    if (assignment.id !== undefined && !current.some(({ id }) => id === assignment.id)) {
      throw new Error("Cette assignation a été supprimée dans un autre onglet.");
    }
    const conflicts = current.filter(({ id, note }) => id !== assignment.id && note === assignment.note);
    if (conflicts.length !== confirmedConflicts.length ||
        conflicts.some(({ id }) => id === undefined || !confirmedConflicts.includes(id))) {
      throw new Error("Les assignations ont changé. Vérifie le conflit, puis réessaie.");
    }
    for (const { id } of conflicts) database.run("DELETE FROM midi_mappings WHERE id = ?", [id]);
    const values = [String(assignment.note), assignment.target.type, assignment.target.id];
    if (assignment.id === undefined) {
      database.run("INSERT INTO midi_mappings (midiKey, actionType, actionValue) VALUES (?, ?, ?)", values);
    } else {
      database.run("UPDATE midi_mappings SET midiKey = ?, actionType = ?, actionValue = ? WHERE id = ?", [...values, assignment.id]);
    }
  });
}

export function deleteMapping(id: number) {
  return update((database) => { database.run("DELETE FROM midi_mappings WHERE id = ?", [id]); });
}
