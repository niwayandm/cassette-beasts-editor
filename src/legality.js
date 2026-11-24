import { monsterForms } from "./data/monsterForms";
import { moveList } from "./data/moveList";
import { stickerAttributes } from "./data/stickerAttributes";
import { statusAttributes } from "./data/statusEffects";
import { elementalTypes, typePath } from "./data/elementalTypes";
import { expToNextGrade } from "./data/expCurves";
import { slotUpgrades } from "./data/slotUpgrades";
import { fitName } from "./data/nameWidth";

// Game limits from MonsterTape.gd
const MOVE_SLOTS_HARD_LIMIT = 16;
const RARITIES = [0, 1, 2];
const ARCHANGEL_DIR = "res://data/archangel_forms/";
const ARCHANGEL_MOVE_DIR = "res://data/archangel_moves/";

const typePaths = new Set(elementalTypes.map(typePath));
const slotsAt = (form, grade) => (slotUpgrades[form] || []).filter((g) => g <= grade).length;

const error = (message) => ({ severity: "error", message });
const warning = (message) => ({ severity: "warning", message });

// With an archangel form the tape's own error covers its moves
export function checkSticker(sticker, form) {
  if (sticker === null) return [];
  const found = [];
  // Empty slot the game saves as null
  if (!sticker.sticker && !sticker.attributes?.length) return found;
  if (!moveList[sticker.sticker]) found.push(error(`Unknown move "${sticker.sticker}"`));
  if (sticker.sticker?.startsWith(ARCHANGEL_MOVE_DIR) && !form?.startsWith(ARCHANGEL_DIR)) {
    found.push({ ...error("Archangel move, players cannot obtain it"), move: moveList[sticker.sticker] });
  }
  if (!RARITIES.includes(sticker.rarity)) found.push(error(`Invalid rarity ${sticker.rarity}`));
  const attributes = sticker.attributes || [];
  if (sticker.rarity === 0 && attributes.length) found.push(warning("Common sticker has attributes"));

  for (const attr of attributes) {
    const info = stickerAttributes[attr.template_path];
    if (!info) {
      found.push(error(`Unknown attribute "${attr.template_path}"`));
      continue;
    }
    const field = info.value;
    if (field && info.range) {
      const value = attr[field] ?? 0;
      if (!Number.isInteger(value)) found.push(error(`${info.name} is not a whole number`));
      else if (value < info.range[0] || value > info.range[1]) {
        found.push(warning(`${info.name} is ${value}%, normal roll is ${info.range[0]}-${info.range[1]}%`));
      }
    }
    const status = statusAttributes[attr.template_path];
    if (status && !status.list.some((s) => s.path === attr[status.field])) {
      found.push(error(`${info.name} has an unknown status`));
    }
  }
  return found;
}

// Issues of a tape, sticker ones carry their slot index
export function checkTape(tape) {
  const found = [];
  const { form, grade, exp_points: exp } = tape;

  if (form && !monsterForms[form]) found.push(error(`Unknown species "${form}"`));
  if (form?.startsWith(ARCHANGEL_DIR)) found.push(error("Archangel form, players cannot obtain it"));
  if (!Number.isInteger(grade) || grade < 0) found.push(error(`Invalid grade ${grade}`));
  if (form && monsterForms[form] && Number.isInteger(grade) && grade >= 0) {
    if (!Number.isInteger(exp) || exp < 0) found.push(error(`Invalid exp ${exp}`));
    else if (exp >= expToNextGrade(form, grade)) found.push(warning("Exp is at or past the next grade"));
    const slots = tape.stat_increments?.move_slots || 0;
    if (slots < slotsAt(form, grade)) found.push(warning("Move slots are fewer than the grade upgrades give"));
  }

  const stickers = tape.stickers || [];
  if (stickers.length > MOVE_SLOTS_HARD_LIMIT) {
    found.push(warning(`${stickers.length} stickers, normal limit is ${MOVE_SLOTS_HARD_LIMIT}`));
  }
  // Tape level lists have no row to show the move, so name it
  stickers.forEach((sticker, i) => {
    for (const issue of checkSticker(sticker, form)) {
      const message = issue.move ? `Archangel move ${issue.move}, players cannot obtain it` : issue.message;
      found.push({ ...issue, message, sticker: i });
    }
  });

  for (const path of tape.type_override || []) {
    if (!typePaths.has(path)) found.push(error(`Unknown bootleg type "${path}"`));
  }
  if (tape.name && fitName(tape.name) !== tape.name) found.push(warning("Nickname is wider than the game allows"));
  return found;
}
