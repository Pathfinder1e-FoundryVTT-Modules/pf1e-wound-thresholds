import {MODULE_ID} from "../_moduleId.mjs";
import {getSetting, SETTINGS} from "../settings.mjs";
import {usesWoundsAndVigor} from "../documents/actor.mjs";

const TEMP_COLOR = 0xc0d6e4;

function getColor(value, max, barNumber, fade = 0) {
    const percentage = max > 0 ? Math.clamp(value / max, 0, 1) : 0;

    if (barNumber === 0) return Color.fromRGBvalues(1 - percentage / 2, percentage, fade);
    return Color.fromRGBvalues(0.5 * percentage, 0.7 * percentage, 0.5 + percentage / 2);
}

/**
 * Draw wounds, vigor and temporary vigor as a single bar.
 */
function drawCondensedBar(token, number, bar, data) {
    const {wounds, vigor} = token.actor.system.attributes;
    const temp = vigor.temp || 0;
    // Use bar data instead of the actor's, since Foundry animates it. It includes temporary vigor.
    const vigorValue = Math.clamp(data.value - temp, 0, vigor.max);
    const woundsValue = Math.clamp(wounds.value, 0, wounds.max);
    const total = wounds.max + vigor.max + temp;

    const width = token.w;
    const height = Math.max(canvas.dimensions.size / 12, 8) * (token.document.height >= 2 ? 1.6 : 1);
    const borderWidth = Math.clamp(height / 8, 1, 2);

    bar.clear();
    bar.lineStyle(borderWidth, 0x000000, 1.0);
    bar.beginFill(0x000000, 0.5).drawRoundedRect(0, 0, width, height, 3);

    // Every segment starts at 0 and is covered by the following, shorter ones
    const segments = [
        {value: temp, end: woundsValue + vigorValue + temp, color: TEMP_COLOR},
        {value: vigorValue, end: woundsValue + vigorValue, color: getColor(vigorValue, vigor.max, number, 0.25)},
        {value: woundsValue, end: woundsValue, color: getColor(woundsValue, wounds.max, number)}
    ];
    for (const {value, end, color} of segments) {
        if (value > 0) bar.beginFill(color, 1.0).drawRoundedRect(0, 0, (end / total) * width, height, 2);
    }
    bar.endFill();

    bar.position.set(0, number === 0 ? token.h - height : 0);
}

function drawBar(wrapped, number, bar, data) {
    const isVigor = data.attribute === "attributes.vigor";
    const isWounds = data.attribute === "attributes.wounds";

    if ((isVigor || isWounds) && getSetting(SETTINGS.tokenBars) && usesWoundsAndVigor(this.actor)) {
        if (isVigor) return drawCondensedBar(this, number, bar, data);

        // Wounds are part of the vigor bar, if there is one
        const other = this.document[number === 0 ? "bar2" : "bar1"];
        if (other?.attribute === "attributes.vigor" && other.max > 0) {
            bar.clear();
            return;
        }
    }

    return wrapped(number, bar, data);
}

export function registerTokenWrappers() {
    libWrapper.register(MODULE_ID, "CONFIG.Token.objectClass.prototype._drawBar", drawBar, "MIXED");
}
