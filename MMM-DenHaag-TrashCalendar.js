/* global Module, moment */
Module.register("MMM-DenHaag-TrashCalendar", {
	defaults: {
		zipCode: "",
		houseNr: "",
		dateFormat: "ddd D MMM",
		numberOfItems: 4,
		updateInterval: 12 * 60 * 60 * 1000,
		names: { 1: "GFT", 2: "PMD", 3: "Paper", 4: "Rest", 5: "Christmas trees" }
	},
	getScripts () { return ["moment.js"]; },
	getStyles () { return [this.file("MMM-DenHaag-TrashCalendar.css")]; },
	start () {
		this.pickups = [];
		this.problem = "";
		this.sendSocketNotification("TRASH_START", this.config);
		// Redraw when the date changes, so "tomorrow" becomes "today".
		this.today = moment().format("YYYY-MM-DD");
		setInterval(() => {
			const today = moment().format("YYYY-MM-DD");
			if (today !== this.today) { this.today = today; this.updateDom(); }
		}, 60000);
	},
	socketNotificationReceived (name, pickups) {
		if (name === "TRASH_DATA") { this.pickups = pickups; this.problem = ""; this.updateDom(); }
		if (name === "TRASH_PROBLEM" && !this.pickups.length) { this.problem = pickups; this.updateDom(); }
	},
	getDom () {
		if (this.problem) {
			const text = document.createElement("div");
			text.className = "small dimmed";
			text.textContent = this.problem;
			return text;
		}
		const table = document.createElement("table");
		table.className = "small trash";
		const byDate = new Map();
		for (const { date, type } of this.pickups) {
			if (date < this.today) continue;
			if (!byDate.has(date)) byDate.set(date, []);
			byDate.get(date).push(this.config.names[type] ?? `Type ${type}`);
		}
		for (const [date, types] of [...byDate].slice(0, this.config.numberOfItems)) {
			const days = moment(date).diff(moment(this.today), "days");
			const row = table.insertRow();
			row.className = days <= 1 ? "bright trash-soon" : "";
			row.insertCell().textContent = types.join(" + ");
			row.insertCell().textContent = days === 0 ? "Today" : days === 1 ? "Tomorrow" : moment(date).format(this.config.dateFormat);
		}
		return table;
	}
});
