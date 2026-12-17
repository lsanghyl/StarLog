import { Renderer } from "./renderer.js";
import { Camera } from "./camera.js";
import { ConstellationLabels } from "./labels.js";
import { ConstellationControls } from "./controls.js";
import { OrbitCamera } from "./orbitCamera.js";
import { SolarSystem } from "./solarSystem.js";
import { StarPicking } from "./picking.js";
import { Observer } from "./observer.js";
import { Horizon } from "./horizon.js";
import { HorizonLabels } from "./horizonLabels.js";
import { KeyboardPanel } from "./keyboard.js";

const canvas = document.getElementById("glCanvas");
const status = document.getElementById("status");

async function main() {
    try {
        status.textContent = "Loading astronomical data...";

        const responses = await Promise.all([
            fetch("./data/stars.json"),
            fetch("./data/constellations.json")
        ]);

        if (responses.some(response => !response.ok)) {
            throw new Error("Failed to load astronomical data.");
        }

        const [stars, constellations] =
            await Promise.all(
                responses.map(response => response.json())
            );

        const renderer = new Renderer(canvas);
        const camera = new Camera(canvas);
        const observer = new Observer(camera);        
        const orbitCamera = new OrbitCamera(canvas);

        await renderer.init(stars);

        await renderer.initConstellations(
            stars,
            constellations
        );

        const horizon = new Horizon(renderer);
        horizon.init();

        const horizonLabels = new HorizonLabels(
            canvas,
            horizon
        );

        const labels = new ConstellationLabels(
            canvas,
            stars,
            constellations
        );

        const controls = new ConstellationControls(
            camera,
            labels,
            constellations
        );

        const solarSystem = new SolarSystem(renderer);

        await solarSystem.init();

        const picking = new StarPicking(
            canvas,
            camera,
            stars,
            horizon
        );

        let mode = "sky";
        let previousTime = performance.now();

        const keyboardPanel = new KeyboardPanel();

        status.hidden = true;

        const modePanel = document.createElement("div");
        modePanel.id = "modePanel";

        modePanel.innerHTML = `
            <button id="skyModeButton" class="active">
                Sky View
            </button>
            <button id="earthModeButton">
                Earth & Moon
            </button>
        `;

        document.body.appendChild(modePanel);

        const skyButton =
            document.getElementById("skyModeButton");

        const earthButton =
            document.getElementById("earthModeButton");

        function setMode(nextMode) {
            mode = nextMode;

            const isSky = mode === "sky";

            camera.enabled = isSky;
            orbitCamera.enabled = !isSky;
            picking.setEnabled(isSky);
            observer.setEnabled(isSky);
            horizonLabels.setEnabled(isSky);

            camera.dragging = false;
            orbitCamera.dragging = false;
            camera.transition = null;

            labels.container.style.display =
                isSky ? "" : "none";

            controls.panel.style.display =
                isSky ? "" : "none";

            skyButton.classList.toggle(
                "active", isSky
            );

            earthButton.classList.toggle(
                "active", !isSky
            );
        }

        skyButton.addEventListener("click", () => {
            setMode("sky");
        });

        earthButton.addEventListener("click", () => {
            setMode("earth");
        });

        window.addEventListener("keydown", (e) => {
            if (e.repeat || e.defaultPrevented) return;

            if (
                e.target instanceof HTMLElement &&
                (
                    e.target.closest("input, textarea, select, button, #observationPanel") ||
                    e.target.isContentEditable
                )
            ) {
                return;
            }

            if (e.code === "Digit1") {
                setMode("sky");
            }

            if (e.code === "Digit2") {
                setMode("earth");
            }

            if (mode === "sky") {
                if (e.code === "KeyC") {
                    renderer.showConstellations =
                        !renderer.showConstellations;
                }

                if (e.code === "KeyL") {
                    labels.visible = !labels.visible;
                }

                if (e.code === "KeyG") {
                    horizon.showGround =
                        !horizon.showGround;
                }

                if (e.code === "KeyH") {
                    horizon.showHorizon =
                        !horizon.showHorizon;
                }

                if (e.code === "KeyB") {
                    horizon.showGrid =
                        !horizon.showGrid;
                }
            }

            if (mode === "earth") {
                if (e.code === "Space") {
                    e.preventDefault();

                    solarSystem.paused =
                        !solarSystem.paused;
                }

                if (e.code === "KeyO") {
                    solarSystem.showGuides =
                        !solarSystem.showGuides;
                }

                if (e.code === "KeyN") {
                    solarSystem.useNormalMap =
                        !solarSystem.useNormalMap;
                }                

                if (e.code === "KeyA") {
                    solarSystem.showAtmosphere =
                        !solarSystem.showAtmosphere;
                }                

                if (e.code === "KeyE") {
                    solarSystem.showNightLights =
                        !solarSystem.showNightLights;
                }          
                
                if (e.code === "KeyX") {
                    solarSystem.showEclipse =
                        !solarSystem.showEclipse;
                }

                if (e.code === "KeyJ") {
                    solarSystem.demonstrateSolarEclipse();
                }

                if (e.code === "KeyK") {
                    solarSystem.demonstrateLunarEclipse();
                }                
            }
        });

        function animate(now) {
            const deltaTime = Math.max(
                0,
                Math.min(
                    (now - previousTime) / 1000,
                    0.05
                )
            );

            previousTime = now;

            if (mode === "sky") {
                observer.update(deltaTime);
                camera.update();

                renderer.render(camera, horizon);
                labels.update(camera, horizon);
                horizonLabels.update(camera);
                picking.update();

                keyboardPanel.update(
                    mode,
                    `Sky View · ${stars.length.toLocaleString()} Stars`,
                    [
                        ["C", "Constellations", renderer.showConstellations],
                        ["L", "Labels", labels.visible],
                        ["G", "Ground", horizon.showGround],
                        ["H", "Horizon", horizon.showHorizon],
                        ["B", "Grid", horizon.showGrid],
                        ["2", "Earth & Moon"]
                    ]
                );

            } else {
                solarSystem.update(deltaTime);
                solarSystem.render(orbitCamera);

                keyboardPanel.update(
                    mode,
                    "Earth & Moon",
                    [
                        ["Space", solarSystem.paused ? "Resume" : "Pause"],
                        ["O", "Guides", solarSystem.showGuides],
                        ["N", "Normal Mapping", solarSystem.useNormalMap],
                        ["A", "Atmosphere", solarSystem.showAtmosphere],
                        ["E", "Night Lights", solarSystem.showNightLights],
                        ["X", "Eclipse", solarSystem.showEclipse],
                        ["J", "Solar Eclipse"],
                        ["K", "Lunar Eclipse"],
                        ["1", "Sky View"]
                    ]
                );
            }

            requestAnimationFrame(animate);
        }


        setMode("sky");

        requestAnimationFrame(animate);

    } catch (error) {
        status.hidden = false;
        status.textContent = error.message;
        console.error(error);
    }
}

main();