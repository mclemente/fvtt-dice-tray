import GenericDiceMap from "./templates/template.js";

export default class FateDiceMap extends GenericDiceMap {
	/** @inheritdoc */
	get dice() {
		return {
			"4df": { label: game.i18n.localize("DICE_TRAY.FateDice") },
			...super.dice,
		};
	}

	/** @inheritdoc */
	get rows() {
		const dice = this.dice;
		return [
			{
				d6: dice.d6,
				"4df": dice["4df"],
			},
		];
	}
}
