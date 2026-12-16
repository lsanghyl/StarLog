const constellationIds = new Set([
    "Ari", "Tau", "Gem", "Cnc",
    "Leo", "Vir", "Lib", "Sco",
    "Sgr", "Cap", "Aqr", "Psc"
]);

export const statuses = new Set([
    "PLANNED",
    "COMPLETED",
    "CANCELLED"
]);

function normalizeDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)
    ) {
        return null;
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return null;
    }

    return date.toISOString();
}

export function validatePlan(body = {}) {
    const {
        constellation_id,
        planned_at,
        location,
        memo = ""
    } = body ?? {};

    if (!constellationIds.has(constellation_id)) {
        return { error: "Invalid constellation." };
    }

    const date = normalizeDate(planned_at);

    if (!date) {
        return { error: "Invalid planned date." };
    }

    if (
        typeof location !== "string" ||
        !location.trim() ||
        location.trim().length > 200
    ) {
        return { error: "Invalid location." };
    }

    if (
        typeof memo !== "string" ||
        memo.length > 2000
    ) {
        return { error: "Invalid memo." };
    }

    return {
        value: {
            constellation_id,
            planned_at: date,
            location: location.trim(),
            memo: memo.trim()
        }
    };
}

export function validateRecord(body = {}) {
    const {
        observed_at,
        weather = "",
        visibility,
        notes = ""
    } = body ?? {};

    const date = normalizeDate(observed_at);

    if (!date) {
        return { error: "Invalid observation date." };
    }

    if (
        !Number.isInteger(visibility) ||
        visibility < 1 ||
        visibility > 5
    ) {
        return {
            error: "Visibility must be between 1 and 5."
        };
    }

    if (
        typeof weather !== "string" ||
        weather.length > 100
    ) {
        return { error: "Invalid weather." };
    }

    if (
        typeof notes !== "string" ||
        notes.length > 5000
    ) {
        return { error: "Invalid notes." };
    }

    return {
        value: {
            observed_at: date,
            weather: weather.trim(),
            visibility,
            notes: notes.trim()
        }
    };
}