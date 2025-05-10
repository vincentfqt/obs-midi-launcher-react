// Gestion de la persistance des mappings MIDI <-> actions dans une base SQLite côté navigateur avec sql.js
// src/libs/midiMappingDbClient.ts

import initSqlJs, { Database, SqlJsStatic } from "sql.js";

export type MidiMapping = {
  id?: number;
  midiKey: string;
  actionType: "scene" | "sample";
  actionValue: string;
};

let SQL: SqlJsStatic | null = null;
let db: Database | null = null;

async function getDb(): Promise<Database> {
  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: (file) => `https://sql.js.org/dist/${file}`,
    });
  }
  if (!db) {
    const saved = localStorage.getItem("midi_mappings_db");
    db = saved
      ? new SQL.Database(Uint8Array.from(atob(saved), (c) => c.charCodeAt(0)))
      : new SQL.Database();
    db.exec(`CREATE TABLE IF NOT EXISTS midi_mappings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      midiKey TEXT NOT NULL,
      actionType TEXT NOT NULL,
      actionValue TEXT NOT NULL
    )`);
  }
  return db;
}

function saveDb() {
  if (db) {
    const data = db.export();
    localStorage.setItem(
      "midi_mappings_db",
      btoa(String.fromCharCode(...data))
    );
  }
}

export async function getAllMappings(): Promise<MidiMapping[]> {
  const db = await getDb();
  const res = db.exec("SELECT * FROM midi_mappings");
  if (!res[0]) return [];
  return res[0].values.map(([id, midiKey, actionType, actionValue]) => ({
    id: id as number,
    midiKey: midiKey as string,
    actionType: actionType as "scene" | "sample",
    actionValue: actionValue as string,
  }));
}

export async function addOrUpdateMapping(mapping: MidiMapping): Promise<void> {
  const db = await getDb();
  if (mapping.id) {
    db.run(
      "UPDATE midi_mappings SET midiKey=?, actionType=?, actionValue=? WHERE id=?",
      [mapping.midiKey, mapping.actionType, mapping.actionValue, mapping.id]
    );
  } else {
    db.run(
      "INSERT INTO midi_mappings (midiKey, actionType, actionValue) VALUES (?, ?, ?)",
      [mapping.midiKey, mapping.actionType, mapping.actionValue]
    );
  }
  saveDb();
}

export async function deleteMapping(id: number): Promise<void> {
  const db = await getDb();
  db.run("DELETE FROM midi_mappings WHERE id=?", [id]);
  saveDb();
}
