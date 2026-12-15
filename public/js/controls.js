export class ConstellationControls {
    constructor(camera, labels, constellations) {
        this.camera = camera;
        this.labels = labels;

        this.panel = document.createElement("div");
        this.panel.id = "constellationControls";

        const title = document.createElement("div");
        title.className = "control-title";
        title.textContent = "CONSTELLATIONS";

        this.select = document.createElement("select");
        this.select.id = "constellationSelect";

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "별자리 선택";

        this.select.appendChild(placeholder);

        for (const constellation of constellations) {
            const option = document.createElement("option");

            option.value = constellation.id;

            option.textContent =
                `${constellation.nameKo} · ${constellation.name}`;

            this.select.appendChild(option);
        }

        this.panel.append(title, this.select);
        document.body.appendChild(this.panel);

        this.select.addEventListener("change", () => {
            this.focus(this.select.value);
            this.select.blur();
        });
    }

    focus(id) {
        for (const label of this.labels.labels) {
            label.element.classList.toggle(
                "selected",
                label.id === id
            );
        }

        const target = this.labels.labels.find(
            label => label.id === id
        );

        if (!target) return;

        this.labels.visible = true;

        this.camera.focusOn(
            target.position,
            45,
            1200
        );
    }
}