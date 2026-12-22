import {MODULE_ID} from "../_moduleId.mjs";
import {getSetting, SETTINGS} from "../settings.mjs";

/** Conditions are updated one at a time, so that quick successive updates can't create duplicates. */
const queue = new foundry.utils.Semaphore(1);

export function usesWoundsAndVigor(actor) {
    return game.settings.get("pf1", "healthConfig").getActorConfig(actor).rules.useWoundsAndVigor === true;
}

/**
 * @returns {"healthy"|"grazed"|"wounded"|"critical"|"dead"|null} Null if the actor has no wounds.
 */
export function getWoundState(actor) {
    const wounds = actor.system.attributes?.wounds;
    if (!(wounds?.max > 0)) return null;

    const percentage = wounds.value / wounds.max;
    if (percentage <= 0) return "dead";
    if (percentage <= 0.5) return "critical";
    if (percentage <= 0.75) return "wounded";
    if (percentage < 1) return "grazed";
    return "healthy";
}

function setHighlight(element, attribute, state) {
    const box = element.querySelector(`[name="system.attributes.${attribute}.value"]`)?.closest(".info-box");
    if (box && state) box.classList.add(`wt-${state}`);
}

export function highlightSheet(sheet, element) {
    const actor = sheet.actor;
    if (!usesWoundsAndVigor(actor)) return;

    if (getSetting(SETTINGS.sheetWounds)) {
        setHighlight(element, "wounds", getWoundState(actor));
    }
    if (getSetting(SETTINGS.sheetVigor)) {
        const vigor = actor.system.attributes.vigor;
        setHighlight(element, "vigor", vigor.max > 0 && vigor.value <= 0 ? "grazed" : "healthy");
    }
}

/** Find the condition only if this module applied it, manually applied ones are left alone. */
function getAutomaticEffect(actor, conditionId) {
    return actor.effects.find((ae) => ae.statuses.has(conditionId) && ae.getFlag(MODULE_ID, "automatic"));
}

async function addAutomaticCondition(actor, conditionId) {
    if (actor.statuses.has(conditionId)) return;
    // The system checks immunities only for plain booleans
    if (actor.getConditionImmunities().has(conditionId)) return;
    await actor.setConditions({[conditionId]: {flags: {[MODULE_ID]: {automatic: true}}}});
}

async function updateConditions(actor, vigorChanged) {
    const state = getWoundState(actor);
    if (state === null) return;

    if (getSetting(SETTINGS.woundConditions)) {
        const conditions = {
            wtGrazed: state === "grazed",
            wtWounded: state === "wounded",
            wtCritical: state === "critical"
        };
        const changed = Object.entries(conditions).filter(([id, active]) => actor.statuses.has(id) !== active);
        if (changed.length) await actor.setConditions(Object.fromEntries(changed));
    }

    if (getSetting(SETTINGS.staggered)) {
        if (state === "critical") await addAutomaticCondition(actor, "staggered");
        else await getAutomaticEffect(actor, "staggered")?.delete();
    }

    const vigor = actor.system.attributes.vigor;
    if (vigorChanged && vigor.max > 0 && getSetting(SETTINGS.fatigued)) {
        if (vigor.value <= 0) {
            // Exhausted is the worse version of fatigued
            if (!actor.statuses.has("exhausted")) await addAutomaticCondition(actor, "fatigued");
        } else if (getSetting(SETTINGS.removeFatigued)) {
            await getAutomaticEffect(actor, "fatigued")?.delete();
        }
    }
}

export function onUpdateActor(actor, changes, options, userId) {
    const attributes = changes.system?.attributes;
    const vigorChanged = !!attributes?.vigor;
    if (!vigorChanged && !attributes?.wounds) return;

    // The condensed bar shows more than the attribute it is assigned to, which Foundry doesn't know about
    for (const token of actor.getActiveTokens()) {
        token.renderFlags.set({refreshBars: true});
    }

    if (userId !== game.user.id || !usesWoundsAndVigor(actor)) return;
    return queue.add(updateConditions, actor, vigorChanged);
}
