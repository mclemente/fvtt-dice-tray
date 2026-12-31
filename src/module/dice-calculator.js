import * as keymaps from "./maps/_module.js";

import { KEYS } from "./maps/_keys.js";
import { registerSettings } from "./settings.js";

// Initialize module
Hooks.once("init", () => {
	foundry.applications.handlebars.loadTemplates({
		"dice-tray.button": "modules/dice-calculator/templates/button.hbs",
		"dice-tray.tray": "modules/dice-calculator/templates/tray.hbs"
	});
});

Hooks.once("i18nInit", () => {
	const newMaps = foundry.utils.deepClone(keymaps);

	Hooks.callAll("dice-calculator.keymaps", newMaps, newMaps.Template);
	const supportedSystemMaps = Object.keys(newMaps).join("|");
	const systemMapsRegex = new RegExp(`^(${supportedSystemMaps})$`);
	const providerStringMaps = getProviderString(systemMapsRegex) || "Template";
	CONFIG.DICETRAY = new newMaps[providerStringMaps]();

	registerSettings();
	game.keybindings.register("dice-calculator", "popout", {
		name: "DICE_TRAY.KEYBINGINDS.popout.name",
		onDown: async () => {
			await CONFIG.DICETRAY.togglePopout();
			if (game.settings.get("dice-calculator", "popout") === "none") return;
			const tool = ui.controls.control.tools.diceTray;
			if (tool) {
				tool.active = !tool.active;
				ui.controls.render();
			}
		}
	});
	if (game.settings.get("dice-calculator", "enableDiceTray")) {
		let wasAtBottom = true;
		Hooks.on("dice-calculator.forceRender", () => CONFIG.DICETRAY.render());
		Hooks.once("renderChatLog", () => CONFIG.DICETRAY.render());
		Hooks.on("renderChatLog", (chatlog, html, data, opt) => {
			if (!chatlog.isPopout) return;
			moveDiceTray();
		});
		Hooks.on("closeChatLog", (chatlog, html, data, opt) => {
			if (!chatlog.isPopout) return;
			moveDiceTray();
		});
		Hooks.on("activateChatLog", (chatlog) => {
			if (ui.chat.popout?.rendered && !ui.chat.isPopout) return;
			moveDiceTray();
		});
		Hooks.on("deactivateChatLog", (chatlog) => {
			if (ui.chat.popout?.rendered && !ui.chat.isPopout) return;
			moveDiceTray();
		});
		Hooks.on("collapseSidebar", (sidebar, wasExpanded) => {
			if (ui.chat.popout?.rendered && !ui.chat.isPopout) return;
			moveDiceTray();
			if (!wasExpanded && wasAtBottom) ui.chat.scrollBottom();
			wasAtBottom = ui.chat.isAtBottom;
		});
	}
});

Hooks.once("ready", () => {
	if (game.settings.get("dice-calculator", "autoOpenPopout")) CONFIG.DICETRAY.togglePopout();
	const enableDiceTray = game.settings.get("dice-calculator", "enableDiceTray");
	const hasRunUser = game.settings.get("dice-calculator", "hasRunUser");
	// Assume that someone who installs Dice Tray prefers it over PF2e HUD's, unless they've already disabled it
	if (!hasRunUser.pf2eHud && game.modules.get("pf2e-hud")?.active) {
		hasRunUser.pf2eHud = true;
		if (enableDiceTray) game.settings.set("pf2e-hud", "dice.enabled", false);
		game.settings.set("dice-calculator", "hasRunUser", hasRunUser);
	}
});

function getProviderString(regex) {
	const id = game.system.id;
	if (id in KEYS) {
		return KEYS[id];
	} else if (regex.test(id)) {
		return id;
	}
	return "";
}

function moveDiceTray() {
	const inputElement = document.getElementById("chat-message");
	inputElement.insertAdjacentElement("afterend", CONFIG.DICETRAY.element);
}

Hooks.on("getSceneControlButtons", (controls) => {
	const popout = game.settings.get("dice-calculator", "popout");
	if (popout === "none") return;
	const autoOpenPopout = game.settings.get("dice-calculator", "autoOpenPopout");
	const addButton = (control) => {
		control.tools.diceTray = {
			name: "diceTray",
			title: "Dice Tray",
			icon: "fas fa-dice-d20",
			onChange: () => CONFIG.DICETRAY.togglePopout(),
			active: CONFIG.DICETRAY.popout?.rendered || (!game.ready && autoOpenPopout),
			toggle: true,
		};
	};
	if (popout === "tokens") addButton(controls.tokens);
	else Object.keys(controls).forEach((c) => addButton(controls[c]));
});

// Called when a message is sent through chat
Hooks.on("chatMessage", () => CONFIG.DICETRAY.reset());
