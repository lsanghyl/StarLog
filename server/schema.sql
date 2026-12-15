CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    nickname TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS observation_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER NOT NULL,

    constellation_id TEXT NOT NULL
        CHECK (
            constellation_id IN (
                'Ari', 'Tau', 'Gem', 'Cnc',
                'Leo', 'Vir', 'Lib', 'Sco',
                'Sgr', 'Cap', 'Aqr', 'Psc'
            )
        ),

    planned_at TEXT NOT NULL,
    location TEXT NOT NULL,
    memo TEXT NOT NULL DEFAULT '',

    status TEXT NOT NULL DEFAULT 'PLANNED'
        CHECK (
            status IN (
                'PLANNED',
                'COMPLETED',
                'CANCELLED'
            )
        ),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    UNIQUE (
        user_id,
        constellation_id,
        planned_at,
        location
    )
);

CREATE TABLE IF NOT EXISTS observation_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    plan_id INTEGER NOT NULL UNIQUE,

    observed_at TEXT NOT NULL,
    weather TEXT NOT NULL DEFAULT '',

    visibility INTEGER NOT NULL
        CHECK (visibility BETWEEN 1 AND 5),

    notes TEXT NOT NULL DEFAULT '',

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (plan_id)
        REFERENCES observation_plans(id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_plans_user_status
ON observation_plans(user_id, status);

CREATE INDEX IF NOT EXISTS idx_plans_date
ON observation_plans(planned_at);