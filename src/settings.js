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

    const resetBtn = document.createElement("div");
    resetBtn.className = "button";

    const a = document.createElement("a");
    a.innerText = "Reset to default";

    resetBtn.appendChild(a);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor">
        <path d="M520-330v-60h160v60H520Zm60 210v-50h-60v-60h60v-50h60v160h-60Zm100-50v-60h160v60H680Zm40-110v-160h60v50h60v60h-60v50h-60Zm111-280h-83q-26-88-99-144t-169-56q-117 0-198.5 81.5T200-480q0 72 32.5 132t87.5 98v-110h80v240H160v-80h94q-62-50-98-122.5T120-480q0-75 28.5-140.5t77-114q48.5-48.5 114-77T480-840q129 0 226.5 79.5T831-560Z"/>
    </svg>`
    resetBtn.insertAdjacentHTML("afterbegin", svg);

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