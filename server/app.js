import express from "express";
import { fileURLToPath } from "node:url";

import authRouter from "./routes/auth.js";
import {
    requireAuth,
    requireAdmin
} from "./middleware/auth.js";

import plansRouter from "./routes/plans.js";
import recordsRouter from "./routes/records.js";

export function createApp(db) {
    const app = express();

    app.disable("x-powered-by");

    app.use(express.json({ limit: "100kb" }));

    app.locals.db = db;

    // 서버 상태 확인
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

    // 회원가입 및 로그인
    app.use("/api/auth", authRouter);

    // 관측 계획 및 기록
    app.use("/api/plans", plansRouter);
    app.use("/api/records", recordsRouter);

    // 현재 로그인 사용자
    app.get("/api/me", requireAuth, (req, res) => {
        res.json({
            user: req.user
        });
    });

    // 관리자 권한 확인
    app.get(
        "/api/admin/check",
        requireAuth,
        requireAdmin,
        (req, res) => {
            res.json({
                message: "Administrator access granted."
            });
        }
    );

    // API 404 처리
    app.use("/api", (req, res) => {
        res.status(404).json({
            error: "API endpoint not found."
        });
    });

    // 기존 WebGL 프론트엔드
    const publicPath = fileURLToPath(
        new URL("../public/", import.meta.url)
    );

    app.use(express.static(publicPath));

    // 오류 처리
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