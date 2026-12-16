import jwt from "jsonwebtoken";

import { config } from "../config.js";

export function requireAuth(req, res, next) {
    const authorization = req.headers.authorization;

    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            error: "Authentication required."
        });
    }

    const token = match[1];

    let payload;

    try {
        payload = jwt.verify(
            token,
            config.jwtSecret,
            {
                algorithms: ["HS256"],
                issuer: "starlog",
                audience: "starlog-api"
            }
        );
    } catch {
        return res.status(401).json({
            error: "Invalid or expired token."
        });
    }

    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(401).json({
            error: "Invalid token subject."
        });
    }

    const db = req.app.locals.db;

    const user = db.prepare(`
        SELECT id, email, nickname, role, created_at
        FROM users
        WHERE id = ?
    `).get(userId);

    if (!user) {
        return res.status(401).json({
            error: "User not found."
        });
    }

    req.user = user;

    next();
}

export function requireAdmin(req, res, next) {
    if (!req.user) {
        return res.status(401).json({
            error: "Authentication required."
        });
    }

    if (req.user.role !== "admin") {
        return res.status(403).json({
            error: "Administrator permission required."
        });
    }

    next();
}