import {MODULE_ID} from "./_moduleId.mjs";

/** Setting keys. World settings are controlled by the GM, user settings are personal display preferences. */
export const SETTINGS = {
    woundConditions: "woundConditions",
    woundPenalties: "woundPenalties",
    staggered: "staggered",
    fatigued: "fatigued",
    removeFatigued: "removeFatigued",
    tokenBars: "tokenBars",
    tokenHudLabels: "tokenHudLabels",
    sheetWounds: "sheetWounds",
    sheetVigor: "sheetVigor"
};

export function getSetting(key) {
    return game.settings.get(MODULE_ID, key);
}

function redrawTokenBars() {
    for (const token of canvas.tokens?.placeables ?? []) {
        token.renderFlags.set({refreshBars: true});
    }
}

function renderActorSheets() {
    for (const app of foundry.applications.instances.values()) {
        if (app.document instanceof Actor) app.render();
    }
}

export function registerSettings() {
    const register = (key, data) => game.settings.register(MODULE_ID, key, {
        name: `PF1WT.Settings.${key}.Name`,
        hint: `PF1WT.Settings.${key}.Hint`,
        config: true,
        type: Boolean,
        default: true,
        ...data
    });

    // Rules
    register(SETTINGS.woundConditions, {scope: "world"});
    register(SETTINGS.woundPenalties, {
        scope: "world",
        type: Number,
        default: 2,
        choices: {
            0: "PF1WT.Settings.woundPenalties.None",
            1: "PF1WT.Settings.woundPenalties.Normal",
            2: "PF1WT.Settings.woundPenalties.Gritty"
        },
        // Conditions are registered once, on startup
        requiresReload: true
    });
    register(SETTINGS.staggered, {scope: "world"});
    register(SETTINGS.fatigued, {scope: "world"});
    register(SETTINGS.removeFatigued, {scope: "world", default: false});

    // Display
    register(SETTINGS.tokenBars, {scope: "user", onChange: redrawTokenBars});
    register(SETTINGS.tokenHudLabels, {scope: "user", onChange: () => canvas.tokens?.hud?.render()});
    register(SETTINGS.sheetWounds, {scope: "user", onChange: renderActorSheets});
    register(SETTINGS.sheetVigor, {scope: "user", onChange: renderActorSheets});
}
