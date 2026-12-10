export class Camera {
    constructor(canvas) {
        this.yaw = 0;
        this.pitch = 0;
        this.fov = 60;

        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;

        canvas.addEventListener("pointerdown", (e) => {
            if (e.button !== 0) return;

            this.dragging = true;
            this.lastX = e.clientX;
            this.lastY = e.clientY;

            canvas.setPointerCapture(e.pointerId);
        });

        canvas.addEventListener("pointerup", () => {
            this.dragging = false;
        });

        canvas.addEventListener("pointercancel", () => {
            this.dragging = false;
        });

        canvas.addEventListener("pointermove", (e) => {
            if (!this.dragging) return;

            const dx = e.clientX - this.lastX;
            const dy = e.clientY - this.lastY;

            const sensitivity = 0.003 * this.fov / 60;

            this.yaw -= dx * sensitivity;
            this.pitch += dy * sensitivity;

            const limit = Math.PI / 2 - 0.01;

            this.pitch = Math.max(
                -limit,
                Math.min(limit, this.pitch)
            );

            this.lastX = e.clientX;
            this.lastY = e.clientY;
        });

        canvas.addEventListener("wheel", (e) => {
            e.preventDefault();

            this.fov *= Math.exp(e.deltaY * 0.001);
            this.fov = Math.max(10, Math.min(100, this.fov));
        }, { passive: false });
    }

    getViewMatrix() {
        const cy = Math.cos(this.yaw);
        const sy = Math.sin(this.yaw);
        const cp = Math.cos(this.pitch);
        const sp = Math.sin(this.pitch);

        return new Float32Array([
            cy, -sy * sp, sy * cp, 0,
            0, cp, sp, 0,
            -sy, -cy * sp, cy * cp, 0,
            0, 0, 0, 1
        ]);
    }

    getProjectionMatrix(aspect) {
        const near = 0.1;
        const far = 1000;

        const f = 1 / Math.tan(
            this.fov * Math.PI / 360
        );

        return new Float32Array([
            f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (far + near) / (near - far), -1,
            0, 0, (2 * far * near) / (near - far), 0
        ]);
    }
}