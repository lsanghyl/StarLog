export class Camera {
    constructor(canvas) {
        this.yaw = Math.PI;
        this.pitch = -35 * Math.PI / 180;
        this.fov = 80;
        this.enabled = true;

        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;

        this.transition = null;

        this.observerMatrix = new Float32Array([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1
        ]);

        canvas.addEventListener("pointerdown", (e) => {
            if (!this.enabled || e.button !== 0) return;

            this.transition = null;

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
            if (!this.enabled) return;
            e.preventDefault();

            this.transition = null;

            this.fov *= Math.exp(e.deltaY * 0.001);
            this.fov = Math.max(10, Math.min(100, this.fov));
        }, { passive: false });
    }

    setObserverMatrix(matrix) {
        this.observerMatrix = matrix;
    }

    transformPosition(position) {
        const [x, y, z] = position;
        const m = this.observerMatrix;

        return [
            m[0] * x + m[4] * y + m[8] * z,
            m[1] * x + m[5] * y + m[9] * z,
            m[2] * x + m[6] * y + m[10] * z
        ];
    }

    focusOn(position, targetFov = 45, duration = 1200) {
        const [x, y, z] =
            this.transformPosition(position);
        const length = Math.hypot(x, y, z);

        if (length === 0) return;

        const targetYaw = Math.atan2(-x, -z);

        const limit = Math.PI / 2 - 0.01;

        const targetPitch = Math.max(
            -limit,
            Math.min(
                limit,
                Math.asin(
                    Math.max(-1, Math.min(1, -y / length))
                )
            )
        );

        const yawDifference = Math.atan2(
            Math.sin(targetYaw - this.yaw),
            Math.cos(targetYaw - this.yaw)
        );

        this.transition = {
            startTime: performance.now(),
            duration,

            startYaw: this.yaw,
            startPitch: this.pitch,
            startFov: this.fov,

            targetYaw: this.yaw + yawDifference,
            targetPitch,
            targetFov: Math.max(10, Math.min(100, targetFov))
        };
    }

    update(now = performance.now()) {
        if (!this.transition) return;

        const tr = this.transition;

        const t = Math.max(
            0,
            Math.min(
                1,
                (now - tr.startTime) / tr.duration
            )
        );

        // Smoothstep interpolation
        const eased = t * t * (3 - 2 * t);

        this.yaw =
            tr.startYaw +
            (tr.targetYaw - tr.startYaw) * eased;

        this.pitch =
            tr.startPitch +
            (tr.targetPitch - tr.startPitch) * eased;

        this.fov =
            tr.startFov +
            (tr.targetFov - tr.startFov) * eased;

        if (t >= 1) {
            this.transition = null;
        }
    }

    getCameraRotationMatrix() {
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

    getViewMatrix() {
        return multiply(
            this.getCameraRotationMatrix(),
            this.observerMatrix
        );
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