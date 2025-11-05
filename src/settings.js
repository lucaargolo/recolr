const settings = {
    paletteSize: 8,
    distanceThreshold: 0.2,
    saturationThreshold: 0.05
};

const defaultSettings = { ...settings };

addRangeSetting("Palette Size", settings.paletteSize, 2, 16, 1, value => {
    settings.paletteSize = value;
    computeOutput()
})

addRangeSetting("Distance Threshold", settings.distanceThreshold, 0.0, 0.5, 0.001, value => {
    settings.distanceThreshold = value;
    computeOutput()
})

addRangeSetting("Saturation Threshold", settings.saturationThreshold, 0.0, 0.5, 0.001, value => {
    settings.saturationThreshold = value;
    computeOutput()
})

addResetButton();

function addRangeSetting(name, value, min, max, step, onChange) {
    const property = name.toLowerCase().replace(" ", "-")
    const settingsContainer = document.getElementById("settings");
    if (!settingsContainer) {
        console.error('Element with id "settings" not found.');
        return;
    }

    const settingDiv = document.createElement("div");
    settingDiv.className = "setting";

    const label = document.createElement("label");
    label.setAttribute("for", property);
    label.textContent = name;

    const input = document.createElement("input");
    input.type = "range";
    input.id = property;
    input.name = property;
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = value;

    const valueSpan = document.createElement("span");
    valueSpan.id = `${property}-value`;
    valueSpan.textContent = value;

    input.addEventListener("input", () => {
        valueSpan.textContent = input.value;
        if (typeof onChange === "function") {
            onChange(parseFloat(input.value));
        }
    });

    settingDiv.appendChild(label);
    settingDiv.appendChild(input);
    settingDiv.appendChild(valueSpan);
    settingsContainer.appendChild(settingDiv);
}

function addResetButton() {
    const settingsContainer = document.getElementById("settings");
    if (!settingsContainer) return;

    const resetBtn = document.createElement("a");
    resetBtn.textContent = "Reset to Defaults";
    resetBtn.className = "button";

    resetBtn.addEventListener("click", () => {
        Object.keys(defaultSettings).forEach(key => {
            settings[key] = defaultSettings[key];

            const input = document.querySelector(`#${key.replace(/([A-Z])/g, "-$1").toLowerCase()}`);
            const valueSpan = document.querySelector(`#${key.replace(/([A-Z])/g, "-$1").toLowerCase()}-value`);

            if (input && valueSpan) {
                input.value = defaultSettings[key];
                valueSpan.textContent = defaultSettings[key];
            }

            computeOutput()
        });
    });

    settingsContainer.appendChild(resetBtn);
}