import GenericDiceMap from "./templates/template.js";

export default class SWADEDiceMap extends GenericDiceMap {
	removeAdvOnRoll = false;

	/** @inheritdoc */
	get rows() {
		const { d4, d6, d8, d10, d12 } = this.dice;
		return [{ d4, d6, d8, d10, d12 }];
	}

	/** @inheritdoc */
	get labels() {
		return {
			advantage: game.i18n.localize("DICE_TRAY.WildDie"),
			adv: game.i18n.localize("DICE_TRAY.Wild"),
			disadvantage: game.i18n.localize("DICE_TRAY.ExplodingDie"),
			dis: game.i18n.localize("DICE_TRAY.Ace"),
		};
	}

	/** @inheritdoc */
	get settings() {
		return {
			wildDieBehavior: {
				name: "DICE_TRAY.SETTINGS.SWADE.wildDieBehavior.name",
				hint: "DICE_TRAY.SETTINGS.SWADE.wildDieBehavior.hint",
				default: false,
				type: Boolean,
				onChange: (v) => CONFIG.DICETRAY._wildDieBehavior = v,
			},
		};
	}

	/**
	 * Returns the value of the Wild Die Behavior setting.
	 * @returns {boolean}
	 */
	get wildDieBehavior() {
		this._wildDieBehavior ??= game.settings.get("dice-calculator", "wildDieBehavior");
		return this._wildDieBehavior;
	}

	/** @inheritdoc */
	_extraButtonsLogic(html) {
		const advantage = html.querySelector(".dice-tray__advantage");
		const disadvantage = html.querySelector(".dice-tray__disadvantage");
		advantage.addEventListener("click", (event) => {
			event.preventDefault();
			advantage.classList.toggle("active");
			disadvantage.classList.toggle("active", advantage.classList.contains("active"));
		});
		disadvantage.addEventListener("click", (event) => {
			event.preventDefault();
			disadvantage.classList.toggle("active");
			if (!disadvantage.classList.contains("active")) advantage.classList.remove("active");
		});
	}

	/** @inheritdoc */
	rawFormula(qty, dice, html) {
		const isAce = html.querySelector(".dice-tray__disadvantage").classList.contains("active");
		const isWild = html.querySelector(".dice-tray__advantage").classList.contains("active");
		const rollSuffix = isAce ? "x" : "";

		if (isWild) {
			if (!this.wildDieBehavior) {
				return `{${qty === "" ? 1 : qty}${dice}${rollSuffix},1dw}kh`;
			}

			dice = dice.replace("(", "").replace(")", "");
			if (!Number.isNumeric(qty)) {
				return `{1(${dice})${rollSuffix}.*,1dw}kh(?<qty>\\d*)`;
			}
			return `{${`1${dice}${rollSuffix},`.repeat(qty)}1dw}kh${qty}`;
		}
		return `${qty === "" ? 1 : qty}${dice}${rollSuffix}`;
	}
}
