import { Renderer } from "./renderer.js";
import { Camera } from "./camera.js";
import { ConstellationLabels } from "./labels.js";
import { ConstellationControls } from "./controls.js";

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

        await renderer.init(stars);

        await renderer.initConstellations(
            stars,
            constellations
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

        window.addEventListener("keydown", (e) => {
            if (e.repeat) return;

            if (e.target.tagName === "SELECT") return;

            if (e.code === "KeyC") {
                renderer.showConstellations =
                    !renderer.showConstellations;
            }

            if (e.code === "KeyL") {
                labels.visible = !labels.visible;
            }
        });

        function animate() {
            camera.update();

            renderer.render(camera);
            labels.update(camera);

            status.textContent =
                `${stars.length.toLocaleString()} Stars | ` +
                `${constellations.length} Constellations | ` +
                `FOV: ${camera.fov.toFixed(1)}° | ` +
                `[C] Lines: ${renderer.showConstellations ? "ON" : "OFF"} | ` +
                `[L] Labels: ${labels.visible ? "ON" : "OFF"}`;

            requestAnimationFrame(animate);
        }

        animate();

    } catch (error) {
        status.textContent = error.message;
        console.error(error);
    }
}

main();