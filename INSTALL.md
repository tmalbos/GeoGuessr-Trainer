# Installing PlonkMe (Windows)

1. Go to the [latest release](https://github.com/tmalbos/PlonkMe/releases/latest) and download **Install-PlonkMe.cmd**.
2. Double-click it. If Windows SmartScreen warns you, click **More info**, then **Run anyway**
   (the file only downloads and runs the installer from this repository).
3. Wait. The first install downloads Python, the app and the data (a few hundred MB). When it finishes, PlonkMe opens
   in your browser and a **PlonkMe** shortcut appears on your desktop and in the Start menu.

## First run

Open **Settings** and fill in:

- **GeoGuessr cookie**: press *Get it from my browser* (works with Chrome, Edge and Brave on Windows), or paste it by hand.
- **GeoGuessr user ID**: the long code in your profile address, `geoguessr.com/user/<this part>`.

Then press **Sync games**. Anki is optional: open it with the AnkiConnect add-on to create cards.

## Updating

Run **Install-PlonkMe.cmd** again. It updates the app and keeps your games, settings and the clues you edited.
If a clue you edited was also changed in a new data release, the new version replaces yours.

## Where things are

Everything lives in `%LOCALAPPDATA%\PlonkMe`. Your games and settings are in its `data` folder
(`geoguessr.db`, `local_settings.json`). The app writes a log to `data\app.log`.

## Uninstalling

Delete the `%LOCALAPPDATA%\PlonkMe` folder and the PlonkMe shortcuts. Nothing else is installed on your computer.

## Not accepting contributions

This repository does not take pull requests. If you want to change something, fork it.
