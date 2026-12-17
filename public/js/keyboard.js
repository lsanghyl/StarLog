export class KeyboardPanel {
    constructor(onAction) {
        this.onAction = onAction;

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
            const row = document.createElement("button");
            row.type = "button";
            row.className = "keyboard-row";

            row.title = `${name} (${key})`;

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

                row.setAttribute(
                    "aria-pressed",
                    String(value)
                );

                row.appendChild(stateElement);
            }

            row.addEventListener("click", () => {
                const code =
                    key === "Space" ? "Space" :
                    /^[0-9]$/.test(key) ? `Digit${key}` :
                    `Key${key.toUpperCase()}`;

                this.onAction(code);

                row.blur();
            });

            this.list.appendChild(row);
        }
    }
}