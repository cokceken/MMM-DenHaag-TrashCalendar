# MMM-DenHaag-TrashCalendar

A [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror) module that shows when your trash is collected in Den Haag. It works if https://huisvuilkalender.denhaag.nl/ shows collection dates for your address. Some addresses have none.

![The module on a mirror](./screenshot.png)

- Bins collected on the same day share one line, and today and tomorrow are highlighted.
- In December it already shows the dates for January.
- It keeps showing the last known dates when the service is down.

## Installation

Needs Node.js 18 or newer. There are no packages to install.

```bash
cd ~/MagicMirror/modules
git clone https://github.com/cokceken/MMM-DenHaag-TrashCalendar.git
```

Then add this to the `modules` list in `config/config.js`, with your own postcode and house number:

```js
{
	module: "MMM-DenHaag-TrashCalendar",
	header: "Trash",
	position: "top_left",
	config: {
		zipCode: "2597AA",
		houseNr: 1
	}
}
```

## Options

| Option | Description | Default |
| --- | --- | --- |
| `zipCode` | Postcode without a space, such as `2597AA` | required |
| `houseNr` | House number | required |
| `numberOfItems` | How many collection days to show | `4` |
| `dateFormat` | [Moment.js format](https://momentjs.com/docs/#/displaying/format/) for dates after tomorrow | `"ddd D MMM"` |
| `updateInterval` | Time between updates, in milliseconds | `43200000` (12 hours) |
| `names` | Name for each type of trash, by its number at the service | `{ 1: "GFT", 2: "PMD", 3: "Paper", 4: "Rest", 5: "Christmas trees" }` |

## Updating from version 1

Your settings keep working. `zipCode` and `houseNr` no longer have default values, and `numberOfItems` now counts collection days instead of separate bins. The coloured bin icons are gone.

## Credits

Originally based on [MMM-ROVA-trashcalendar](https://github.com/jeroenpeters1986/MMM-ROVA-trashcalendar) by jeroenpeters1986.
