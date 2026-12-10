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