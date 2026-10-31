import { useState } from "react";
import { createPortal } from "react-dom";
import MonsterSelect, { FormImage } from "./MonsterSelect";
import StickerEditor, { SearchSelect } from "./StickerEditor";
import { fitName } from "../data/nameWidth";
import { elementalTypes, typePath } from "../data/elementalTypes";
import { expToNextGrade } from "../data/expCurves";
import { slotUpgrades } from "../data/slotUpgrades";
import { monsterForms } from "../data/monsterForms";
import { checkTape } from "../legality";

// Game has no grade cap, stars and stats stop growing at 5
const MAX_GRADE = 99;

// Star tile is 29x30
const STAR_WIDTH = 29 / 30;

const typeKey = (path) => path?.split("/").pop().replace(".tres", "");

const capitalize = (id) => id[0].toUpperCase() + id.slice(1);

const slotsAt = (form, grade) => (slotUpgrades[form] || []).filter((g) => g <= grade).length;

// Tape with a new grade, slots and exp kept in step
function withGrade(tape, grade) {
  // Grade upgrades add the move slots
  const stat_increments = { ...tape.stat_increments };
  const slots = Math.max(0, (stat_increments.move_slots || 0) - slotsAt(tape.form, tape.grade || 0) + slotsAt(tape.form, grade));
  if (slots) stat_increments.move_slots = slots;
  else delete stat_increments.move_slots;

  // Keep exp below the new threshold
  const exp_points = Math.min(tape.exp_points || 0, expToNextGrade(tape.form, grade) - 1);
  return { ...tape, grade, stat_increments, exp_points };
}

// Bootleg type of a tape
function BootlegSelect({ tape, onChange }) {
  const current = tape.type_override?.[0] || "";
  const native = tape.type_native || [];
  // Game never gives a bootleg its own species type
  const options = [
    { value: "", name: "Not a bootleg" },
    ...elementalTypes
      .filter((id) => typePath(id) === current || !native.includes(typePath(id)))
      .map((id) => ({ value: typePath(id), name: capitalize(id), icon: `/icons/types/${id}.png` })),
  ];

  return (
    <SearchSelect
      value={current}
      onChange={(path) => onChange(path ? [path] : [])}
      options={options}
      placeholder="Not a bootleg"
      searchable={false}
      buttonClassName="w-full px-2 py-1 bg-white border-2 border-black text-left cursor-pointer flex justify-between items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#ab75e8]"
    />
  );
}

function GradeField({ value, onChange }) {
  const [draft, setDraft] = useState(null);

  return (
    <input
      type="number"
      min={0}
      max={MAX_GRADE}
      value={draft ?? value}
      aria-label="Grade"
      onChange={(e) => {
        setDraft(e.target.value);
        const grade = parseInt(e.target.value);
        if (!Number.isNaN(grade)) onChange(Math.min(MAX_GRADE, Math.max(0, grade)));
      }}
      onBlur={() => setDraft(null)}
      className="w-full px-2 py-1 bg-white border-2 border-black font-game font-bold text-lg focus:outline-none focus:ring-2 focus:ring-[#ab75e8]"
    />
  );
}

export default function TapeModal({ tape, title, onSave, onClose }) {
  const [draft, setDraft] = useState(tape);

  const set = (field, value) => setDraft((d) => ({ ...d, [field]: value }));

  const issues = checkTape(draft);
  const stars = Math.min(5, Math.max(0, draft.grade ?? 0));
  const types = draft.type_override?.length ? draft.type_override : draft.type_native || [];
  const type = typeKey(types[0]);
  const exp = draft.form ? Math.min(1, Math.max(0, (draft.exp_points ?? 0) / expToNextGrade(draft.form, draft.grade || 0))) : 0;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 p-2 sm:p-4">
      <div className="bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] max-w-5xl w-full max-h-[92vh] flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto sm:overflow-hidden grid grid-cols-1 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          {/* Tape Pane */}
          <div className="sm:overflow-y-auto">
            {/* Title Bar */}
            <div
              className="cb-header !p-3 sm:!p-4 !pb-3"
              style={{ "--cut": "56px" }}
            >
              <p className="text-xs opacity-80">{title}</p>
              <div className="flex items-center justify-between gap-4">
                <h2 className="min-w-0 truncate text-3xl normal-case leading-tight">
                  {draft.name || monsterForms[draft.form] || "Empty tape"}
                </h2>
                {stars > 0 && (
                  <span
                    role="img"
                    aria-label={`${stars} stars`}
                    className="block h-5 shrink-0"
                    style={{
                      width: `${stars * 20 * STAR_WIDTH}px`,
                      backgroundImage: "url(/icons/ui/grade.png)",
                      backgroundSize: "auto 100%",
                      backgroundRepeat: "repeat-x",
                    }}
                  />
                )}
              </div>
              {type && (
                <div className="mt-1 flex items-center gap-2 text-xl normal-case">
                  <img src={`/icons/types/${type}.png`} alt="" className="h-6 w-6 border-2 border-white" />
                  {capitalize(type)}
                </div>
              )}
            </div>

            <div className="px-3 sm:px-4 pb-4">
              {/* Exp Strip */}
              {draft.form && (
                <div role="progressbar" aria-label="Experience" className="h-2 mt-2 bg-[#332876]">
                  <div className="h-full bg-[#6078EB]" style={{ width: `${exp * 100}%` }} />
                </div>
              )}

              {/* Portrait */}
              <div className="flex justify-center py-2">
                {draft.form ? (
                  <FormImage path={draft.form} box={173} animate />
                ) : (
                  <div className="h-[173px] flex items-center text-6xl font-bold text-gray-400">?</div>
                )}
              </div>

              {/* Tape Fields */}
              <div className="grid grid-cols-[1fr_5rem] gap-x-3 gap-y-2 px-1">
                <label className="col-span-2">
                  <span className="block font-game font-bold text-base text-gray-500">Nickname</span>
                  <input
                    type="text"
                    value={draft.name || ""}
                    onChange={(e) => set("name", fitName(e.target.value))}
                    placeholder={monsterForms[draft.form] || "Nickname"}
                    aria-label="Nickname"
                    className="w-full px-2 py-1 bg-white border-2 border-black font-game font-bold text-lg placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ab75e8]"
                  />
                </label>
                <div className="min-w-0">
                  <span className="block font-game font-bold text-base text-gray-500">Bootleg Type</span>
                  <BootlegSelect tape={draft} onChange={(val) => set("type_override", val)} />
                </div>
                <label>
                  <span className="block font-game font-bold text-base text-gray-500">Grade</span>
                  <GradeField value={draft.grade || 0} onChange={(grade) => setDraft((d) => withGrade(d, grade))} />
                </label>
              </div>

              {/* Tape Issues */}
              {issues.length > 0 && (
                <div className="mt-4 mx-1 p-2 cb-game-cream border-2 border-black font-game font-bold text-base">
                  {issues.map((issue, i) => (
                    <p key={i} className={issue.severity === "error" ? "text-[#c0302d]" : "text-[#8a6a00]"}>
                      {issue.sticker !== undefined && `Sticker ${issue.sticker + 1}: `}
                      {issue.message}
                    </p>
                  ))}
                </div>
              )}

              {/* Tape Actions */}
              <div className="space-y-1.5 px-1 mt-4">
                <MonsterSelect
                  compact
                  value={draft.form || ""}
                  onChange={(form) => set("form", form)}
                  buttonClassName="cb-game-button"
                  label="Change Species"
                />
                <button
                  type="button"
                  onClick={() => set("favorite", !draft.favorite)}
                  aria-pressed={!!draft.favorite}
                  className="cb-game-button flex items-center justify-center gap-2"
                >
                  <img
                    src="/icons/ui/favorite.png"
                    alt=""
                    className={`h-5 w-auto ${draft.favorite ? "" : "opacity-30 grayscale"}`}
                  />
                  <span>{draft.favorite ? "Unfavourite" : "Favourite"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Stickers Pane */}
          <div className="cb-game-cream border-t-4 sm:border-t-0 sm:border-l-4 border-black p-3 sm:p-4 sm:overflow-y-auto">
            <h3 className="font-game font-bold text-3xl mb-2">Stickers</h3>
            <StickerEditor stickers={tape.stickers || []} onChange={(stickers) => set("stickers", stickers)} />
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t-4 border-black flex justify-end gap-3">
          <button onClick={onClose} className="cb-game-button !w-40">
            <span>Cancel</span>
          </button>
          <button onClick={() => onSave(draft)} className="cb-game-button active !w-40">
            <span>Save</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
