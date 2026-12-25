# Bonus Square privacy policy

Last updated: December 25, 2026

Bonus Square has no account, no ads, no analytics and no crash reporting. It does not collect your data.

- Player names, profiles and scores are saved only on your own device, inside the app (or in your browser for the web version).
- **Online play is optional and off unless you use it.** When you tap **Share live** on a game, or **Join a game** with a code, that game's player names, avatars, colours and scores are sent through a free public relay server (HiveMQ, or EMQX as a backup) under a random 6-letter room code. Anyone who has the code can see that game while it is shared. Nothing else is sent: no account, no contacts, no location, no device details. When the host taps **Stop sharing**, the game is cleared from the relay.
- If you never use Share live or Join, the app sends nothing anywhere.
- When you use **Copy backup**, **Share results** or **Share bracket**, the text goes only where you choose to paste or send it.
- Uninstalling the app (or clearing the website's data) deletes all of its saved games.

Android permissions: vibration (keypad buzz and turn timer) and internet (only used for optional online play).

Questions: open an issue on this repository.
