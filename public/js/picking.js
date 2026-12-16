import {
    equatorialToCartesian,
    cartesianToHorizontal
} from "./astronomy.js";

import {
    projectToScreen
} from "./projection.js";

export class StarPicking {
    constructor(canvas, camera, stars, horizon = null) {
        this.canvas = canvas;
        this.camera = camera;
        this.horizon = horizon;
        this.enabled = true;

        this.selected = null;
        this.pointerStart = null;

        this.pickRadius = 12;
        this.dragThreshold = 5;

        // 별의 3차원 위치를 미리 계산
        this.stars = stars.map(star => ({
            ...star,
            position: equatorialToCartesian(
                star.ra, star.dec
            )
        }));

        this.createUI();
        this.bindEvents();
    }

    createUI() {
        this.marker = document.createElement("div");
        this.marker.id = "starSelectionMarker";
        this.marker.hidden = true;

        this.marker.innerHTML = `
            <span class="marker-top"></span>
            <span class="marker-bottom"></span>
            <span class="marker-left"></span>
            <span class="marker-right"></span>
        `;

        document.body.appendChild(this.marker);

        this.panel = document.createElement("div");
        this.panel.id = "starInfoPanel";
        this.panel.hidden = true;

        this.panel.innerHTML = `
            <div class="star-info-header">
                <span>SELECTED STAR</span>
                <button id="closeStarInfo" type="button"
                    aria-label="별 선택 해제">×</button>
            </div>

            <h2 id="selectedStarName"></h2>

            <div id="selectedStarDetails"></div>

            <button id="focusStarButton" type="button">
                선택한 별로 이동
            </button>
        `;

        document.body.appendChild(this.panel);

        this.nameElement = this.panel.querySelector(
            "#selectedStarName"
        );

        this.detailsElement = this.panel.querySelector(
            "#selectedStarDetails"
        );

        this.panel.querySelector("#closeStarInfo")
            .addEventListener("click", () => {
                this.clearSelection();
            });

        const focusButton = this.panel.querySelector(
            "#focusStarButton"
        );

        focusButton.addEventListener("pointerdown", (e) => {
            e.stopPropagation();
        });

        focusButton.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();

            if (!this.selected || !this.enabled) return;

            this.camera.focusOn(
                this.selected.position,
                20,
                1200
            );
        });
    }

    bindEvents() {
        this.canvas.addEventListener("pointerdown", e => {
            if (!this.enabled || e.button !== 0) return;

            this.pointerStart = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                moved: false
            };
        });

        this.canvas.addEventListener("pointermove", e => {
            const start = this.pointerStart;

            if (!start || start.id !== e.pointerId) return;

            const distance = Math.hypot(
                e.clientX - start.x,
                e.clientY - start.y
            );

            if (distance > this.dragThreshold) {
                start.moved = true;
            }
        });

        this.canvas.addEventListener("pointerup", e => {
            const start = this.pointerStart;

            if (!start || start.id !== e.pointerId) return;

            this.pointerStart = null;

            if (!this.enabled) return;

            const distance = Math.hypot(
                e.clientX - start.x,
                e.clientY - start.y
            );

            // 드래그와 클릭 구분
            if (start.moved || distance > this.dragThreshold) {
                return;
            }

            this.pick(e.clientX, e.clientY);
        });

        this.canvas.addEventListener("pointercancel", () => {
            this.pointerStart = null;
        });

        window.addEventListener("keydown", e => {
            if (e.code === "Escape" && this.enabled) {
                this.clearSelection();
            }
        });
    }

    isBelowHorizon(position) {
        if (!this.horizon?.showGround) {
            return false;
        }

        const horizontal =
            this.camera.transformPosition(position);

        return horizontal[1] < 0;
    }

    pick(mouseX, mouseY) {
        const rect = this.canvas.getBoundingClientRect();

        const aspect =
            this.canvas.width / this.canvas.height;

        const view = this.camera.getViewMatrix();

        const projection =
            this.camera.getProjectionMatrix(aspect);

        let nearest = null;
        let minDistance = this.pickRadius;

        for (const star of this.stars) {
            if (this.isBelowHorizon(star.position)) {
                continue;
            }

            const screen = projectToScreen(
                star.position,
                view,
                projection,
                rect
            );

            if (!screen) continue;

            const distance = Math.hypot(
                screen.x - mouseX,
                screen.y - mouseY
            );

            if (distance < minDistance) {
                nearest = star;
                minDistance = distance;
            }
        }

        if (nearest) {
            this.select(nearest);
        } else {
            this.clearSelection();
        }
    }

    select(star) {
        this.selected = star;

        this.nameElement.textContent =
            star.name ||
            (star.hip ? `HIP ${star.hip}` : `HYG ${star.id}`);

        const details = [
            ["HYG ID", star.id],
            ["HIP", star.hip ?? "—"],
            ["적경 (RA)", `${star.ra.toFixed(4)}°`],
            ["적위 (Dec)", `${star.dec.toFixed(4)}°`],
            ["고도 (Alt)", "—"],
            ["방위각 (Az)", "—"],
            ["겉보기 등급", star.mag.toFixed(2)],
            ["색지수 (B-V)", star.ci?.toFixed(3) ?? "—"],
            ["별자리", star.con || "—"]
        ];

        this.detailsElement.replaceChildren();

        for (const [label, value] of details) {
            const row = document.createElement("div");
            row.className = "star-info-row";

            const key = document.createElement("span");
            key.textContent = label;

            const val = document.createElement("strong");
            val.textContent = value;

            if (label === "고도 (Alt)") {
                this.altitudeElement = val;
            }

            if (label === "방위각 (Az)") {
                this.azimuthElement = val;
            }

            row.append(key, val);
            this.detailsElement.appendChild(row);
        }

        this.panel.hidden = false;

        this.update();
    }

    clearSelection() {
        this.selected = null;
        this.marker.hidden = true;
        this.panel.hidden = true;
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        this.pointerStart = null;

        if (!enabled) {
            this.marker.hidden = true;
            this.panel.hidden = true;
        } else if (this.selected) {
            this.panel.hidden = false;
            this.update();
        }
    }

    update() {
        if (!this.enabled || !this.selected) {
            this.marker.hidden = true;
            return;
        }

        const horizontalPosition =
            this.camera.transformPosition(
                this.selected.position
            );

        const horizontal = cartesianToHorizontal(
            horizontalPosition
        );

        if (horizontal) {
            this.altitudeElement.textContent =
                `${horizontal.altitude.toFixed(2)}°`;

            this.azimuthElement.textContent =
                `${horizontal.azimuth.toFixed(2)}°`;
        }

        // 지면 아래에서는 선택 마커 숨김
        if (this.isBelowHorizon(this.selected.position)) {
            this.marker.hidden = true;
            return;
        }

        const rect = this.canvas.getBoundingClientRect();

        const aspect =
            this.canvas.width / this.canvas.height;

        const screen = projectToScreen(
            this.selected.position,
            this.camera.getViewMatrix(),
            this.camera.getProjectionMatrix(aspect),
            rect
        );

        if (!screen) {
            this.marker.hidden = true;
            return;
        }

        this.marker.hidden = false;

        this.marker.style.left = `${screen.x}px`;
        this.marker.style.top = `${screen.y}px`;
    }
}