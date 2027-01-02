import { DiceTrayPopOut } from "../../dice-tray-popout.js";
import { DiceRowSettings } from "../../forms/DiceRowSettings.js";

export default class TemplateDiceMap {
	constructor() {
		DiceTrayPopOut.PARTS.list.template = this.template;
	}

	_rightClickCommand;

	/** Default value of the Compact Mode setting. */
	compactMode = this.rows.length < 2 && Object.keys(this.rows[0]).length < 7;

	/** Default value of the Hide Number Input setting. */
	hideNumberInput = false;

	/** Default value of the Hide Number +/- setting. */
	hideNumberButtons = false;

	/** Default value of the Hide Roll Button setting. */
	hideRollButton = false;

	/** Unmark the KH/KL buttons if a roll is made. */
	removeAdvOnRoll = true;

	/** Shows the KH/KL buttons. */
	showExtraButtons = true;

	template = "modules/dice-calculator/templates/tray.hbs";

	#appliedDropListener;

	/**
	 * The formula that will be rendered on the KH/KL buttons.
	 * @returns {{}}
	 *
	 * @example Making the buttons be +1/-1 for additional logic
	 * ```js
	 * return {
	 *	kh: "+1",
	 *	kl: "-1"
	 * };
	 */
	get buttonFormulas() {
		return {
			kh: "kh",
			kl: "kl",
		};
	}

	/**
	 * Configuration for a dice tray button.
	 *
	 * @typedef {Object} DiceButton
	 * @property {boolean} [alternative] Changes how the dice is rendered. Used for some edge cases (e.g. AlienRPG).
	 * @property {string} [color] Optional RGB or hex color applied to the die's background image. Defaults to white.
	 * @property {string} [img] Path to the image shown on the button. If omitted, `label` is used instead.
	 * @property {string} [label] Text displayed when no image is provided.
	 * @property {string} [tooltip] Optional tooltip shown instead of the die key.
	 *
	 * @example Dice buttons with mixed image/label
	 * ```js
	 * d6: { img: "icons/dice/d6black.svg" },
	 * "4df": { label: "Fate Dice" }
	 * ```
	 *
	 * @example Dice buttons with just labels
	 * ```js
	 * d6: { label: "1d6" },
	 * "2d6": { label: "2d6" }
	 * "3d6": { label: "3d6" }
	 * ```
	 *
	 * @example Dice buttons with just labels
	 * ```js
	 * return {
	 * d6: { label: "1d6" },
	 * "2d6": { label: "2d6" }
	 * "3d6": { label: "3d6" }
	 * };
	 * ```
	 * @example Dice buttons with tooltips
	 * ```js
	 * da: { tooltip: "Proficiency" },
	 * ds: { tooltip: "Setback" }
	 * df: { tooltip: "Force" }
	 * ```
	*/

	/**
	 * The dice that will be shown on the dice tray.
	 * @returns {Object<string, DiceButton>}
	 */
	get dice() {
		return {
			d3: { img: "modules/dice-calculator/assets/icons/d3black.svg" },
			d4: { img: "icons/dice/d4black.svg" },
			d5: { img: "modules/dice-calculator/assets/icons/d5black.svg" },
			d6: { img: "icons/dice/d6black.svg" },
			d7: { img: "modules/dice-calculator/assets/icons/d7black.svg" },
			d8: { img: "icons/dice/d8black.svg" },
			d10: { img: "icons/dice/d10black.svg" },
			d12: { img: "icons/dice/d12black.svg" },
			d14: { img: "modules/dice-calculator/assets/icons/d14black.svg" },
			d16: { img: "modules/dice-calculator/assets/icons/d16black.svg" },
			d20: { img: "icons/dice/d20black.svg" },
			d24: { img: "modules/dice-calculator/assets/icons/d24black.svg" },
			d30: { img: "modules/dice-calculator/assets/icons/d30black.svg" },
			d100: { img: "modules/dice-calculator/assets/icons/d100black.svg" },
		};
	}

	/**
	 * Base Data of a Dice Row.
	 * @typedef {DiceButton & { drawer?: Object<string, DiceButton>}} DiceRow
	 */

	/**
	 * The dice rows that will be shown on the dice tray. Limit of 7 dice per row due to size constraints.
	 * @returns {Object<string, DiceRow>[]}
	 */
	get rows() {
		const { d4, d6, d8, d10, d12, d20, d100 } = this.dice;
		d10.drawer = { d100 };
		return [{ d4, d6, d8, d10, d12, d20 }];
	}

	/**
	 * Labels that will be shown on the Keep Highest/Lowest button if they are shown.
	 */
	get labels() {
		return {
			advantage: "DICE_TRAY.KeepHighest",
			adv: "KH",
			disadvantage: "DICE_TRAY.KeepLowest",
			dis: "KL",
		};
	}

	/**
	 * Returns the value of the Right Click Command setting.
	 * @returns {"decrease"|"roll"}
	 */
	get rightClickCommand() {
		this._rightClickCommand ??= game.settings.get("dice-calculator", "rightClickCommand");
		return this._rightClickCommand;
	}

	/**
	 * List of additional settings to be registered during the i18nInit hook.
	 */
	get settings() {
		return {};
	}

	/**
	 * Returns the active textarea of the chatlog.
	 */
	get textarea() {
		const proseMirror = document.getElementById("chat-message") ?? ui.chat.popout?.element;
		const editorContent = proseMirror?.querySelector(".editor-content.ProseMirror");
		if (!editorContent) return proseMirror;
		return {
			get element() { return editorContent; },
			get value() { return editorContent.innerText.replace(/\n$/, ""); },
			set value(v) { editorContent.innerText = v; },
			focus() { editorContent?.focus(); },
		};
	}

	/**
	 * Tricks the game to act as if a message was sent from the chatlog.
	 * @param {string} formula
	 * @returns {Promise<ChatMessage|void>}
	 */
	async roll(formula) {
		return await ui.chat.processMessage(formula);
	}

	/**
	 * Logic to set display the additiona KH/KL buttons and event listeners.
	 * @param {HTMLElement} html
	 * @param {Object} options
	 */
	applyLayout(html, options = {}) {
		const disableExtras = options.hideAdv ?? game.settings.get("dice-calculator", "hideAdv");
		if (this.showExtraButtons && !disableExtras) {
			this._createExtraButtons(html);
			this._extraButtonsLogic(html);
		}
	}

	/**
	 * Attach event listeners to the rendered content.
	 * @param {HTMLElement} html
	 */
	applyListeners(html) {
		let blur = false;
		let longPress = false;
		let pointerDownEvent;
		let holdTimer;
		let leaveTimer;
		let tooltipDirection;

		const cancelTimer = (timer) => {
			if (timer) clearTimeout(timer);
			return null;
		};
		const drawers = html.querySelectorAll(".dice-tray__drawer");
		const drawerDoors = html.querySelectorAll(".dice-tray button[data-drawer]");
		// Auto-focuses on the chat box but wait for any drag events
		html.querySelectorAll(".dice-tray button[draggable='true']").forEach((button) => {
			const insideDrawer = button.parentElement.classList.contains("dice-tray__drawer");
			const drawer = insideDrawer
				? button.parentElement
				: [...drawers].find((e) => e.dataset.drawer === button.dataset.drawer);
			const drawerDoor = insideDrawer
				? [...drawerDoors].find((e) => e.dataset.drawer === drawer.dataset.drawer)
				: button;
			button.addEventListener("pointerdown", (event) => {
				pointerDownEvent = event;
				// Open Drawer
				if (drawer?.hidden && !insideDrawer) {
					holdTimer = setTimeout(() => {
						longPress = true;
						holdTimer = null;
						blur = false;
						event.target.blur();
						pointerDownEvent = null;
						tooltipDirection = button.dataset?.tooltipDirection;
						button.dataset.tooltipDirection = "LEFT";
						if (game.tooltip.element) game.tooltip._setAnchor("LEFT");
						drawer.hidden = false;
					}, 250);
				}
				// Avoid chat notifications' box constantly "accordioning" when losing and gaining focus but still remove focus from buttons
				if (!ui.sidebar.expanded && !ui.chat.popout?.rendered && !ui.chat.isPopout) {
					blur = true;
					return;
				}
				this.textarea.focus();
			});
			button.addEventListener("dragend", (event) => {
				event.preventDefault();
				if (pointerDownEvent) {
					if (blur) pointerDownEvent.target.blur();
					else this.textarea.focus();
				}
				blur = false;
				pointerDownEvent = null;
			});
			button.addEventListener("pointerup", (event) => {
				if (pointerDownEvent) {
					if (blur) pointerDownEvent.target.blur();
					else this.textarea.focus();
				}
				blur = false;
				pointerDownEvent = null;
				holdTimer = cancelTimer(holdTimer);
			});
			button.addEventListener("pointerleave", (event) => {
				holdTimer = cancelTimer(holdTimer);
				if (drawer && !drawer.hidden) {
					leaveTimer = setTimeout(() => {
						leaveTimer = cancelTimer(leaveTimer);
						drawerDoor.dataset.tooltipDirection = tooltipDirection;
						drawer.hidden = true;
					}, 500);
				}
			});
			button.addEventListener("pointerenter", (event) => {
				if (drawer && !drawer.hidden) {
					leaveTimer = cancelTimer(leaveTimer);
				}
			});
			if (drawer && !insideDrawer) {
				button.style.anchorName = `--${CSS.escape(button.dataset.formula)}`;
				drawer.style.positionAnchor = button.style.anchorName;
			}
		});
		html.querySelectorAll(".dice-tray #dice-tray-math button").forEach((button) => {
			button.addEventListener("pointerdown", (event) => {
				if (!ui.sidebar.expanded && !ui.chat.popout?.rendered && !ui.chat.isPopout) {
					return;
				}
				event.preventDefault();
				this.textarea.focus();
			});
		});
		html.querySelectorAll(".dice-tray__button").forEach((button) => {
			button.addEventListener("click", (event) => {
				event.preventDefault();
				if (longPress) {
					longPress = false;
					return;
				}
				const dataset = event.currentTarget.dataset;
				this.updateChatDice(dataset, "add", html);
			});

			button.addEventListener("contextmenu", async (event) => {
				event.preventDefault();
				const dataset = event.currentTarget.dataset;
				switch (this.rightClickCommand) {
					case "roll": {
						const rollPrefix = this._getMessageMode();
						await this.roll(`${rollPrefix} ${dataset.formula}`);
						break;
					}
					case "decrease":
					default:
						this.updateChatDice(dataset, "sub", html);
				}
			});

			if (button.draggable) button.addEventListener("dragstart", (event) => {
				const dataset = event.target.dataset;
				const dragData = JSON.parse(JSON.stringify(dataset));
				if (!dragData?.formula) return;
				// Grab the modifier, if any.
				const parentElement = event.target.closest(".dice-tray");
				const modInput = parentElement.querySelector(".dice-tray__input");
				const mod = modInput?.value;

				// Grab the count, if any.
				const qty = button.querySelector(".dice-tray__flag").textContent;
				if (qty.length > 0) {
					dragData.formula = `${qty}${dataset.formula}`;
				}

				// Apply the modifier.
				if (mod && mod !== "0") {
					dragData.formula += ` + ${mod}`;
				}
				dragData.origin = "dice-calculator";
				event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
			});
		});

		// Handle correcting the modifier math if it's null.
		const diceTrayInput = html.querySelector(".dice-tray__input");
		diceTrayInput?.addEventListener("keydown", (event) => {
			if (event.code === "Enter") {
				event.preventDefault();
				event.target.blur();
			}
		});
		diceTrayInput?.addEventListener("input", (event) => {
			const input = event.target;
			if (Number.isNumeric(input.value) || !["-", ""].includes(input.value)) {
				input.value = Number(input.value) || 0;
			}
			this.applyModifier(html);
		});
		diceTrayInput?.addEventListener("wheel", (event) => {
			const input = event.target;
			const diff = event.deltaY < 0 ? 1 : -1;
			input.value = (Number(input.value) || 0) + diff;
			this.applyModifier(html);
			this.textarea.focus();
		});
		diceTrayInput?.addEventListener("focus", (event) => {
			diceTrayInput.select();
		});
		diceTrayInput?.addEventListener("blur", (event) => {
			const input = event.target;
			if (!Number.isNumeric(input.value)) input.value = 0;
			this.applyModifier(html);
		});

		// Handle +/- buttons near the modifier input.
		html.querySelectorAll("button.dice-tray__math")?.forEach((button) => {
			button.addEventListener("click", (event) => {
				event.preventDefault();
				const { formula } = event.currentTarget.dataset;

				if (Number.isNumeric(formula)) {
					const modVal = html.querySelector("input[name=\"dice.tray.modifier\"]");
					modVal.value = (Number(modVal.value) || 0) + Number(formula);
					this.applyModifier(html);
				}

				event.target.blur();
			});
		});
		/** Clicking the Roll button clears and hides all orange number flags, and unmark the KH/KL keys. */
		html.querySelector(".dice-tray__roll")?.addEventListener("click", async (event) => {
			event.preventDefault();
			await this.roll(this.textarea.value);
			this.textarea.value = "";
			event.target.blur();
		});
	}

	/**
	 * Attach a Drop event listener to the whole document.
	 * @returns {void}
	 */
	applyDropListener() {
		if (this.#appliedDropListener) return;
		document.documentElement.addEventListener("drop", async (event) => {
			// This try-catch is needed because it conflicts with other modules
			try {
				const data = JSON.parse(event.dataTransfer.getData("text/plain") || "{}");
				// If there's a formula, trigger the roll.
				if (data?.origin === "dice-calculator" && data?.formula) {
					const rollPrefix = this._getMessageMode();
					await this.roll(`${rollPrefix} ${data.formula}`);
					this.reset();
					event.stopImmediatePropagation();
				}
			} catch (err) {
				// Unable to Parse Data, Return Event
				return event;
			}
		});
		this.#appliedDropListener = true;
	}

	/**
	 * Renders the template.
	 */
	async render() {
		const content = await foundry.applications.handlebars.renderTemplate(this.template, {
			dicerows: game.settings.get("dice-calculator", "diceRows"),
			settings: DiceRowSettings.settingsKeys.reduce((obj, key) => {
				obj[key] = game.settings.get("dice-calculator", key);
				return obj;
			}, {}),
		});

		if (this.rendered) this.element.remove();
		if (content.length > 0) {
			const inputElement = document.getElementById("chat-message");
			inputElement.insertAdjacentHTML("afterend", content);
			this.element = inputElement.parentElement.querySelector(".dice-tray");
			this.applyLayout(this.element);
			this.applyListeners(this.element);
			this.applyDropListener();
		}
		this.rendered = true;
	}

	/**
	 * Clears the dice tray's orange markers.
	 */
	reset() {
		this.textarea.value = "";
		const resetTray = (html) => {
			if (!html) return;
			if (html.querySelector(".dice-tray__input")) html.querySelector(".dice-tray__input").value = 0;
			for (const flag of html.querySelectorAll(".dice-tray__flag:not(.hide)")) {
				flag.textContent = "";
				flag.classList.add("hide");
			}
			if (this.removeAdvOnRoll) {
				html.querySelector(".dice-tray__ad.active")?.classList?.remove("active");
			}
		};
		resetTray(this.element);
		resetTray(this.popout?.element);
	}

	/**
	 * Creates the KH/KL buttons.
	 * @param {HTMLElement} html
	 */
	_createExtraButtons(html) {
		const { kh, kl } = this.buttonFormulas;
		const math = html.querySelector("#dice-tray-math");
		if (!math) return;
		math.removeAttribute("hidden");
		const div = document.createElement("div");
		div.classList.add("dice-tray__stacked", "flexcol");

		const buttonAdv = document.createElement("button");
		buttonAdv.classList.add("dice-tray__ad", "dice-tray__advantage");
		buttonAdv.setAttribute("data-formula", kh);
		buttonAdv.setAttribute("data-tooltip", game.i18n.localize(this.labels.advantage));
		buttonAdv.setAttribute("data-tooltip-direction", "UP");
		buttonAdv.textContent = game.i18n.localize(this.labels.adv);

		const buttonDis = document.createElement("button");
		buttonDis.classList.add("dice-tray__ad", "dice-tray__disadvantage");
		buttonDis.setAttribute("data-formula", kl);
		buttonDis.setAttribute("data-tooltip", game.i18n.localize(this.labels.disadvantage));
		buttonDis.setAttribute("data-tooltip-direction", "UP");
		buttonDis.textContent = game.i18n.localize(this.labels.dis);

		div.appendChild(buttonAdv);
		div.appendChild(buttonDis);

		math.append(div);
	}

	/**
	 * Sets the logic for using the KH/KL buttons.
	 * This version appends KH/KL to rolls. Check DCC or SWADE for other uses.
	 * @param {HTMLElement} html
	 */
	_extraButtonsLogic(html) {
		for (const button of html.querySelectorAll(".dice-tray__ad")) {
			button.addEventListener("click", (event) => {
				event.preventDefault();
				const dataset = event.currentTarget.dataset;
				const chat = this.textarea;
				let chatVal = String(chat.value);
				const matchString = /\d*d\d+[khl]*/;

				// If there's a d20, toggle the current if needed.
				if (matchString.test(chatVal)) {
					// If there was previously a kh or kl, update it.
					if (/d\d+k[hl]/g.test(chatVal)) {
						chatVal = chatVal.replace(/(\d*)(d\d+)(k[hl]\d*)/g, (match, p1, p2, p3, offset, string) => {
							let diceKeep = this.updateDiceKeep(p1, p2, p3, -1, dataset.formula);
							html.querySelector(`.dice-tray__flag--${p2}`).textContent = diceKeep.count;
							return diceKeep.content;
						});
					}
					// Otherwise, add it.
					else {
						chatVal = chatVal.replace(/(\d*)(d\d+)/g, (match, p1, p2, offset, string) => {
							let diceKeep = this.updateDiceKeep(p1, p2, "", 1, dataset.formula);
							html.querySelector(`.dice-tray__flag--${p2}`).textContent = diceKeep.count;
							return diceKeep.content;
						});
					}
				}
				// else {
				// 	let diceKeep = this.updateDiceKeep("1", "d20", "", 1, dataset.formula);
				// 	html.find(".dice-tray__flag--d20").text(diceKeep.count);
				// 	chatVal += diceKeep.content;
				// }

				// Handle toggle classes.
				const toggleClass = (selector, condition) => {
					html.querySelector(selector)?.classList.toggle("active", condition);
				};
				toggleClass(".dice-tray__advantage", chatVal.includes("kh"));
				toggleClass(".dice-tray__disadvantage", chatVal.includes("kl"));
				// Update the value.
				chat.value = chatVal;
			});
		}
	}

	/**
	 * Logic to apply the number on the -/+ selector.
	 * @param {HTMLElement} html
	 * @param {Object} options
	 */
	applyModifier(html, options = {}) {
		const modInput = html.querySelector(".dice-tray__input");
		if (!modInput) return;
		const modVal = Number(modInput.value) || 0;

		let modString = "";
		if (modVal > 0) {
			modString = `+${modVal}`;
		} else if (modVal < 0) {
			modString = `${modVal}`;
		}

		const chat = this.textarea;
		const chatVal = String(chat.value);

		const matchString = /(\+|-)(\d+)(?!\w)/;
		if (matchString.test(chatVal)) {
			chat.value = chatVal.replace(matchString, modString);
		} else if (chatVal !== "") {
			chat.value = chatVal + modString;
		} else {
			const rollPrefix = this._getMessageMode();
			chat.value = `${rollPrefix} ${modString}`;
		}
		if (/(\/r|\/gmr|\/br|\/sr) $/g.test(chat.value)) {
			chat.value = "";
		}
	}

	/**
	 * Returns a string with the number of dice to be rolled.
	 * Generally simple, unless the system demands some complex use.
	 * Consider checking SWADE's implementation.
	 * @param {String} qty
	 * @param {String} dice
	 * @param {HTMLElement} html
	 * @returns {String}
	 */
	rawFormula(qty, dice, html) {
		if (Number.isNumeric(dice)) dice = "";
		return `${qty === "" ? 1 : qty}${dice}`;
	}

	/**
	 * Handles clicks on the dice buttons.
	 * @param {Object} dataset
	 * @param {String} direction
	 * @param {HTMLElement} html
	 * @returns
	 */
	updateChatDice(dataset, direction, html) {
		let currFormula = String(this.textarea.value);

		if (direction === "sub" && currFormula === "") return;
		let newFormula = dataset.formula;
		let qty = 1;
		let dice = "";
		let matchDice = "\\d*";
		let rollPrefix = this._getMessageMode();

		const isCustomCommand = newFormula.startsWith("/");
		if (isCustomCommand) {
			const space = currFormula.indexOf(" ");

			if (space === -1) {
				rollPrefix = newFormula;
				newFormula = "";
			} else {
				rollPrefix = newFormula.slice(0, space);
				newFormula = newFormula.slice(space + 1).trim();
			}
		}
		const emptyFormula = isCustomCommand && !newFormula;

		const diceMatch = newFormula.match(/^(\d*)(d.+)/);
		if (diceMatch) {
			qty = Number(diceMatch[1]) || 1;
			dice = diceMatch[2];
			// Prevent matching d10 when looking for d100, etc.
			matchDice = `${dice}(?!0)[khl]*`;
		}

		const matchString = new RegExp(`${this.rawFormula("(?<qty>\\d*)", `(?<dice>${matchDice})`, html)}(?=\\+|\\-|$)`);
		const match = currFormula ? currFormula.match(matchString) : null;
		if (match) {
			if (emptyFormula) {
				qty = 0;
			} else {
				const currentQty = Number(match.groups?.qty || 1);
				const delta = qty || 1;

				qty = direction === "add" ? currentQty + delta : currentQty - delta;
			}

			if (!qty && direction === "sub") {
				currFormula = currFormula.replace(matchString, "");
				// Clear formula if remaining formula is something like "/r kh"
				if (new RegExp(`${rollPrefix}\\s*(?!.*d\\d+.*)`).test(currFormula)) {
					return this.reset();
				}
			} else if (!emptyFormula) {
				const currentDie = match.groups?.dice || dice || newFormula;
				currFormula = currFormula.replace(matchString, this.rawFormula(qty, currentDie, html));
			}
		} else if (currFormula === "") {
			if (emptyFormula) currFormula = rollPrefix;
			else currFormula = `${rollPrefix} ${this.rawFormula(qty, dice || newFormula, html)}`;
		} else {
			const signal = (/(\/r|\/gmr|\/br|\/sr) (?!-)/g.test(currFormula)) ? "+" : "";
			currFormula = currFormula.replace(/(\/r|\/gmr|\/br|\/sr) /g, `${rollPrefix} ${this.rawFormula(qty, dice || newFormula, html)}${signal}`);
		}
		currFormula = currFormula
			.replace(/(\/r|\/gmr|\/br|\/sr)(( \+)| )/g, `${rollPrefix} `)
			.replace(/\+{2}/g, "+")
			.replace(/-{2}/g, "-")
			.replace(/\+$/g, "");

		this.textarea.value = currFormula;
		this.updateDiceFlags(qty, newFormula);
		this.applyModifier(html);
	}

	/**
	 * Updates the orange indicator above the dice button.
	 * @param {Number} qty
	 * @param {String} formula
	 */
	updateDiceFlags(qty, formula) {
		const selector = CSS.escape(`dice-tray__flag--${formula}`); // There is a chance the formula contains invalid CSS character (e.g. "/")
		const flags = document.querySelectorAll(`.${selector}:not(.sidebar-preview .${selector})`);
		for (const flag of flags) {
			flag.textContent = qty !== 0 ? qty : "";
			flag.classList.toggle("hide", qty === 0);
		}
	}

	/**
	 * Gets the selected roll mode.
	 * @returns {String}
	 */
	_getMessageMode() {
		const messageMode = game.settings.get("core", "messageMode");
		switch (messageMode) {
			case "gmroll":
				return "/gmr";
			case "blindroll":
				return "/br";
			case "selfroll":
				return "/sr";
			case "publicroll":
			default:
				return "/r";
		}
	}

	/**
	 * Process a formula to apply advantage or disadvantage. Should be used
	 * within a regex replacer function's callback.
	 *
	 * @param {string} count Current dice count in the formula.
	 * @param {string} dice Current dice in the formula.
	 * @param {string} khl Current kh/kl in the formula.
	 * @param {number} countDiff Integer to adjust the dice count by.
	 * @param {string} newKhl Formula of the button (kh or kl).
	 * @returns {object} Object with content and count keys.
	 */
	updateDiceKeep(count, dice, khl, countDiff, newKhl) {
		// Start by getting the current number of dice (minimum 1).
		const keep = Number.isNumeric(count) ? Math.max(Number(count), 1) : 1;

		// Apply the count diff to adjust how many dice we need for adv/dis.
		let newCount = keep + countDiff;
		let newKeep = newCount - 1;

		if (khl) {
			// Toggling between kh and kl — reset to base count
			if (!khl.includes(newKhl)) {
				newCount = keep;
				newKeep = newCount - 1;
			}
			// Toggling off adv/dis
			else {
				newCount = keep > 2 ? keep : newCount;
				newKeep = 0;
			}
		}

		// Limit the count to 2 when adding adv/dis to avoid accidental super advantage.
		if (newCount > 2 && newKeep > 0) {
			newCount = 2;
			newKeep = newCount - 1;
		}

		// Create the updated text string.
		let result = `${newCount > 0 ? newCount : 1}${dice}`;
		// Append kh or kl if needed.
		if (newCount > 1 && newKeep > 0) {
			result = `${result}${newKhl}`;
		}

		// TODO: This allows for keeping multiple dice (e.g. 3d20kh2), but in this case, we only need to keep one.
		// if (newCount > 1 && newKeep > 1) result = `${result}${newKeep}`;

		// Return an object with the updated text and the new count.
		return {
			content: result,
			count: newCount,
		};
	}

	/**
	 * Toggles the tray popout.
	 */
	async togglePopout() {
		this.popout ??= new DiceTrayPopOut();
		if (this.popout.rendered) await this.popout.close({ animate: false });
		else await this.popout.render(true);
	}
}
