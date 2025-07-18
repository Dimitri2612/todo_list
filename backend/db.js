import { open } from "sqlite"
import sqlite3 from "sqlite3"

let dbInstance = null

export async function initDB() {
    dbInstance = await open({
        filename: "../db/database.sqlite",
        driver: sqlite3.Database
    })

    await dbInstance.exec(`
        CREATE TABLE IF NOT EXISTS tasks (
            id          INTEGER     PRIMARY KEY AUTOINCREMENT,
            title       TEXT        NOT NULL,
            status      TEXT        NOT NULL CHECK(status IN ('à faire', 'en cours', 'terminée')),
            description TEXT        NOT NULL,
            createdAt   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export function getDB() {
    if (!dbInstance) {
        throw new Error("intDB must be called before getDB")
    }
    return dbInstance
}
