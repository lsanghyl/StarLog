export function degToRad(degrees) {
    return degrees * Math.PI / 180;
}

export function equatorialToCartesian(ra, dec, radius = 100) {
    const alpha = degToRad(ra);
    const delta = degToRad(dec);

    return [
        radius * Math.cos(delta) * Math.cos(alpha),
        radius * Math.sin(delta),
        -radius * Math.cos(delta) * Math.sin(alpha)
    ];
}

export function magnitudeToBrightness(magnitude) {
    return Math.pow(10, -0.4 * magnitude);
}

// 색지수(B-V)를 이용한 근사 색상
export function colorIndexToRGB(ci) {
    if (ci === null || !Number.isFinite(ci)) {
        return [1.0, 1.0, 1.0];
    }

    const stops = [
        [-0.4, [0.60, 0.73, 1.00]],
        [ 0.0, [0.80, 0.87, 1.00]],
        [ 0.4, [1.00, 0.98, 0.94]],
        [ 0.65, [1.00, 0.91, 0.76]],
        [ 1.0, [1.00, 0.77, 0.53]],
        [ 2.0, [1.00, 0.48, 0.28]]
    ];

    if (ci <= stops[0][0]) {
        return stops[0][1];
    }

    for (let i = 1; i < stops.length; i++) {
        if (ci <= stops[i][0]) {
            const [a, c1] = stops[i - 1];
            const [b, c2] = stops[i];
            const t = (ci - a) / (b - a);

            return c1.map((v, j) =>
                v + (c2[j] - v) * t
            );
        }
    }

    return stops[stops.length - 1][1];
}

// 날짜를 Julian Date로 변환
export function getJulianDate(date) {
    return date.getTime() / 86400000 + 2440587.5;
}

// Greenwich Mean Sidereal Time
export function getGMST(date) {
    const jd = getJulianDate(date);
    const d = jd - 2451545.0;
    const t = d / 36525.0;

    const gmst =
        280.46061837 +
        360.98564736629 * d +
        0.000387933 * t * t -
        t * t * t / 38710000;

    return ((gmst % 360) + 360) % 360;
}

// Local Sidereal Time
export function getLST(date, longitude) {
    const lst = getGMST(date) + longitude;

    return ((lst % 360) + 360) % 360;
}

// 적도 좌표계 → 관측자 기준 지평 좌표계
export function getObserverMatrix(
    latitude,
    longitude,
    date
) {
    const phi = degToRad(latitude);
    const theta = degToRad(
        getLST(date, longitude)
    );

    const sp = Math.sin(phi);
    const cp = Math.cos(phi);
    const st = Math.sin(theta);
    const ct = Math.cos(theta);

    // X: East, Y: Up, -Z: North
    return new Float32Array([
        -st, cp * ct, sp * ct, 0,
        0, sp, -cp, 0,
        -ct, -cp * st, -sp * st, 0,
        0, 0, 0, 1
    ]);
}

// 고도·방위각 → 지평 좌표계의 3차원 좌표
export function horizontalToCartesian(
    altitude,
    azimuth,
    radius = 100
) {
    const h = degToRad(altitude);
    const a = degToRad(azimuth);

    return [
        radius * Math.cos(h) * Math.sin(a),
        radius * Math.sin(h),
        -radius * Math.cos(h) * Math.cos(a)
    ];
}

// 지평 좌표계의 3차원 좌표 → 고도·방위각
export function cartesianToHorizontal(position) {
    const [x, y, z] = position;
    const radius = Math.hypot(x, y, z);

    if (radius === 0) return null;

    const altitude = Math.asin(
        Math.max(-1, Math.min(1, y / radius))
    ) * 180 / Math.PI;

    const angle =
        Math.atan2(x, -z) * 180 / Math.PI;

    const azimuth = ((angle % 360) + 360) % 360;

    return {
        altitude,
        azimuth
    };
}