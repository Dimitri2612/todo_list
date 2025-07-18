// Import
import bodyParser from "body-parser"
import express from "express"
import path from "path"
import cors from "cors"

import { getDB, initDB } from "./db.js"

// Initialiser l'application
const app = express()
app.use(bodyParser.json())
app.use(express.static("public"))
app.use(cors())

const PORT = 3000
initDB()

function checkInsertion(res, title, status, description) {
    if (!title || typeof title !== "string") {
        res.statusCode = 400
        res.json({ error : "La donnée title n'est pas bien renseignée."})
        return
    }
    if (!status || typeof status !== "string") {
        res.statusCode = 400
        res.json({ error : "La donnée status n'est pas bien renseignée."})
        return
    }
    if (!description || typeof description !== "string") {
        res.statusCode = 400
        res.json({ error : "La donnée description n'est pas bien renseignée."})
        return
    }
}

app.get("/", (req, res) => {
    res.sendFile(path.join(process.cwd(), "../public/index.html"))
})

app.post("/tasks", async (req, res) => {
    const body = req.body
    const title = body.title
    const status = body.status
    const description = body.description

    checkInsertion(res, title, status, description)
    if (res.statusCode === 400) return

    const db = getDB()
    await db.run(`
        INSERT INTO tasks (title, status, description)
        VALUES (?, ?, ?)`,
        [title, status, description]
    );

    const task = await db.get(
        "SELECT * FROM tasks WHERE id = (SELECT  last_insert_rowid())"
    )

    res.statusCode = 201
    res.json(task)
})

app.get("/tasks", async (req, res) => {
    const db = getDB()
    const tasks = await db.all("SELECT * FROM tasks")
    return res.json(tasks)
})

app.get("/about", (req, res) => {
    res.type("html")
    res.send(`<h1>A propos</h1>`)
})

app.listen(PORT, () => {
    console.log(`My app is running on URL http://localhost:${PORT}`)
})
