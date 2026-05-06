import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ulid } from "ulid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, "../db.json");

async function readDb() {
  try {
    const content = await readFile(dbPath, "utf-8");
    const parsed = JSON.parse(content);

    if (!Array.isArray(parsed.items)) {
      return { items: [] };
    }

    return parsed;
  } catch {
    return { items: [] };
  }
}

async function writeDb(data) {
  await writeFile(dbPath, `${JSON.stringify(data, null, 2)}\n`, "utf-8");
}

export async function getAllItems() {
  const db = await readDb();
  return db.items;
}

export async function getItem(id) {
  const db = await readDb();
  return db.items.find((item) => item.id === id) || null;
}

export async function createItemRecord(payload) {
  const db = await readDb();

  const item = {
    id: ulid(),
    title: payload.title,
    description: payload.description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.items.push(item);
  await writeDb(db);

  return item;
}

export async function updateItemRecord(id, payload) {
  const db = await readDb();
  const index = db.items.findIndex((item) => item.id === id);

  if (index < 0) {
    return null;
  }

  db.items[index] = {
    ...db.items[index],
    title: payload.title,
    description: payload.description,
    updatedAt: new Date().toISOString()
  };

  await writeDb(db);

  return db.items[index];
}

export async function deleteItemRecord(id) {
  const db = await readDb();
  const before = db.items.length;

  db.items = db.items.filter((item) => item.id !== id);

  if (db.items.length === before) {
    return false;
  }

  await writeDb(db);
  return true;
}
