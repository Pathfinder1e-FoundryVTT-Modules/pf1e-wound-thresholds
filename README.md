# Pathfinder 1e - Wound Thresholds

A Foundry VTT module that adds wound thresholds to the Wounds and Vigor rules of the Pathfinder 1e system. The system
has both optional rules, but its own wound thresholds do nothing for actors that use Wounds and Vigor. This module applies
conditions with penalties as an actor loses wounds, and shows wounds and vigor in a single token bar.

![A token with its HUD open. The bar on it shows wounds, vigor and temporary vigor, and the HUD labels the wounds and vigor inputs.](docs/images/token.png)

The interface is available in English and German.

## Installation

You need Foundry VTT 14, the Pathfinder 1e system 12.0 or later, and the libWrapper module.

1. On Foundry's setup screen, open the Add-on Modules tab and click Install Module.
2. Paste this address into the Manifest URL field and click Install:

   ```
   https://github.com/Pathfinder1e-FoundryVTT-Modules/pf1e-wound-thresholds/releases/latest/download/module.json
   ```

3. Open your world as a GM. In the Settings sidebar, open Module Management and enable Pathfinder 1e - Wound Thresholds
   and libWrapper.

To install a specific version, use the address of the `module.json` file attached to that version on the
[releases page](https://github.com/Pathfinder1e-FoundryVTT-Modules/pf1e-wound-thresholds/releases).

## Setup

1. Open Game Settings, select Pathfinder 1e and click Configure Health. Enable Wounds and Vigor for player characters,
   NPCs or both. The module ignores actors that don't use this rule.
2. In the token configuration, set bar 1 to `attributes.vigor` and bar 2 to `attributes.wounds`. Do the same in the
   prototype token of an actor to have its new tokens set up this way.

## Conditions

The module updates these conditions whenever an actor's wounds or vigor change:

| Condition | Applied at | Penalty | Caster level |
|---|---|---|---|
| Grazed | less than full wounds | -2 | 0 |
| Wounded | 3/4 of maximum wounds or less | -4 | -2 |
| Critical | 1/2 of maximum wounds or less | -6 | -4 |
| Staggered | 1/2 of maximum wounds or less | | |
| Fatigued | 0 vigor | | |

The penalty applies to attacks, saving throws, skill checks, ability checks and AC. It can be halved or turned off in the
settings. An actor has only one of Grazed, Wounded and Critical at a time. At 0 wounds, all three and Staggered are
removed.

Staggered goes away when the actor recovers. Fatigued stays until you remove it, unless you enable Remove Fatigued. If
you applied either of them by hand, the module leaves it alone.

## Tokens and sheets

The condensed bar takes the place of the vigor bar. From left to right, it shows wounds, vigor and temporary vigor. The
separate wounds bar is hidden on tokens that have a vigor bar.

On actor sheets, current wounds are colored by threshold, and current vigor is colored at 0.

![The sheet of an actor with 0 of 20 vigor and 18 of 40 wounds, both highlighted](docs/images/sheet.png)

## Settings

Open Game Settings and select Pathfinder 1e - Wound Thresholds. Every feature can be turned off on its own.

![The module's settings](docs/images/settings.png)

The GM controls the rules for the whole world:

| Setting | Default | Effect |
|---|---|---|
| Apply Wound Conditions | on | Applies and removes Grazed, Wounded and Critical |
| Wound Condition Penalties | Gritty | None, Normal (-1 / -2 / -3) or Gritty (-2 / -4 / -6). Needs a reload. |
| Apply Staggered | on | Applies Staggered, and removes it on recovery |
| Apply Fatigued | on | Applies Fatigued |
| Remove Fatigued | off | Removes Fatigued once vigor is above 0 again |

The display settings (Condensed Token Bar, Token HUD Labels, Highlight Wounds on Sheets, Highlight Vigor on Sheets) are
all on by default. Each user has their own.

## Known pitfalls

- Conditions are only checked when wounds or vigor change. A change to maximum wounds alone, for example from
  Constitution damage, has no effect until then.
- Turning off a condition's setting doesn't remove the condition from actors that already have it.
- Staggered applied by version 1.1.0 or earlier counts as applied by hand. Remove it yourself once after updating.
- Unlinked tokens can be missing their bars after the world loads. They appear when the actor's health changes. This
  also happens without the module.

## Development

Clone the repository into the `Data/modules` directory of your Foundry user data, or link it there. The folder must be
named `pf1e-wound-thresholds`. Foundry loads the source files directly, so changes only need a reload.

`npm install` followed by `npm run build` creates the release package in `dist`, with scripts and styles bundled and
minified. To release a version, publish a GitHub release with a tag such as `v1.2.3`. A workflow then builds the package
with that version number and attaches `module.json` and `module.zip` to the release.

## Credits

The condition icons `wt-grazed`, `wt-wounded` and `wt-critical` are edited versions of
[Bloody stash](https://game-icons.net/1x1/lorc/bloody-stash.html) by [Lorc](https://lorcblog.blogspot.com/), licensed
under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

## AI disclaimer

AI was used in this project to help with coding, release automation and documentation.
