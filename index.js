// Import
import bodyParser from "body-parser"
import express from "express"
import path from "path"
import cors from "cors"

import { getDB, initDB } from "./backend/db.js"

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

function checkUpdate(res, updateIdNumber, status) {
    if (!updateIdNumber || typeof updateIdNumber !== "number" || updateIdNumber < 1) {
        res.statusCode = 400
        res.json({ error : "La donnée update n'est pas bien renseignée."})
        return
    }
    if (!status || (status !== "à faire" && status !== "en cours" && status !== "terminée")) {
        res.statusCode = 400
        res.json({ error : "La donnée status n'est pas bien renseignée."})
        return
    }
}

function checkDeletion(res, deleteIdNumber) {
    if (!deleteIdNumber || typeof deleteIdNumber !== "number" || deleteIdNumber < 1) {
        res.statusCode = 400
        res.json({ error : "La donnée delete n'est pas bien renseignée."})
        return
    }
}

app.get("/", (req, res) => {
    res.sendFile(path.join(process.cwd(), "/public/index.html"))
})

app.post("/tasks/add", async (req, res) => {
    const body = req.body
    const title = body.title
    const status = body.status
    const description = body.description

    checkInsertion(res, title, status, description)
    if (res.statusCode === 400) return

    const db = getDB()
    await db.run(`
        INSERT INTO tasks (title, status, description) VALUES (?, ?, ?)`,
        [title, status, description]
    );

    const task = await db.get(
        "SELECT * FROM tasks WHERE id = (SELECT  last_insert_rowid())"
    )

    res.statusCode = 201
    res.json({message: "Tâche ajoutée", addedTask: task})
})

app.post("/tasks/update", async (req, res) => {
    const body = req.body
    const updateIdNumber = body.update
    const status = body.status

    checkUpdate(res, updateIdNumber, status)
    if (res.statusCode === 400) return

    const db = getDB()
    const formerTask = await db.get(
        `SELECT * FROM tasks WHERE id = ?`,
        [updateIdNumber]
    )
    if (!formerTask) {
        res.statusCode = 404
        res.json({ error: "Tâche non trouvée." })
        return
    }
    await db.run(
        `UPDATE tasks SET status = ? WHERE id = ?`,
        [status, updateIdNumber]
    )
    const newTask = await db.get(
        `SELECT * FROM tasks WHERE id = ?`,
        [updateIdNumber]
    )

    res.statusCode = 201
    res.json({message: "Tâche modifiée", formerTask: formerTask, newTask: newTask})
})


app.post("/tasks/delete", async (req, res) => {
    const body = req.body
    const deleteIdNumber = body.delete

    checkDeletion(res, deleteIdNumber)
    if (res.statusCode === 400) return

    const db = getDB()
    const task = await db.get(
        `SELECT * FROM tasks WHERE id = ?`,
        [deleteIdNumber]
    )
    if (!task) {
        res.statusCode = 404
        res.json({ error: "Tâche non trouvée." })
        return
    }
    await db.run(
        `DELETE FROM tasks WHERE id = ?`,
        [deleteIdNumber]
    )

    res.statusCode = 200
    res.json({message: "Tãche supprimée", deletedTask: task})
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
