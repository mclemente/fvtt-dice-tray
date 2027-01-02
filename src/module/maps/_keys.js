import * as keymaps from "./_module.js";

/**
 * Javascript imports don't support dashes so the workaround
 * for systems with dashes in their names is to create this map.
 */
export const KEYS = {
	"cosmere-rpg": keymaps.cosmere,
	"fate-core-official": keymaps.fateCoreOfficial,
	"hexxen-1733": keymaps.hexxen1733,
	...keymaps,
};
