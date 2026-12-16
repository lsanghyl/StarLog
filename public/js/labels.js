import {
    equatorialToCartesian
} from "./astronomy.js";

function multiplyMatrixVector(matrix, vector) {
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

export class ConstellationLabels {
    constructor(canvas, stars, constellations) {
        this.canvas = canvas;
        this.visible = true;
        this.labels = [];

        this.container = document.createElement("div");
        this.container.id = "constellationLabels";

        document.body.appendChild(this.container);

        const starMap = new Map(
            stars
                .filter(star => star.hip !== null)
                .map(star => [star.hip, star])
        );

        for (const constellation of constellations) {
            const hips = new Set(
                constellation.segments.flat()
            );

            const center = [0, 0, 0];
            let count = 0;

            for (const hip of hips) {
                const star = starMap.get(hip);

                if (!star) continue;

                const position = equatorialToCartesian(
                    star.ra, star.dec
                );

                center[0] += position[0];
                center[1] += position[1];
                center[2] += position[2];

                count++;
            }

            if (count === 0) continue;

            const position = center.map(
                value => value / count
            );

            const element = document.createElement("div");
            element.className = "constellation-label";

            const korean = document.createElement("span");
            korean.className = "label-ko";
            korean.textContent = constellation.nameKo;

            const english = document.createElement("span");
            english.className = "label-en";
            english.textContent = constellation.name;

            element.append(korean, english);
            this.container.appendChild(element);

            this.labels.push({
                id: constellation.id,
                position,
                element
            });
        }
    }

    update(camera, horizon = null) {
        const rect = this.canvas.getBoundingClientRect();

        const aspect =
            this.canvas.width / this.canvas.height;

        const view = camera.getViewMatrix();
        const projection =
            camera.getProjectionMatrix(aspect);

        for (const label of this.labels) {
            if (!this.visible) {
                label.element.style.display = "none";
                continue;
            }

            // 지평선 아래의 별자리 이름 숨김
            if (horizon?.showGround) {
                const position = camera.transformPosition(
                    label.position
                );

                if (position[1] < 0) {
                    label.element.style.display = "none";
                    continue;
                }
            }

            const viewPosition = multiplyMatrixVector(
                view,
                [...label.position, 1]
            );

            const clip = multiplyMatrixVector(
                projection,
                viewPosition
            );

            if (clip[3] <= 0) {
                label.element.style.display = "none";
                continue;
            }

            const ndcX = clip[0] / clip[3];
            const ndcY = clip[1] / clip[3];
            const ndcZ = clip[2] / clip[3];

            if (
                Math.abs(ndcX) > 1 ||
                Math.abs(ndcY) > 1 ||
                Math.abs(ndcZ) > 1
            ) {
                label.element.style.display = "none";
                continue;
            }

            const screenX =
                rect.left +
                (ndcX + 1) * rect.width / 2;

            const screenY =
                rect.top +
                (1 - ndcY) * rect.height / 2;

            label.element.style.display = "flex";
            label.element.style.left = `${screenX}px`;
            label.element.style.top = `${screenY}px`;
        }
    }
}