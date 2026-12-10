import { Renderer } from "./renderer.js";
import { Camera } from "./camera.js";

const canvas = document.getElementById("glCanvas");
const status = document.getElementById("status");

async function main() {
    try {
        status.textContent = "Loading star catalog...";

        const response = await fetch("./data/stars.json");

        if (!response.ok) {
            throw new Error("Failed to load star catalog.");
        }

        const stars = await response.json();

        const renderer = new Renderer(canvas);
        const camera = new Camera(canvas);

        await renderer.init(stars);

        function animate() {
            renderer.render(camera);

            status.textContent =
                `${stars.length.toLocaleString()} Stars | ` +
                `FOV: ${camera.fov.toFixed(1)}°`;

            requestAnimationFrame(animate);
        }

        animate();

    } catch (error) {
        status.textContent = error.message;
        console.error(error);
    }
}

main();