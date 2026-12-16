export function multiplyMatrixVector(matrix, vector) {
    const [x, y, z, w] = vector;

    return [
        matrix[0] * x + matrix[4] * y +
        matrix[8] * z + matrix[12] * w,

        matrix[1] * x + matrix[5] * y +
        matrix[9] * z + matrix[13] * w,

        matrix[2] * x + matrix[6] * y +
        matrix[10] * z + matrix[14] * w,

        matrix[3] * x + matrix[7] * y +
        matrix[11] * z + matrix[15] * w
    ];
}

export function projectToScreen(
    position, view, projection, rect
) {
    const viewPosition = multiplyMatrixVector(
        view, [...position, 1]
    );

    const clip = multiplyMatrixVector(
        projection, viewPosition
    );

    if (clip[3] <= 0) return null;

    const x = clip[0] / clip[3];
    const y = clip[1] / clip[3];
    const z = clip[2] / clip[3];

    if (
        Math.abs(x) > 1 ||
        Math.abs(y) > 1 ||
        Math.abs(z) > 1
    ) {
        return null;
    }

    return {
        x: rect.left + (x + 1) * rect.width / 2,
        y: rect.top + (1 - y) * rect.height / 2
    };
}