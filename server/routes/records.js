import { Router } from "express";

import { requireAuth } from "../middleware/auth.js";
import { validateRecord } from "../validation.js";

const router = Router();

router.use(requireAuth);

function findRecord(db, id, userId) {
    return db.prepare(`
        SELECT
            r.*,
            p.constellation_id,
            p.location
        FROM observation_records r
        JOIN observation_plans p
            ON r.plan_id = p.id
        WHERE r.id = ?
          AND p.user_id = ?
    `).get(id, userId);
}

// 관측 기록 목록
router.get("/", (req, res) => {
    const db = req.app.locals.db;

    const records = db.prepare(`
        SELECT
            r.*,
            p.constellation_id,
            p.location
        FROM observation_records r
        JOIN observation_plans p
            ON r.plan_id = p.id
        WHERE p.user_id = ?
        ORDER BY r.observed_at DESC
    `).all(req.user.id);

    res.json({
        count: records.length,
        records
    });
});

// 관측 기록 상세 조회
router.get("/:id", (req, res) => {
    const db = req.app.locals.db;

    const record = findRecord(
        db,
        req.params.id,
        req.user.id
    );

    if (!record) {
        return res.status(404).json({
            error: "Observation record not found."
        });
    }

    res.json({ record });
});

// 관측 기록 수정
router.patch("/:id", (req, res) => {
    const db = req.app.locals.db;

    const record = findRecord(
        db,
        req.params.id,
        req.user.id
    );

    if (!record) {
        return res.status(404).json({
            error: "Observation record not found."
        });
    }

    const validation = validateRecord({
        ...record,
        ...req.body
    });

    if (validation.error) {
        return res.status(400).json(validation);
    }

    const data = validation.value;

    db.prepare(`
        UPDATE observation_records
        SET observed_at = ?,
            weather = ?,
            visibility = ?,
            notes = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND plan_id IN (
              SELECT id
              FROM observation_plans
              WHERE user_id = ?
          )
    `).run(
        data.observed_at,
        data.weather,
        data.visibility,
        data.notes,
        record.id,
        req.user.id
    );

    res.json({
        record: findRecord(
            db,
            record.id,
            req.user.id
        )
    });
});

export default router;