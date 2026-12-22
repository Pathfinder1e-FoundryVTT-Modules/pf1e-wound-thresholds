import {registerTokenWrappers} from "./canvas/token.mjs";
import {addTokenHudLabels} from "./canvas/token-hud.mjs";
import {highlightSheet, onUpdateActor} from "./documents/actor.mjs";
import {registerConditions} from "./registry/conditions.mjs";
import {registerSettings} from "./settings.mjs";

// The system creates its registries during its own init, before any module's init hook is called.
// Settings are needed by the conditions, so this is the only place early enough to register them.
Hooks.once("pf1.register.Conditions", (registry) => {
    registerSettings();
    registerConditions(registry);
});

// Wrap after init, so that token classes replaced by other modules are covered as well
Hooks.once("setup", registerTokenWrappers);

Hooks.on("updateActor", onUpdateActor);
Hooks.on("renderActorSheetPF", highlightSheet);
Hooks.on("renderTokenHUD", addTokenHudLabels);
