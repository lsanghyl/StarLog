import {
    equatorialToCartesian,
    colorIndexToRGB
} from "./astronomy.js";

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.gl = canvas.getContext("webgl");

        if (!this.gl) {
            throw new Error("WebGL is not supported.");
        }

        const gl = this.gl;

        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

        this.resize();

        window.addEventListener("resize", () => {
            this.resize();
        });
    }

    resize() {
        this.dpr = window.devicePixelRatio || 1;

        this.canvas.width = Math.round(
            this.canvas.clientWidth * this.dpr
        );

        this.canvas.height = Math.round(
            this.canvas.clientHeight * this.dpr
        );

        this.gl.viewport(
            0, 0,
            this.canvas.width,
            this.canvas.height
        );
    }

    compileShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);

        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const message = gl.getShaderInfoLog(shader);
            gl.deleteShader(shader);
            throw new Error(message);
        }

        return shader;
    }

    createProgram(vertexSource, fragmentSource) {
        const gl = this.gl;

        const vertex = this.compileShader(
            gl.VERTEX_SHADER, vertexSource
        );

        const fragment = this.compileShader(
            gl.FRAGMENT_SHADER, fragmentSource
        );

        const program = gl.createProgram();

        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program));
        }

        gl.deleteShader(vertex);
        gl.deleteShader(fragment);

        return program;
    }

    async init(stars) {
        const gl = this.gl;

        const sources = await Promise.all([
            fetch("./shaders/star.vert"),
            fetch("./shaders/star.frag")
        ]);

        if (sources.some(response => !response.ok)) {
            throw new Error("Failed to load shaders.");
        }

        const [vertexSource, fragmentSource] =
            await Promise.all(
                sources.map(response => response.text())
            );

        this.program = this.createProgram(
            vertexSource, fragmentSource
        );

        const data = [];

        for (const star of stars) {
            const position = equatorialToCartesian(
                star.ra, star.dec
            );

            const color = colorIndexToRGB(star.ci);

            data.push(
                ...position,
                ...color,
                star.mag
            );
        }

        this.starCount = stars.length;

        this.buffer = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);

        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array(data),
            gl.STATIC_DRAW
        );

        this.locations = {
            position: gl.getAttribLocation(
                this.program, "aPosition"
            ),
            color: gl.getAttribLocation(
                this.program, "aColor"
            ),
            magnitude: gl.getAttribLocation(
                this.program, "aMagnitude"
            ),
            view: gl.getUniformLocation(
                this.program, "uView"
            ),
            projection: gl.getUniformLocation(
                this.program, "uProjection"
            ),
            pixelRatio: gl.getUniformLocation(
                this.program, "uPixelRatio"
            )
        };
    }

    render(camera) {
        const gl = this.gl;

        gl.clearColor(0.005, 0.008, 0.018, 1.0);

        gl.clear(
            gl.COLOR_BUFFER_BIT |
            gl.DEPTH_BUFFER_BIT
        );

        if (!this.program) return;

        gl.useProgram(this.program);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);

        const stride = 7 * Float32Array.BYTES_PER_ELEMENT;

        gl.enableVertexAttribArray(this.locations.position);

        gl.vertexAttribPointer(
            this.locations.position,
            3, gl.FLOAT, false, stride, 0
        );

        gl.enableVertexAttribArray(this.locations.color);

        gl.vertexAttribPointer(
            this.locations.color,
            3, gl.FLOAT, false, stride, 12
        );

        gl.enableVertexAttribArray(this.locations.magnitude);

        gl.vertexAttribPointer(
            this.locations.magnitude,
            1, gl.FLOAT, false, stride, 24
        );

        const aspect =
            this.canvas.width / this.canvas.height;

        gl.uniformMatrix4fv(
            this.locations.view,
            false,
            camera.getViewMatrix()
        );

        gl.uniformMatrix4fv(
            this.locations.projection,
            false,
            camera.getProjectionMatrix(aspect)
        );

        gl.uniform1f(
            this.locations.pixelRatio,
            this.dpr
        );

        gl.depthMask(false);

        gl.drawArrays(
            gl.POINTS,
            0,
            this.starCount
        );

        gl.depthMask(true);
    }
}