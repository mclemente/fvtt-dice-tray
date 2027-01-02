import GenericDiceMap from "./templates/template.js";

export default class demonlordDiceMap extends GenericDiceMap {
	/** @inheritdoc */
	get rows() {
		const { d3, d6, d20 } = this.dice;
		return [{ d3, d6, d20 }];
	}

	/** @inheritdoc */
	get buttonFormulas() {
		return {
			kh: "+",
			kl: "-",
		};
	}

	/** @inheritdoc */
	get labels() {
		return {
			advantage: game.i18n.localize("DL.DialogBoon"),
			adv: game.i18n.localize("DL.DialogBoon"),
			disadvantage: game.i18n.localize("DL.DialogBane"),
			dis: game.i18n.localize("DL.DialogBane"),
		};
	}

	/** @inheritdoc */
	_extraButtonsLogic(html) {
		const buttons = html.querySelectorAll(".dice-tray__ad");
		for (const button of buttons) {
			button.addEventListener("click", (event) => {
				event.preventDefault();
				let sign = event.currentTarget.dataset.formula;
				const chat = this.textarea; // Assuming `this.textarea` refers to a valid element
				let chatVal = String(chat.value);
				const matchString = /(?<sign>[+-])(?<qty>\d*)d6kh/;
				const match = chatVal.match(matchString);

				if (match) {
					let qty = parseInt(match.groups.qty) || 1;
					let replacement = "";

					if (match.groups.sign === sign) {
						qty += 1;
						replacement = `${sign}${qty}d6kh`;
					} else if (qty !== 1) {
						qty -= 1;
						sign = sign === "+" ? "-" : "+";
						replacement = `${sign}${qty}d6kh`;
					}

					chatVal = chatVal.replace(matchString, replacement);
				} else {
					chatVal = `${chatVal}${sign}1d6kh`;
				}

				chat.value = chatVal;
			});
		}
	}
}
