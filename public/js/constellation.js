import {
    equatorialToCartesian
} from "./astronomy.js";

export function buildConstellationVertices(
    stars,
    constellations
) {
    const starMap = new Map();

    for (const star of stars) {
        if (star.hip !== null) {
            starMap.set(star.hip, star);
        }
    }

    const vertices = [];

    for (const constellation of constellations) {
        for (const [hipA, hipB] of constellation.segments) {
            const starA = starMap.get(hipA);
            const starB = starMap.get(hipB);

            if (!starA || !starB) {
                console.warn(
                    "Missing constellation star:",
                    hipA, hipB
                );
                continue;
            }

            const positionA = equatorialToCartesian(
                starA.ra, starA.dec
            );

            const positionB = equatorialToCartesian(
                starB.ra, starB.dec
            );

            vertices.push(
                ...positionA,
                ...positionB
            );
        }
    }

    return new Float32Array(vertices);
}