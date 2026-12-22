import {MODULE_ID} from "../_moduleId.mjs";
import {getSetting, SETTINGS} from "../settings.mjs";

const TRACK = "wounded";

/** Ordered by severity. */
const LEVELS = [
    {id: "wtGrazed", name: "PF1WT.WoundThresholdsGrazed", texture: "wt-grazed.svg"},
    {id: "wtWounded", name: "PF1WT.WoundThresholdsWounded", texture: "wt-wounded.svg"},
    {id: "wtCritical", name: "PF1WT.WoundThresholdsCritical", texture: "wt-critical.svg"}
];

const TARGETS = ["attack", "allSavingThrows", "skills", "allChecks", "ac"];

function getChanges(level, multiplier) {
    const penalties = TARGETS.map((target) => [target, level * multiplier]);
    // Caster level lags one step behind
    penalties.push(["cl", (level - 1) * multiplier]);

    return penalties
        .filter(([, penalty]) => penalty > 0)
        .map(([target, penalty]) => ({formula: `-${penalty}`, target, type: "untyped"}));
}

export function registerConditions(registry) {
    if (!registry.tracks.includes(TRACK)) registry.tracks.push(TRACK);

    const multiplier = getSetting(SETTINGS.woundPenalties);

    LEVELS.forEach(({id, name, texture}, index) => {
        registry.register(MODULE_ID, id, {
            name,
            texture: `modules/${MODULE_ID}/icons/conditions/${texture}`,
            mechanics: {changes: getChanges(index + 1, multiplier)},
            track: TRACK
        });
    });
}
