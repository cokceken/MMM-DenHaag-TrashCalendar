// Pickup dates from the Den Haag waste service, with the last answer saved for when it is down.
const fs = require("node:fs");
const path = require("node:path");
const NodeHelper = require("node_helper");
const Log = require("logger");

const BASE = "https://huisvuilkalender.denhaag.nl";
const CACHE = path.join(__dirname, "cache.json");

async function get (url) {
	const res = await fetch(BASE + url, { signal: AbortSignal.timeout(15000) });
	if (!res.ok) throw new Error(`status ${res.status}`);
	return res.json();
}

module.exports = NodeHelper.create({
	start () { this.timer = null; },
	socketNotificationReceived (name, config) {
		if (name !== "TRASH_START") return;
		clearTimeout(this.timer);
		const address = `${config.zipCode}:${config.houseNr}`;
		try {
			const saved = JSON.parse(fs.readFileSync(CACHE, "utf8"));
			if (saved.address === address) this.sendSocketNotification("TRASH_DATA", saved.pickups);
		} catch { /* nothing saved yet */ }
		this.update(config, address);
	},
	async update (config, address) {
		let wait = config.updateInterval;
		try {
			const [home] = await get(`/adressen/${encodeURIComponent(config.zipCode)}:${encodeURIComponent(config.houseNr)}`);
			if (!home) return this.problem("Address not found");
			// Next year too, or January would be missing in December.
			const year = new Date().getFullYear();
			const lists = await Promise.all([year, year + 1].map((y) => get(`/rest/adressen/${home.bagid}/kalender/${y}`)));
			const seen = new Map(lists.flat().map((p) => [`${p.ophaaldatum}/${p.afvalstroom_id}`, { date: p.ophaaldatum, type: p.afvalstroom_id }]));
			const pickups = [...seen.values()].sort((a, b) => a.date.localeCompare(b.date) || a.type - b.type);
			if (!pickups.length) return this.problem("No pickup dates for this address");
			fs.writeFileSync(CACHE, JSON.stringify({ address, pickups }));
			this.sendSocketNotification("TRASH_DATA", pickups);
		} catch (e) {
			Log.warn(`[MMM-DenHaag-TrashCalendar] ${e.message}`);
			wait = Math.min(wait, 15 * 60000);
		} finally {
			this.timer = setTimeout(() => this.update(config, address), wait);
		}
	},
	problem (text) {
		Log.warn(`[MMM-DenHaag-TrashCalendar] ${text}`);
		this.sendSocketNotification("TRASH_PROBLEM", text);
	},
	stop () { clearTimeout(this.timer); }
});
