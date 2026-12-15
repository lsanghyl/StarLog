export class OrbitCamera {
    constructor(canvas) {
        this.enabled = false;

        this.yaw = 0.4;
        this.pitch = 0.3;
        this.distance = 15;
        this.fov = 45;

        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;

        canvas.addEventListener("pointerdown", (e) => {
            if (!this.enabled || e.button !== 0) return;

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
            if (!this.enabled || !this.dragging) return;

            const dx = e.clientX - this.lastX;
            const dy = e.clientY - this.lastY;

            this.yaw -= dx * 0.005;
            this.pitch += dy * 0.005;

            const limit = Math.PI / 2 - 0.01;

            this.pitch = Math.max(
                -limit,
                Math.min(limit, this.pitch)
            );

            this.lastX = e.clientX;
            this.lastY = e.clientY;
        });

        canvas.addEventListener("wheel", (e) => {
            if (!this.enabled) return;

            e.preventDefault();

            this.distance *= Math.exp(e.deltaY * 0.001);

            this.distance = Math.max(
                3,
                Math.min(40, this.distance)
            );
        }, { passive: false });
    }

    getPosition() {
        return [
            this.distance *
                Math.cos(this.pitch) *
                Math.sin(this.yaw),

            this.distance *
                Math.sin(this.pitch),

            this.distance *
                Math.cos(this.pitch) *
                Math.cos(this.yaw)
        ];
    }

    getViewMatrix() {
        return lookAt(
            this.getPosition(),
            [0, 0, 0],
            [0, 1, 0]
        );
    }

    getProjectionMatrix(aspect) {
        return perspective(
            this.fov * Math.PI / 180,
            aspect,
            0.1,
            1000
        );
    }
}