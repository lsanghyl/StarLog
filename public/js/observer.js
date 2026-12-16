import { getObserverMatrix } from "./astronomy.js";

export class Observer {
    constructor(camera) {
        this.camera = camera;

        this.latitude = 35.82;
        this.longitude = 127.15;

        this.date = new Date();
        this.speed = 1;

        this.enabled = true;
        this.running = true;

        this.createUI();
        this.applyMatrix();
        this.syncDateInput();
    }

    createUI() {
        this.panel = document.createElement("div");
        this.panel.id = "observerPanel";

        this.panel.innerHTML = `
            <div class="observer-title">
                OBSERVER SETTINGS
            </div>

            <div class="observer-coordinates">
                <label>
                    위도 (°)
                    <input id="observerLatitude"
                        type="number"
                        min="-90"
                        max="90"
                        step="0.01"
                        value="35.82">
                </label>

                <label>
                    경도 (°)
                    <input id="observerLongitude"
                        type="number"
                        min="-180"
                        max="180"
                        step="0.01"
                        value="127.15">
                </label>
            </div>

            <label>
                관측 시간 (현지 시간)
                <input id="observerDate"
                    type="datetime-local"
                    step="1">
            </label>

            <label>
                시간 배속
                <select id="observerSpeed">
                    <option value="1">1× 실시간</option>
                    <option value="60">60×</option>
                    <option value="600">600×</option>
                    <option value="3600">3600×</option>
                </select>
            </label>

            <div class="observer-actions">
                <button id="observerApply">
                    적용
                </button>

                <button id="observerNow">
                    현재 시간
                </button>

                <button id="observerPause">
                    일시정지
                </button>
            </div>
        `;

        document.body.appendChild(this.panel);

        this.latitudeInput = this.panel.querySelector(
            "#observerLatitude"
        );

        this.longitudeInput = this.panel.querySelector(
            "#observerLongitude"
        );

        this.dateInput = this.panel.querySelector(
            "#observerDate"
        );

        this.speedInput = this.panel.querySelector(
            "#observerSpeed"
        );

        this.pauseButton = this.panel.querySelector(
            "#observerPause"
        );

        this.panel.querySelector("#observerApply")
            .addEventListener("click", () => {
                this.applySettings();
            });

        this.panel.querySelector("#observerNow")
            .addEventListener("click", () => {
                this.date = new Date();
                this.speed = 1;
                this.running = true;

                this.speedInput.value = "1";
                this.pauseButton.textContent = "일시정지";

                this.camera.transition = null;

                this.syncDateInput();
                this.applyMatrix();
            });

        this.pauseButton.addEventListener("click", () => {
            this.running = !this.running;

            this.pauseButton.textContent =
                this.running ? "일시정지" : "재생";
        });

        this.speedInput.addEventListener("change", () => {
            this.speed = Number(this.speedInput.value);
        });
    }

    applySettings() {
        const latitude = this.latitudeInput.valueAsNumber;
        const longitude = this.longitudeInput.valueAsNumber;
        const date = new Date(this.dateInput.value);

        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180 ||
            !Number.isFinite(date.getTime())
        ) {
            alert("올바른 관측 위치와 시간을 입력하세요.");
            return;
        }

        this.latitude = latitude;
        this.longitude = longitude;
        this.date = date;

        this.camera.transition = null;

        this.applyMatrix();
        this.syncDateInput();
    }

    applyMatrix() {
        this.camera.setObserverMatrix(
            getObserverMatrix(
                this.latitude,
                this.longitude,
                this.date
            )
        );
    }

    syncDateInput() {
        if (document.activeElement === this.dateInput) {
            return;
        }

        const offset =
            this.date.getTimezoneOffset() * 60000;

        const localDate = new Date(
            this.date.getTime() - offset
        );

        this.dateInput.value =
            localDate.toISOString().slice(0, 19);
    }

    update(deltaTime) {
        if (!this.enabled || !this.running) return;

        this.date = new Date(
            this.date.getTime() +
            deltaTime * 1000 * this.speed
        );

        this.applyMatrix();
        this.syncDateInput();
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        this.panel.hidden = !enabled;
    }
}