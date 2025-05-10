// Gestion de la persistance des mappings MIDI <-> actions dans une base SQLite côté navigateur avec sql.js
// src/libs/midiMappingDbClient.ts

import initSqlJs from "sql.js";
// Importation des types uniquement pour TypeScript
import type { Database, SqlJsStatic } from "sql.js";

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
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
    });
  }
  if (!db) {
    const saved = localStorage.getItem("midi_mappings_db");
    db = saved
      ? new SQL.Database(
          Uint8Array.from(atob(saved), (c: string) => c.charCodeAt(0))
        )
      : new SQL.Database();
    if (!db) throw new Error("La base de données n'a pas pu être initialisée.");
    db.exec(`CREATE TABLE IF NOT EXISTS midi_mappings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      midiKey TEXT NOT NULL,
      actionType TEXT NOT NULL,
      actionValue TEXT NOT NULL
    )`);
  }
  if (!db) throw new Error("La base de données n'a pas pu être initialisée.");
  return db;
}

function saveDb() {
  if (db) {
    const data = db.export();
    // Correction : String.fromCharCode(...data) peut dépasser la taille max d'un argument
    // On découpe en chunks pour éviter RangeError
    let str = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < data.length; i += chunkSize) {
      str += String.fromCharCode.apply(
        null,
        Array.from(data.slice(i, i + chunkSize))
      );
    }
    localStorage.setItem("midi_mappings_db", btoa(str));
  }
}

export async function getAllMappings(): Promise<MidiMapping[]> {
  const db = await getDb();
  const res = db.exec("SELECT * FROM midi_mappings");
  if (!res[0]) return [];
  return res[0].values.map((row: unknown[]) => {
    const [id, midiKey, actionType, actionValue] = row as [
      number,
      string,
      "scene" | "sample",
      string
    ];
    return {
      id,
      midiKey,
      actionType,
      actionValue,
    };
  });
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
