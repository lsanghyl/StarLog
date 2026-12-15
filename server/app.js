import express from "express";
import { fileURLToPath } from "node:url";

export function createApp(db) {
    const app = express();

    app.disable("x-powered-by");

    app.use(express.json({ limit: "100kb" }));

    app.locals.db = db;

    app.get("/api/health", (req, res) => {
        const result = db.prepare(
            "SELECT 1 AS connected"
        ).get();

        res.json({
            service: "StarLog",
            status: "ok",
            database: result.connected === 1
                ? "connected"
                : "disconnected"
        });
    });

    const publicPath = fileURLToPath(
        new URL("../public/", import.meta.url)
    );

    app.use(express.static(publicPath));

    app.use("/api", (req, res) => {
        res.status(404).json({
            error: "API endpoint not found."
        });
    });

    app.use((err, req, res, next) => {
        console.error(err);

        if (err.type === "entity.parse.failed") {
            return res.status(400).json({
                error: "Invalid JSON."
            });
        }

        if (err.type === "entity.too.large") {
            return res.status(413).json({
                error: "Request body too large."
            });
        }

        res.status(500).json({
            error: "Internal server error."
        });
    });

    return app;
}