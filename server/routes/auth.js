import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { config } from "../config.js";

const router = Router();

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 회원가입
router.post("/register", async (req, res, next) => {
    try {
        const { email, nickname, password } = req.body ?? {};

        if (
            typeof email !== "string" ||
            typeof nickname !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                error: "Email, nickname and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedNickname = nickname.trim();

        if (
            !emailPattern.test(normalizedEmail) ||
            normalizedEmail.length > 254
        ) {
            return res.status(400).json({
                error: "Invalid email address."
            });
        }

        if (
            normalizedNickname.length < 2 ||
            normalizedNickname.length > 30
        ) {
            return res.status(400).json({
                error: "Nickname must be 2-30 characters."
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                error: "Password must be at least 8 characters and at most 72 bytes."
            });
        }

        const db = req.app.locals.db;

        const existing = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(normalizedEmail);

        if (existing) {
            return res.status(409).json({
                error: "Email already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = db.prepare(`
            INSERT INTO users (
                email,
                nickname,
                password_hash,
                role
            )
            VALUES (?, ?, ?, 'user')
            ON CONFLICT(email) DO NOTHING
        `).run(
            normalizedEmail,
            normalizedNickname,
            passwordHash
        );

        if (result.changes === 0) {
            return res.status(409).json({
                error: "Email already registered."
            });
        }

        return res.status(201).json({
            message: "Registration successful.",
            user: {
                id: Number(result.lastInsertRowid),
                email: normalizedEmail,
                nickname: normalizedNickname,
                role: "user"
            }
        });

    } catch (error) {
        next(error);
    }
});

// 로그인
router.post("/login", async (req, res, next) => {
    try {
        const { email, password } = req.body ?? {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                error: "Invalid login input."
            });
        }

        const db = req.app.locals.db;

        const user = db.prepare(`
            SELECT id, email, nickname, password_hash, role
            FROM users
            WHERE email = ?
        `).get(email.trim().toLowerCase());

        if (
            !user ||
            !(await bcrypt.compare(password, user.password_hash))
        ) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {},
            config.jwtSecret,
            {
                subject: String(user.id),
                algorithm: "HS256",
                expiresIn: config.jwtExpiresIn,
                issuer: "starlog",
                audience: "starlog-api"
            }
        );

        return res.json({
            message: "Login successful.",
            token,
            user: {
                id: user.id,
                email: user.email,
                nickname: user.nickname,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
});

export default router;