import { Renderer } from "./renderer.js";

const canvas = document.getElementById("glCanvas");
const status = document.getElementById("status");

try {
    const renderer = new Renderer(canvas);

    status.textContent = "WebGL Ready";

    function animate() {
        renderer.render();
        requestAnimationFrame(animate);
    }

    animate();

} catch (error) {
    status.textContent = error.message;
    console.error(error);
}