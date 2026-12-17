const aboutToggle = document.getElementById("aboutToggle");

const dialog = document.createElement("dialog");

dialog.id = "aboutDialog";
dialog.setAttribute("aria-labelledby", "aboutTitle");

dialog.innerHTML = `
    <div class="about-container">

        <button id="aboutClose" type="button"
            aria-label="안내 창 닫기">
            ×
        </button>

        <div class="about-heading">
            <span class="about-eyebrow">
                A WEBGL ASTRONOMY EXPERIENCE
            </span>

            <h2 id="aboutTitle">StarLog</h2>

            <p class="about-tagline">
                Explore the Night Sky
            </p>

            <p class="about-intro">
                밤하늘을 탐색하고, 천체의 움직임을 이해하며,
                나만의 관측 기록을 남겨보세요.
            </p>
        </div>

        <section class="about-section">
            <h3>EXPLORE STARLOG</h3>

            <div class="about-feature">
                <span class="about-feature-number">01</span>

                <div>
                    <h4>Sky View</h4>
                    <p>
                        실제 천체 데이터를 기반으로 8,920개의 별과
                        황도 12궁을 탐색합니다. 관측 위치와 시간을
                        변경하고 별의 상세 정보를 확인할 수 있습니다.
                    </p>
                </div>
            </div>

            <div class="about-feature">
                <span class="about-feature-number">02</span>

                <div>
                    <h4>Earth & Moon</h4>
                    <p>
                        지구의 자전과 달의 공전을 관찰합니다.
                        지형, 대기, 도시 불빛과 함께
                        일식 및 월식 현상을 시뮬레이션할 수 있습니다.
                    </p>
                </div>
            </div>

            <div class="about-feature">
                <span class="about-feature-number">03</span>

                <div>
                    <h4>My Observations</h4>
                    <p>
                        관측하고 싶은 별자리를 선택하고
                        관측 계획을 등록합니다.
                        관측을 마친 후에는 날씨, 관측 상태,
                        감상 등을 기록할 수 있습니다.
                    </p>
                </div>
            </div>
        </section>

        <section class="about-section">
            <h3>HOW TO EXPLORE</h3>

            <div class="about-control-row">
                <span>마우스 드래그</span>
                <span>카메라 시점 이동</span>
            </div>

            <div class="about-control-row">
                <span>마우스 휠</span>
                <span>확대 및 축소</span>
            </div>

            <div class="about-control-row">
                <span>별 클릭</span>
                <span>천체 상세 정보 확인</span>
            </div>

            <div class="about-control-row">
                <span>별자리 선택</span>
                <span>해당 별자리로 이동</span>
            </div>

            <div class="about-control-row">
                <span>CONTROLS</span>
                <span>기능 클릭 및 단축키 조작</span>
            </div>

            <div class="about-control-row">
                <span><kbd>1</kbd> / <kbd>2</kbd></span>
                <span>시뮬레이션 모드 전환</span>
            </div>
        </section>

        <section class="about-section">
            <h3>DATA & TECHNOLOGY</h3>

            <div class="about-tech-tags">
                <span>WebGL</span>
                <span>GLSL</span>
                <span>JavaScript</span>
                <span>Node.js</span>
                <span>Express</span>
                <span>SQLite</span>
            </div>

            <p>
                별의 위치와 밝기는 HYG Star Database v4.1을
                기반으로 하며, 지구의 야간 도시 불빛은
                NASA Black Marble 2016 데이터를 활용합니다.
            </p>

            <div class="about-source-links">
                <a href="https://github.com/astronexus/HYG-Database"
                    target="_blank" rel="noopener noreferrer">
                    HYG Star Database ↗
                </a>

                <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/"
                    target="_blank" rel="noopener noreferrer">
                    NASA Black Marble ↗
                </a>

                <a href="./data/ATTRIBUTION.md"
                    target="_blank" rel="noopener noreferrer">
                    Data Attribution ↗
                </a>
            </div>
        </section>

        <section class="about-section">
            <h3>SIMULATION NOTES</h3>

            <p>
                StarLog는 천체 관측과 컴퓨터 그래픽스 학습을 위한
                교육용 시뮬레이터입니다. 천체의 크기, 거리,
                운동 속도는 시각화를 위해 조정되었으며,
                일식과 월식은 근사 그림자 모델을 사용합니다.
                실제 천문 현상의 정밀한 예측을 목적으로 하지 않습니다.
            </p>
        </section>

        <footer class="about-footer">
            <button id="aboutExplore" type="button">
                밤하늘 탐색하기
                <span>→</span>
            </button>

            <span class="about-footer-text">
                STARLOG · ASTRONOMY SIMULATOR
            </span>
        </footer>

    </div>
`;

document.body.appendChild(dialog);

function openAbout() {
    if (!dialog.open) {
        dialog.showModal();
    }
}

function closeAbout() {
    if (dialog.open) {
        dialog.close();
    }
}

aboutToggle.addEventListener("click", openAbout);

document.getElementById("aboutClose")
    .addEventListener("click", closeAbout);

document.getElementById("aboutExplore")
    .addEventListener("click", closeAbout);

dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
        closeAbout();
    }
});

dialog.addEventListener("keydown", (event) => {
    event.stopPropagation();
});

dialog.addEventListener("close", () => {
    aboutToggle.blur();
});