import { Router } from "express";

import { requireAuth } from "../middleware/auth.js";

import {
    validatePlan,
    validateRecord,
    statuses
} from "../validation.js";

const router = Router();

router.use(requireAuth);

function findPlan(db, id, userId) {
    return db.prepare(`
        SELECT *
        FROM observation_plans
        WHERE id = ? AND user_id = ?
    `).get(id, userId);
}

function notFound(res) {
    return res.status(404).json({
        error: "Observation plan not found."
    });
}

function duplicateError(res) {
    return res.status(409).json({
        error: "Duplicate observation plan."
    });
}

// 관측 계획 등록
router.post("/", (req, res) => {
    const validation = validatePlan(req.body);

    if (validation.error) {
        return res.status(400).json(validation);
    }

    const db = req.app.locals.db;
    const data = validation.value;

    const result = db.prepare(`
        INSERT INTO observation_plans (
            user_id,
            constellation_id,
            planned_at,
            location,
            memo
        )
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT (
            user_id,
            constellation_id,
            planned_at,
            location
        )
        DO NOTHING
    `).run(
        req.user.id,
        data.constellation_id,
        data.planned_at,
        data.location,
        data.memo
    );

    if (result.changes === 0) {
        return duplicateError(res);
    }

    const plan = findPlan(
        db,
        Number(result.lastInsertRowid),
        req.user.id
    );

    res.status(201).json({ plan });
});

// 관측 계획 목록
router.get("/", (req, res) => {
    const db = req.app.locals.db;

    const { status, constellation_id } = req.query;

    let sql = `
        SELECT *
        FROM observation_plans
        WHERE user_id = ?
    `;

    const params = [req.user.id];

    if (status !== undefined) {
        if (!statuses.has(status)) {
            return res.status(400).json({
                error: "Invalid status."
            });
        }

        sql += " AND status = ?";
        params.push(status);
    }

    if (constellation_id !== undefined) {
        if (typeof constellation_id !== "string") {
            return res.status(400).json({
                error: "Invalid constellation."
            });
        }

        sql += " AND constellation_id = ?";
        params.push(constellation_id);
    }

    sql += " ORDER BY planned_at ASC, id ASC";

    const plans = db.prepare(sql).all(...params);

    res.json({
        count: plans.length,
        plans
    });
});

// 관측 계획 상세 조회
router.get("/:id", (req, res) => {
    const db = req.app.locals.db;

    const plan = findPlan(
        db,
        req.params.id,
        req.user.id
    );

    if (!plan) {
        return notFound(res);
    }

    const record = db.prepare(`
        SELECT *
        FROM observation_records
        WHERE plan_id = ?
    `).get(plan.id);

    res.json({
        plan,
        record: record ?? null
    });
});

// 관측 계획 수정
router.patch("/:id", (req, res) => {
    const db = req.app.locals.db;

    const plan = findPlan(
        db,
        req.params.id,
        req.user.id
    );

    if (!plan) {
        return notFound(res);
    }

    if (plan.status !== "PLANNED") {
        return res.status(409).json({
            error: "Only planned observations can be edited."
        });
    }

    const validation = validatePlan({
        ...plan,
        ...req.body
    });

    if (validation.error) {
        return res.status(400).json(validation);
    }

    const data = validation.value;

    const duplicate = db.prepare(`
        SELECT id
        FROM observation_plans
        WHERE user_id = ?
          AND constellation_id = ?
          AND planned_at = ?
          AND location = ?
          AND id != ?
    `).get(
        req.user.id,
        data.constellation_id,
        data.planned_at,
        data.location,
        plan.id
    );

    if (duplicate) {
        return duplicateError(res);
    }

    db.prepare(`
        UPDATE observation_plans
        SET constellation_id = ?,
            planned_at = ?,
            location = ?,
            memo = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND user_id = ?
          AND status = 'PLANNED'
    `).run(
        data.constellation_id,
        data.planned_at,
        data.location,
        data.memo,
        plan.id,
        req.user.id
    );

    res.json({
        plan: findPlan(db, plan.id, req.user.id)
    });
});

// 관측 계획 삭제
router.delete("/:id", (req, res) => {
    const db = req.app.locals.db;

    const result = db.prepare(`
        DELETE FROM observation_plans
        WHERE id = ? AND user_id = ?
    `).run(
        req.params.id,
        req.user.id
    );

    if (result.changes === 0) {
        return notFound(res);
    }

    res.status(204).end();
});

// 관측 취소
router.patch("/:id/cancel", (req, res) => {
    const db = req.app.locals.db;

    const plan = findPlan(
        db,
        req.params.id,
        req.user.id
    );

    if (!plan) {
        return notFound(res);
    }

    if (plan.status !== "PLANNED") {
        return res.status(409).json({
            error: "Invalid status transition."
        });
    }

    db.prepare(`
        UPDATE observation_plans
        SET status = 'CANCELLED',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND user_id = ?
          AND status = 'PLANNED'
    `).run(plan.id, req.user.id);

    res.json({
        plan: findPlan(db, plan.id, req.user.id)
    });
});

// 관측 완료 및 관측 기록 생성
router.post("/:id/complete", (req, res, next) => {
    const db = req.app.locals.db;

    const plan = findPlan(
        db,
        req.params.id,
        req.user.id
    );

    if (!plan) {
        return notFound(res);
    }

    if (plan.status !== "PLANNED") {
        return res.status(409).json({
            error: "Invalid status transition."
        });
    }

    const validation = validateRecord(req.body);

    if (validation.error) {
        return res.status(400).json(validation);
    }

    const data = validation.value;

    let transactionStarted = false;

    try {
        db.exec("BEGIN IMMEDIATE");
        transactionStarted = true;

        const updated = db.prepare(`
            UPDATE observation_plans
            SET status = 'COMPLETED',
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
              AND user_id = ?
              AND status = 'PLANNED'
        `).run(plan.id, req.user.id);

        if (updated.changes !== 1) {
            db.exec("ROLLBACK");
            transactionStarted = false;

            return res.status(409).json({
                error: "Invalid status transition."
            });
        }

        const result = db.prepare(`
            INSERT INTO observation_records (
                plan_id,
                observed_at,
                weather,
                visibility,
                notes
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            plan.id,
            data.observed_at,
            data.weather,
            data.visibility,
            data.notes
        );

        const record = db.prepare(`
            SELECT *
            FROM observation_records
            WHERE id = ?
        `).get(Number(result.lastInsertRowid));

        const completedPlan = findPlan(
            db,
            plan.id,
            req.user.id
        );

        db.exec("COMMIT");
        transactionStarted = false;

        res.status(201).json({
            plan: completedPlan,
            record
        });

    } catch (error) {
        if (transactionStarted) {
            db.exec("ROLLBACK");
        }

        next(error);
    }
});

export default router;