import {
    horizontalToCartesian
} from "./astronomy.js";

import {
    projectToScreen
} from "./projection.js";

export class HorizonLabels {
    constructor(canvas, horizon) {
        this.canvas = canvas;
        this.horizon = horizon;

        this.labels = [];

        this.container = document.createElement("div");
        this.container.id = "horizonLabels";

        document.body.appendChild(this.container);

        this.createLabels();
    }

    addLabel(text, altitude, azimuth, type) {
        const element = document.createElement("div");

        element.className =
            `horizon-label ${type}`;

        element.textContent = text;

        this.container.appendChild(element);

        this.labels.push({
            position: horizontalToCartesian(
                altitude, azimuth, 95
            ),
            element,
            type
        });
    }

    createLabels() {
        // 동서남북 방향
        this.addLabel("N · 북", 0, 0, "direction");
        this.addLabel("E · 동", 0, 90, "direction");
        this.addLabel("S · 남", 0, 180, "direction");
        this.addLabel("W · 서", 0, 270, "direction");

        // 방위각 라벨
        for (let az = 0; az < 360; az += 30) {
            if (az % 90 === 0) continue;

            this.addLabel(
                `${az}°`,
                0,
                az,
                "azimuth"
            );
        }

        // 고도 라벨
        for (let az = 0; az < 360; az += 90) {
            for (let alt = 15; alt < 90; alt += 15) {
                this.addLabel(
                    `${alt}°`,
                    alt,
                    az,
                    "altitude"
                );
            }
        }

        this.addLabel(
            "Zenith · 90°",
            90,
            0,
            "altitude"
        );
    }

    setEnabled(enabled) {
        this.container.hidden = !enabled;
    }

    update(camera) {
        const rect = this.canvas.getBoundingClientRect();

        const aspect =
            this.canvas.width / this.canvas.height;

        const view = camera.getCameraRotationMatrix();

        const projection =
            camera.getProjectionMatrix(aspect);

        for (const label of this.labels) {
            const visible =
                label.type === "direction"
                    ? this.horizon.showHorizon
                    : this.horizon.showGrid;

            if (!visible) {
                label.element.hidden = true;
                continue;
            }

            const screen = projectToScreen(
                label.position,
                view,
                projection,
                rect
            );

            if (!screen) {
                label.element.hidden = true;
                continue;
            }

            label.element.hidden = false;

            label.element.style.left =
                `${screen.x}px`;

            label.element.style.top =
                `${screen.y}px`;
        }
    }
}