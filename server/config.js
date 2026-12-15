import dotenv from "dotenv";
import path from "node:path";

dotenv.config();

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || !/^[a-f0-9]{64}$/i.test(jwtSecret)) {
    throw new Error(
        "JWT_SECRET must be a 64-character hexadecimal key."
    );
}

export const config = {
    port: Number(process.env.PORT || 3000),

    host: process.env.HOST || "127.0.0.1",

    dbPath: path.resolve(
        process.env.DB_PATH || "data/starlog.db"
    ),

    jwtSecret,

    jwtExpiresIn:
        process.env.JWT_EXPIRES_IN || "2h"
};