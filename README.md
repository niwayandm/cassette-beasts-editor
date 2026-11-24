# Cassette Beasts Save Editor

A save editor for [Cassette Beasts](https://store.steampowered.com/app/1321440/Cassette_Beasts/). Only the tapes part of the save is editable so far, and some edits include tapes the player can't normally catch (such as Archangels).

## Warning: Back up your save first!

This editor will change your save files (duh). An error can occur that will corrupt your save file. Please copy your original `.gcpf` save file somewhere safe before you use this tool :)

## How to use

1. Open the editor and load a `.gcpf` save on the File tab.
2. Edit your tapes on the other tabs.
3. Download the edited save and copy it over the original file (with the game closed).

## What you can currently edit 

- MC, partner, and stored tapes, which includes their species and form, nickname, bootleg type, grade, experience, favorite, and stickers (e.g. rarity, attributes and the AP Refund roll). **Note:** Tapes and sticker attribute rolls that the game would not normally have are flagged with warnings.

**Planned:** inventory, bestiary, quests.

## Development

```
npm install
npm run dev
npm run build
npm run lint
```

## Disclaimer

This is an unofficial fan project and is not affiliated with Raw Fury or Bytten Studio. Cassette Beasts, its names and its art belong to their respective rights holders.
