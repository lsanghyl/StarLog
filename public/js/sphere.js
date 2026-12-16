export function createSphere(latitudeBands = 64, longitudeBands = 64) {
    const positions = [];
    const normals = [];
    const tangents = [];
    const bitangents = [];
    const texCoords = [];
    const indices = [];

    for (let lat = 0; lat <= latitudeBands; lat++) {
        const theta = lat * Math.PI / latitudeBands;

        const sinTheta = Math.sin(theta);
        const cosTheta = Math.cos(theta);

        for (let lon = 0; lon <= longitudeBands; lon++) {
            const phi = lon * 2 * Math.PI / longitudeBands;

            const sinPhi = Math.sin(phi);
            const cosPhi = Math.cos(phi);

            const x = sinTheta * cosPhi;
            const y = cosTheta;
            const z = sinTheta * sinPhi;

            positions.push(x, y, z);
            normals.push(x, y, z);

            // Tangent: U 증가 방향
            tangents.push(
                sinPhi,
                0,
                -cosPhi
            );

            // Bitangent: V 증가 방향
            bitangents.push(
                -cosTheta * cosPhi,
                sinTheta,
                -cosTheta * sinPhi
            );

            const u = 1 - lon / longitudeBands;
            const v = 1 - lat / latitudeBands;

            texCoords.push(u, v);
        }
    }

    for (let lat = 0; lat < latitudeBands; lat++) {
        for (let lon = 0; lon < longitudeBands; lon++) {
            const first =
                lat * (longitudeBands + 1) + lon;

            const second =
                first + longitudeBands + 1;

            indices.push(
                first,
                first + 1,
                second
            );

            indices.push(
                second,
                first + 1,
                second + 1
            );
        }
    }

    return {
        positions: new Float32Array(positions),
        normals: new Float32Array(normals),
        tangents: new Float32Array(tangents),
        bitangents: new Float32Array(bitangents),
        texCoords: new Float32Array(texCoords),
        indices: new Uint16Array(indices)
    };
}