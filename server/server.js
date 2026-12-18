
const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "../client")));

// Anslut till databasen
const db = new Database(path.join(__dirname, "database.db"));

// Skapa tabellen
db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price REAL,
        color TEXT
    )
`);

// GET - Hämta alla produkter
app.get("/api/products", (req, res) => {
    try {
        const products = db.prepare("SELECT * FROM products").all();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "Kunde inte hämta produkter" });
    }
});

// POST - Skapa en produkt
app.post("/api/products", (req, res) => {
    try {
        const { name, price, color } = req.body;

        const result = db.prepare(
            "INSERT INTO products (name, price, color) VALUES (?, ?, ?)"
        ).run(name, price, color);

        res.status(201).json({
            id: result.lastInsertRowid,
            name,
            price,
            color
        });
    } catch (error) {
        res.status(500).json({ message: "Kunde inte skapa produkten" });
    }
});

// PUT - Uppdatera en produkt
app.put("/api/products/:id", (req, res) => {
    try {
        const id = req.params.id;
        const { name, price, color } = req.body;

        const result = db.prepare(
            "UPDATE products SET name = ?, price = ?, color = ? WHERE id = ?"
        ).run(name, price, color, id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Produkten hittades inte"
            });
        }

        res.status(200).json({ message: "Produkten har uppdaterats" });
    } catch (error) {
        res.status(500).json({ message: "Kunde inte uppdatera produkten" });
    }
});

// DELETE - Ta bort en produkt
app.delete("/api/products/:id", (req, res) => {
    try {
        const id = req.params.id;

        const result = db.prepare(
            "DELETE FROM products WHERE id = ?"
        ).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Produkten hittades inte"
            });
        }

        res.status(204).end();
    } catch (error) {
        res.status(500).json({ message: "Kunde inte ta bort produkten" });
    }
});

// Starta servern
app.listen(port, () => {
    console.log("Servern körs på http://localhost:" + port);
});
