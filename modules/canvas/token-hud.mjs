import {getSetting, SETTINGS} from "../settings.mjs";

const LABELS = {
    "attributes.hp": {label: "PF1.Health.HitPoints.Label", cssClass: "hp"},
    "attributes.vigor": {label: "PF1.Health.Vigor", cssClass: "vigor"},
    "attributes.wounds": {label: "PF1.Health.Wounds", cssClass: "wounds"}
};

export function addTokenHudLabels(hud, element) {
    if (!getSetting(SETTINGS.tokenHudLabels)) return;

    for (const name of ["bar1", "bar2"]) {
        const config = LABELS[hud.document?.[name]?.attribute];
        const bar = element.querySelector(`.attribute.${name}`);
        // The input is missing if the actor doesn't have the attribute
        if (!config || !bar?.querySelector("input")) continue;

        const label = document.createElement("div");
        label.classList.add("bar-label");
        label.textContent = game.i18n.localize(config.label);
        bar.append(label);
        bar.classList.add(config.cssClass);
    }
}
