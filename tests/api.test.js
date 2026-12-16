import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcryptjs";

import { createApp } from "../server/app.js";
import { createDatabase } from "../server/db.js";

let db;
let app;

let tokenA;
let tokenB;
let adminToken;

let userAId;
let planId;
let recordId;
let cancelPlanId;
let rollbackPlanId;

const userA = {
    email: "observer-a@test.local",
    nickname: "Observer A",
    password: "StarLogTest123!"
};

const userB = {
    email: "observer-b@test.local",
    nickname: "Observer B",
    password: "StarLogTest123!"
};

const planData = {
    constellation_id: "Ari",
    planned_at: "2026-12-17T12:00:00.000Z",
    location: "전주 천문대",
    memo: "양자리 관측 계획"
};

const recordData = {
    observed_at: "2026-12-17T12:30:00.000Z",
    weather: "맑음",
    visibility: 4,
    notes: "별자리 관측 성공"
};

function auth(req, token = tokenA) {
    return req.set("Authorization", `Bearer ${token}`);
}

before(() => {
    db = createDatabase(":memory:");
    app = createApp(db);
});

after(() => {
    db.close();
});

// ========================================
// 1. 서버 기본 기능
// ========================================

test("T01 - Health check", async () => {
    const res = await request(app).get("/api/health");

    assert.equal(res.status, 200);
    assert.equal(res.body.service, "StarLog");
    assert.equal(res.body.database, "connected");
});

test("T02 - Reject unauthenticated access", async () => {
    const res = await request(app).get("/api/me");

    assert.equal(res.status, 401);
});

test("T03 - Unknown API endpoint", async () => {
    const res = await request(app).get("/api/unknown");

    assert.equal(res.status, 404);
});

// ========================================
// 2. 회원가입 및 인증
// ========================================

test("T04 - Register user A", async () => {
    const res = await request(app)
        .post("/api/auth/register")
        .send(userA);

    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, userA.email);
    assert.equal(res.body.user.role, "user");

    userAId = res.body.user.id;
});

test("T05 - Reject duplicate registration", async () => {
    const res = await request(app)
        .post("/api/auth/register")
        .send(userA);

    assert.equal(res.status, 409);
});

test("T06 - Password is securely hashed", async () => {
    const user = db.prepare(`
        SELECT password_hash
        FROM users
        WHERE id = ?
    `).get(userAId);

    assert.notEqual(user.password_hash, userA.password);

    assert.equal(
        await bcrypt.compare(
            userA.password,
            user.password_hash
        ),
        true
    );
});

test("T07 - Login user A", async () => {
    const res = await request(app)
        .post("/api/auth/login")
        .send({
            email: userA.email,
            password: userA.password
        });

    assert.equal(res.status, 200);
    assert.ok(res.body.token);

    tokenA = res.body.token;
});

test("T08 - Reject incorrect password", async () => {
    const res = await request(app)
        .post("/api/auth/login")
        .send({
            email: userA.email,
            password: "WrongPassword123!"
        });

    assert.equal(res.status, 401);
});

test("T09 - Get authenticated user", async () => {
    const res = await auth(
        request(app).get("/api/me")
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.user.id, userAId);
});

test("T10 - Reject tampered JWT", async () => {
    const parts = tokenA.split(".");

    parts[2] =
        (parts[2][0] === "A" ? "B" : "A")
        + parts[2].slice(1);

    const res = await auth(
        request(app).get("/api/me"),
        parts.join(".")
    );

    assert.equal(res.status, 401);
});

test("T11 - Reject non-admin access", async () => {
    const res = await auth(
        request(app).get("/api/admin/check")
    );

    assert.equal(res.status, 403);
});

test("T12 - Register and login user B", async () => {
    const registered = await request(app)
        .post("/api/auth/register")
        .send(userB);

    assert.equal(registered.status, 201);

    const loggedIn = await request(app)
        .post("/api/auth/login")
        .send({
            email: userB.email,
            password: userB.password
        });

    assert.equal(loggedIn.status, 200);

    tokenB = loggedIn.body.token;
});

test("T13 - Allow administrator access", async () => {
    const admin = {
        email: "admin@test.local",
        nickname: "Administrator",
        password: "StarLogAdmin123!"
    };

    const registered = await request(app)
        .post("/api/auth/register")
        .send(admin);

    assert.equal(registered.status, 201);

    db.prepare(`
        UPDATE users
        SET role = 'admin'
        WHERE id = ?
    `).run(registered.body.user.id);

    const loggedIn = await request(app)
        .post("/api/auth/login")
        .send({
            email: admin.email,
            password: admin.password
        });

    assert.equal(loggedIn.status, 200);

    adminToken = loggedIn.body.token;

    const res = await auth(
        request(app).get("/api/admin/check"),
        adminToken
    );

    assert.equal(res.status, 200);
});

// ========================================
// 3. 관측 계획 CRUD 및 입력값 검증
// ========================================

test("T14 - Create observation plan", async () => {
    const res = await auth(
        request(app).post("/api/plans")
    ).send(planData);

    assert.equal(res.status, 201);
    assert.equal(res.body.plan.status, "PLANNED");
    assert.equal(res.body.plan.user_id, userAId);

    planId = res.body.plan.id;
});

test("T15 - Reject invalid constellation", async () => {
    const res = await auth(
        request(app).post("/api/plans")
    ).send({
        ...planData,
        constellation_id: "Invalid"
    });

    assert.equal(res.status, 400);
});

test("T16 - Reject duplicate observation plan", async () => {
    const res = await auth(
        request(app).post("/api/plans")
    ).send(planData);

    assert.equal(res.status, 409);
});

test("T17 - List own observation plans", async () => {
    const res = await auth(
        request(app).get("/api/plans")
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.plans[0].id, planId);
});

test("T18 - Get observation plan details", async () => {
    const res = await auth(
        request(app).get(`/api/plans/${planId}`)
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.plan.id, planId);
    assert.equal(res.body.record, null);
});

test("T19 - Update observation plan", async () => {
    const res = await auth(
        request(app).patch(`/api/plans/${planId}`)
    ).send({
        location: "전북대학교"
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.plan.location, "전북대학교");
});

// ========================================
// 4. 사용자별 접근 권한
// ========================================

test("T20 - Isolate observation plan lists", async () => {
    const res = await auth(
        request(app).get("/api/plans"),
        tokenB
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 0);
});

test("T21 - Reject access to another user's plan", async () => {
    const res = await auth(
        request(app).get(`/api/plans/${planId}`),
        tokenB
    );

    assert.equal(res.status, 404);
});

test("T22 - Reject modification of another user's plan", async () => {
    const res = await auth(
        request(app).patch(`/api/plans/${planId}`),
        tokenB
    ).send({
        location: "Unauthorized modification"
    });

    assert.equal(res.status, 404);
});

test("T23 - Reject deletion of another user's plan", async () => {
    const res = await auth(
        request(app).delete(`/api/plans/${planId}`),
        tokenB
    );

    assert.equal(res.status, 404);
});

// ========================================
// 5. 관측 완료 및 상태 전이
// ========================================

test("T24 - Reject invalid observation visibility", async () => {
    const res = await auth(
        request(app).post(`/api/plans/${planId}/complete`)
    ).send({
        ...recordData,
        visibility: 6
    });

    assert.equal(res.status, 400);

    const plan = db.prepare(`
        SELECT status
        FROM observation_plans
        WHERE id = ?
    `).get(planId);

    assert.equal(plan.status, "PLANNED");
});

test("T25 - Complete plan and create observation record", async () => {
    const res = await auth(
        request(app).post(`/api/plans/${planId}/complete`)
    ).send(recordData);

    assert.equal(res.status, 201);
    assert.equal(res.body.plan.status, "COMPLETED");
    assert.equal(res.body.record.plan_id, planId);

    recordId = res.body.record.id;
});

test("T26 - Reject repeated completion", async () => {
    const res = await auth(
        request(app).post(`/api/plans/${planId}/complete`)
    ).send(recordData);

    assert.equal(res.status, 409);
});

test("T27 - Reject modification of completed plan", async () => {
    const res = await auth(
        request(app).patch(`/api/plans/${planId}`)
    ).send({
        location: "변경된 장소"
    });

    assert.equal(res.status, 409);
});

test("T28 - Cancel observation plan", async () => {
    const created = await auth(
        request(app).post("/api/plans")
    ).send({
        ...planData,
        constellation_id: "Tau"
    });

    assert.equal(created.status, 201);

    cancelPlanId = created.body.plan.id;

    const res = await auth(
        request(app).patch(`/api/plans/${cancelPlanId}/cancel`)
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.plan.status, "CANCELLED");
});

test("T29 - Reject completion of cancelled plan", async () => {
    const res = await auth(
        request(app).post(`/api/plans/${cancelPlanId}/complete`)
    ).send(recordData);

    assert.equal(res.status, 409);
});

// ========================================
// 6. 관측 기록 관리
// ========================================

test("T30 - List observation records", async () => {
    const res = await auth(
        request(app).get("/api/records")
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.records[0].id, recordId);
});

test("T31 - Update observation record", async () => {
    const res = await auth(
        request(app).patch(`/api/records/${recordId}`)
    ).send({
        visibility: 5,
        notes: "관측 결과 수정"
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.record.visibility, 5);
    assert.equal(res.body.record.notes, "관측 결과 수정");
});

test("T32 - Protect another user's observation record", async () => {
    const read = await auth(
        request(app).get(`/api/records/${recordId}`),
        tokenB
    );

    assert.equal(read.status, 404);

    const update = await auth(
        request(app).patch(`/api/records/${recordId}`),
        tokenB
    ).send({
        visibility: 1
    });

    assert.equal(update.status, 404);
});

// ========================================
// 7. 데이터 일관성 및 트랜잭션
// ========================================

test("T33 - Delete plan and cascade observation record", async () => {
    const res = await auth(
        request(app).delete(`/api/plans/${planId}`)
    );

    assert.equal(res.status, 204);

    const record = db.prepare(`
        SELECT id
        FROM observation_records
        WHERE id = ?
    `).get(recordId);

    assert.equal(record, undefined);

    const detail = await auth(
        request(app).get(`/api/plans/${planId}`)
    );

    assert.equal(detail.status, 404);
});

test("T34 - Rollback failed observation transaction", async () => {
    const created = await auth(
        request(app).post("/api/plans")
    ).send({
        ...planData,
        constellation_id: "Gem"
    });

    assert.equal(created.status, 201);

    rollbackPlanId = created.body.plan.id;

    // 기록 저장 실패 상황을 인위적으로 생성
    db.exec(`
        CREATE TRIGGER test_record_failure
        BEFORE INSERT ON observation_records
        BEGIN
            SELECT RAISE(ABORT, 'Forced test failure');
        END;
    `);

    try {
        const res = await auth(
            request(app).post(
                `/api/plans/${rollbackPlanId}/complete`
            )
        ).send(recordData);

        assert.equal(res.status, 500);

        const plan = db.prepare(`
            SELECT status
            FROM observation_plans
            WHERE id = ?
        `).get(rollbackPlanId);

        assert.equal(plan.status, "PLANNED");

        const record = db.prepare(`
            SELECT id
            FROM observation_records
            WHERE plan_id = ?
        `).get(rollbackPlanId);

        assert.equal(record, undefined);

    } finally {
        db.exec("DROP TRIGGER IF EXISTS test_record_failure");
    }
});

test("T35 - Complete observation after rollback recovery", async () => {
    const res = await auth(
        request(app).post(
            `/api/plans/${rollbackPlanId}/complete`
        )
    ).send(recordData);

    assert.equal(res.status, 201);
    assert.equal(res.body.plan.status, "COMPLETED");
    assert.equal(res.body.record.plan_id, rollbackPlanId);
});