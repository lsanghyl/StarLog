export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.gl = canvas.getContext("webgl");

        if (!this.gl) {
            throw new Error("WebGL is not supported.");
        }

        this.gl.enable(this.gl.DEPTH_TEST);

        this.resize();

        window.addEventListener("resize", () => {
            this.resize();
        });
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = Math.round(
            this.canvas.clientWidth * dpr
        );

        this.canvas.height = Math.round(
            this.canvas.clientHeight * dpr
        );

        this.gl.viewport(
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );
    }

    render() {
        const gl = this.gl;

        gl.clearColor(0.012, 0.024, 0.047, 1.0);

        gl.clear(
            gl.COLOR_BUFFER_BIT |
            gl.DEPTH_BUFFER_BIT
        );
    }
}