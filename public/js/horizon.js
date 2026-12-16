import {
    horizontalToCartesian
} from "./astronomy.js";

export class Horizon {
    constructor(renderer) {
        this.renderer = renderer;
        this.gl = renderer.gl;

        this.showGround = true;
        this.showGrid = false;
        this.showHorizon = true;

        this.radius = 95;
    }

    buildHorizon() {
        const vertices = [];

        for (let az = 0; az < 360; az += 2) {
            vertices.push(
                ...horizontalToCartesian(
                    0, az, this.radius
                ),
                ...horizontalToCartesian(
                    0, az + 2, this.radius
                )
            );
        }

        return new Float32Array(vertices);
    }

    buildGrid() {
        const vertices = [];

        // 고도 격자: 15도 간격
        for (let alt = 15; alt < 90; alt += 15) {
            for (let az = 0; az < 360; az += 3) {
                vertices.push(
                    ...horizontalToCartesian(
                        alt, az, this.radius
                    ),
                    ...horizontalToCartesian(
                        alt, az + 3, this.radius
                    )
                );
            }
        }

        // 방위각 격자: 30도 간격
        for (let az = 0; az < 360; az += 30) {
            for (let alt = 0; alt < 90; alt += 3) {
                vertices.push(
                    ...horizontalToCartesian(
                        alt, az, this.radius
                    ),
                    ...horizontalToCartesian(
                        alt + 3, az, this.radius
                    )
                );
            }
        }

        return new Float32Array(vertices);
    }

    buildGround() {
        const vertices = [];

        // 아래쪽 반구를 삼각형으로 구성
        for (let alt = -90; alt < 0; alt += 5) {
            for (let az = 0; az < 360; az += 5) {
                const a = horizontalToCartesian(
                    alt, az, this.radius
                );

                const b = horizontalToCartesian(
                    alt + 5, az, this.radius
                );

                const c = horizontalToCartesian(
                    alt + 5, az + 5, this.radius
                );

                const d = horizontalToCartesian(
                    alt, az + 5, this.radius
                );

                vertices.push(
                    ...a, ...b, ...c,
                    ...a, ...c, ...d
                );
            }
        }

        return new Float32Array(vertices);
    }
    init() {
        const gl = this.gl;

        // 기존 Line Shader 재사용
        this.program = this.renderer.lineProgram;
        this.locations = this.renderer.lineLocations;

        this.horizonMesh = this.createMesh(
            this.buildHorizon(),
            gl.LINES
        );

        this.gridMesh = this.createMesh(
            this.buildGrid(),
            gl.LINES
        );

        this.groundMesh = this.createMesh(
            this.buildGround(),
            gl.TRIANGLES
        );
    }

    createMesh(vertices, primitive) {
        const gl = this.gl;
        const buffer = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

        gl.bufferData(
            gl.ARRAY_BUFFER,
            vertices,
            gl.STATIC_DRAW
        );

        return {
            buffer,
            primitive,
            count: vertices.length / 3
        };
    }

    drawMesh(mesh, color) {
        const gl = this.gl;

        gl.bindBuffer(
            gl.ARRAY_BUFFER,
            mesh.buffer
        );

        gl.enableVertexAttribArray(
            this.locations.position
        );

        gl.vertexAttribPointer(
            this.locations.position,
            3,
            gl.FLOAT,
            false,
            0,
            0
        );

        gl.uniform4fv(
            this.locations.color,
            color
        );

        gl.drawArrays(
            mesh.primitive,
            0,
            mesh.count
        );

        gl.disableVertexAttribArray(
            this.locations.position
        );
    }

    render(camera) {
        const gl = this.gl;

        if (!this.program) return;

        gl.useProgram(this.program);

        const aspect =
            this.renderer.canvas.width /
            this.renderer.canvas.height;

        // 지평선은 관측자 기준으로 고정
        gl.uniformMatrix4fv(
            this.locations.view,
            false,
            camera.getCameraRotationMatrix()
        );

        gl.uniformMatrix4fv(
            this.locations.projection,
            false,
            camera.getProjectionMatrix(aspect)
        );

        gl.blendFunc(
            gl.SRC_ALPHA,
            gl.ONE_MINUS_SRC_ALPHA
        );

        gl.depthMask(true);

        if (this.showGround) {
            this.drawMesh(
                this.groundMesh,
                [0.025, 0.045, 0.035, 1.0]
            );
        }

        gl.depthMask(false);

        // 지평선과 지면 경계의 깊이 충돌 방지
        gl.depthFunc(gl.LEQUAL);

        if (this.showHorizon) {
            this.drawMesh(
                this.horizonMesh,
                [0.35, 0.65, 0.48, 0.9]
            );
        }

        if (this.showGrid) {
            this.drawMesh(
                this.gridMesh,
                [0.25, 0.48, 0.65, 0.4]
            );
        }

        // 기존 WebGL 상태 복원
        gl.depthFunc(gl.LESS);
        gl.depthMask(true);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    }    
}