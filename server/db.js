import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { config } from "./config.js";

export function createDatabase(dbPath = config.dbPath) {
    if (dbPath !== ":memory:") {
        mkdirSync(
            path.dirname(dbPath),
            { recursive: true }
        );
    }

    const db = new DatabaseSync(dbPath);

    db.exec("PRAGMA foreign_keys = ON;");
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA busy_timeout = 5000;");

    const schema = readFileSync(
        new URL("./schema.sql", import.meta.url),
        "utf8"
    );

    db.exec(schema);

    return db;
}