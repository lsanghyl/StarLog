export class PlanetInfo {
    constructor(solarSystem) {
        this.solarSystem = solarSystem;
        this.lastState = "";

        this.createUI();
    }

    createUI() {
        this.panel = document.createElement("aside");
        this.panel.id = "planetInfoPanel";
        this.panel.hidden = true;

        this.panel.innerHTML = `
            <button id="planetInfoToggle"
                type="button"
                aria-expanded="true">
                <span>EARTH & MOON</span>
                <span id="planetInfoIcon">−</span>
            </button>

            <div id="planetInfoContent">
                <div class="planet-info-subtitle">
                    지구와 달의 움직임
                </div>

                <section class="planet-info-section">
                    <h3>EARTH</h3>

                    <div class="planet-info-row">
                        <span>자전축 기울기</span>
                        <strong>23.44°</strong>
                    </div>

                    <div class="planet-info-row">
                        <span>평균 태양일</span>
                        <strong>24시간</strong>
                    </div>

                    <div class="planet-info-row">
                        <span>평균 반지름</span>
                        <strong>6,371 km</strong>
                    </div>
                </section>

                <section class="planet-info-section">
                    <h3>MOON</h3>

                    <div class="planet-info-row">
                        <span>공전 주기</span>
                        <strong>약 27.3일</strong>
                    </div>

                    <div class="planet-info-row">
                        <span>지구와의 평균 거리</span>
                        <strong>384,400 km</strong>
                    </div>

                    <div class="planet-info-row">
                        <span>평균 반지름</span>
                        <strong>1,737 km</strong>
                    </div>
                </section>

                <section class="planet-info-section">
                    <h3>SIMULATION</h3>

                    <div class="planet-info-row">
                        <span>시뮬레이션</span>
                        <strong id="planetRunningState">
                            RUNNING
                        </strong>
                    </div>

                    <div class="planet-info-row">
                        <span>식 현상</span>
                        <strong id="planetEclipseState">
                            NORMAL
                        </strong>
                    </div>

                    <div id="planetPhenomenon">
                        <h4 id="planetPhenomenonTitle"></h4>
                        <p id="planetPhenomenonDescription"></p>
                    </div>
                </section>

                <p class="planet-info-note">
                    위 수치는 실제 천체의 물리적 정보입니다.
                    시뮬레이션의 크기, 거리, 운동 속도는
                    시각화를 위해 조정되었습니다.
                </p>
            </div>
        `;

        document.body.appendChild(this.panel);

        this.toggle = this.panel.querySelector(
            "#planetInfoToggle"
        );

        this.content = this.panel.querySelector(
            "#planetInfoContent"
        );

        this.icon = this.panel.querySelector(
            "#planetInfoIcon"
        );

        this.runningState = this.panel.querySelector(
            "#planetRunningState"
        );

        this.eclipseState = this.panel.querySelector(
            "#planetEclipseState"
        );

        this.phenomenon = this.panel.querySelector(
            "#planetPhenomenon"
        );

        this.phenomenonTitle = this.panel.querySelector(
            "#planetPhenomenonTitle"
        );

        this.phenomenonDescription = this.panel.querySelector(
            "#planetPhenomenonDescription"
        );

        this.toggle.addEventListener("click", () => {
            this.content.hidden = !this.content.hidden;

            this.icon.textContent =
                this.content.hidden ? "+" : "−";

            this.toggle.setAttribute(
                "aria-expanded",
                String(!this.content.hidden)
            );

            this.toggle.blur();
        });
    }

    getEclipseType() {
        const system = this.solarSystem;

        if (!system.showEclipse) {
            return "disabled";
        }

        const moonX =
            system.orbitRadius * Math.cos(system.moonAngle);

        const moonZ =
            -system.orbitRadius * Math.sin(system.moonAngle);

        const [lx, ly, lz] = system.lightDirection;

        // Projection onto the direction of sunlight
        const projection =
            moonX * lx + moonZ * lz;

        // Distance from the shadow axis
        const distance = Math.hypot(
            moonX - projection * lx,
            -projection * ly,
            moonZ - projection * lz
        );

        const penumbra =
            Math.abs(projection) * 0.035;

        const shadowRange =
            system.earthRadius +
            system.moonRadius +
            penumbra;

        if (distance < shadowRange) {
            return projection > 0
                ? "solar"
                : "lunar";
        }

        return "normal";
    }

    setEnabled(enabled) {
        this.panel.hidden = !enabled;
    }

    update() {
        if (this.panel.hidden) return;

        const paused = this.solarSystem.paused;
        const eclipseType = this.getEclipseType();

        const state = `${paused}:${eclipseType}`;

        if (state === this.lastState) return;

        this.lastState = state;

        this.runningState.textContent =
            paused ? "PAUSED" : "RUNNING";

        this.runningState.className =
            paused ? "planet-paused" : "planet-running";

        const descriptions = {
            normal: {
                label: "NORMAL",
                title: "지구의 자전과 달의 공전",
                description:
                    "기울어진 자전축을 중심으로 회전하는 지구와 지구 주위를 공전하는 달을 관찰할 수 있습니다."
            },

            solar: {
                label: "SOLAR ECLIPSE",
                title: "일식 · Solar Eclipse",
                description:
                    "달이 태양과 지구 사이에 위치하면서 태양광을 차단하고 지구 표면에 그림자를 형성합니다."
            },

            lunar: {
                label: "LUNAR ECLIPSE",
                title: "월식 · Lunar Eclipse",
                description:
                    "달이 지구의 그림자에 들어가는 현상입니다. 개기월식에서는 지구 대기를 통과한 빛의 영향으로 달이 붉게 보일 수 있습니다."
            },

            disabled: {
                label: "DISABLED",
                title: "그림자 효과 비활성화",
                description:
                    "천체 사이의 그림자 효과가 비활성화되었습니다. Eclipse 기능을 켜면 식 현상을 관찰할 수 있습니다."
            }
        };

        const info = descriptions[eclipseType];

        this.eclipseState.textContent = info.label;
        this.eclipseState.className =
            `planet-eclipse-${eclipseType}`;

        this.phenomenon.dataset.type = eclipseType;
        this.phenomenonTitle.textContent = info.title;

        this.phenomenonDescription.textContent =
            info.description;
    }
}