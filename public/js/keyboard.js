export class KeyboardPanel {
    constructor() {
        this.panel =
            document.getElementById("keyboardPanel");

        this.toggle =
            document.getElementById("keyboardToggle");

        this.icon =
            document.getElementById("keyboardToggleIcon");

        this.content =
            document.getElementById("keyboardContent");

        this.modeTitle =
            document.getElementById("keyboardMode");

        this.list =
            document.getElementById("keyboardList");

        this.lastState = "";

        this.toggle.addEventListener("click", () => {
            this.content.hidden = !this.content.hidden;

            this.icon.textContent =
                this.content.hidden ? "+" : "−";

            this.toggle.setAttribute(
                "aria-expanded",
                String(!this.content.hidden)
            );

            this.toggle.blur();
        });

        this.panel.hidden = false;
    }

    update(mode, title, rows) {
        const state = JSON.stringify([
            mode,
            title,
            rows
        ]);

        if (state === this.lastState) {
            return;
        }

        this.lastState = state;
        this.modeTitle.textContent = title;
        this.list.replaceChildren();

        for (const [key, name, value] of rows) {
            const row = document.createElement("div");
            row.className = "keyboard-row";

            const keyElement = document.createElement("kbd");
            keyElement.className = "keyboard-key";
            keyElement.textContent = key;

            const nameElement = document.createElement("span");
            nameElement.className = "keyboard-name";
            nameElement.textContent = name;

            row.append(keyElement, nameElement);

            if (typeof value === "boolean") {
                const stateElement =
                    document.createElement("span");

                stateElement.className =
                    `keyboard-state ${value ? "on" : "off"}`;

                stateElement.textContent =
                    value ? "ON" : "OFF";

                row.appendChild(stateElement);
            }

            this.list.appendChild(row);
        }
    }
}