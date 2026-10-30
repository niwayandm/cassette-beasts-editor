import { useState, Fragment } from "react";
import MonsterSelect from "./MonsterSelect";
import StickerEditor from "./StickerEditor";
import TapeCard from "./TapeCard";

const partnerNameMap = {
  kayleigh: "Kayleigh",
  barkley: "Barkley",
  dog: "Barkley",
  viola: "Viola",
  morgante: "Morgante",
  eugene: "Eugene",
  felix: "Felix",
  meredith: "Meredith",
  sunny: "Sunny"
};

const PartnerIcon = ({ id, className = "w-6 h-6" }) => {
  const name = partnerNameMap[id];
  if (!name) return null;
  return (
    <img
      src={`/icons/partners/${name.toLowerCase()}.png`}
      alt=""
      className={`${className} object-cover border-2 border-black bg-[#ebebeb] shrink-0`}
      style={{ imageRendering: "auto" }}
    />
  );
};

// Level of the character or partner
function LevelField({ value, onChange, label }) {
  const [draft, setDraft] = useState(null);

  return (
    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
      {label}
      <input
        type="number"
        min="1"
        max="100"
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          const level = parseInt(e.target.value);
          if (!Number.isNaN(level)) onChange(Math.min(100, Math.max(1, level)));
        }}
        onBlur={() => setDraft(null)}
        className="w-16 sm:w-20 px-2 py-1 bg-white text-black border-2 border-black font-bold text-sm focus:outline-none focus:ring-2 focus:ring-white"
      />
    </label>
  );
}

// Cassette with its actions
function TapeSlot({ tape, onChangeForm, onEditStickers }) {
  return (
    <div className="@container px-1 sm:px-3 pb-6">
      <TapeCard
        form={tape.form}
        grade={tape.grade}
        favorite={tape.favorite}
        types={tape.type_override?.length ? tape.type_override : tape.type_native || []}
      />

      <div className="mt-6 grid grid-cols-1 @[20rem]:grid-cols-2 gap-3">
        <MonsterSelect compact value={tape.form || ""} onChange={onChangeForm} />
        <button onClick={onEditStickers} className="cb-button-secondary w-full">
          EDIT STICKERS
        </button>
      </div>
    </div>
  );
}

export default function PartyEditor({ data, onUpdate, view = "party" }) {
  const [activePartner, setActivePartner] = useState(Object.keys(data?.party?.partners || {})[0] || null);
  const [editingStickers, setEditingStickers] = useState(null);

  const player = data?.party?.player || {};
  const playerTapes = player.tapes || [];
  const partners = data?.party?.partners || {};

  const handleChange = (owner, index, field, value) => {
    const updated = { ...data };
    const tapeList = owner === "player"
      ? updated.party.player.tapes
      : updated.party.partners[owner].tapes;
    tapeList[index] = { ...tapeList[index], [field]: value };
    onUpdate(updated);
  };

  const handleLevelChange = (owner, value) => {
    const updated = { ...data };
    if (owner === "player") {
      updated.party.player.level = value;
    } else {
      updated.party.partners[owner].level = value;
    }
    onUpdate(updated);
  };

  const openStickerEditor = (owner, index) => {
    const tapeList = owner === "player"
      ? player.tapes
      : partners[owner]?.tapes || [];
    const stickers = tapeList[index]?.stickers || [];

    setEditingStickers({ owner, index, stickers });
  };

  const saveStickers = (updatedStickers) => {
    const updated = { ...data };
    const { owner, index } = editingStickers;

    const targetList = owner === "player"
      ? updated.party.player.tapes
      : updated.party.partners[owner].tapes;

    targetList[index].stickers = updatedStickers;
    setEditingStickers(null);
    onUpdate(updated);
  };

  return (
    <div className="space-y-6 p-2 sm:p-6">
      <div>
        {/* Party Panel */}
        {view === "party" && (
        <div className="cb-panel bg-white">
          <div className="cb-header flex items-center justify-between gap-4">
            <h3 className="text-lg sm:text-xl font-bold whitespace-nowrap">PARTY TAPES</h3>
            <LevelField label="Lvl" value={player.level || 1} onChange={(level) => handleLevelChange("player", level)} />
          </div>

          <div className="p-3 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-6">
              {playerTapes.map((tape, index) => (
                <TapeSlot
                  key={`player-${index}`}
                  tape={tape}
                  onChangeForm={(val) => handleChange("player", index, "form", val)}
                  onEditStickers={() => openStickerEditor("player", index)}
                />
              ))}
            </div>
          </div>
        </div>

        )}

        {/* Partners Panel */}
        {view === "partner" && (
        <div className="cb-panel bg-white">
          <div className="cb-header flex items-center justify-between gap-4">
            <h3 className="text-lg sm:text-xl font-bold whitespace-nowrap">PARTNER TAPES</h3>
            {activePartner && partners[activePartner] && (
              <LevelField
                label="Lvl"
                value={partners[activePartner].level || 1}
                onChange={(level) => handleLevelChange(activePartner, level)}
              />
            )}
          </div>

          <div className="p-3 sm:p-6">
            {/* Partner Tabs */}
            <div className="cb-tab-container mb-4">
              {Object.keys(partners).map((id) => {
                const displayName = partnerNameMap[id] || id;
                return (
                  <button
                    key={id}
                    onClick={() => setActivePartner(id)}
                    className={`cb-partner-tab ${activePartner === id ? "active" : ""}`}
                  >
                    <span className="flex items-center gap-2">
                      <PartnerIcon id={id} />
                      {displayName.toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Partner's Tapes */}
            {activePartner && partners[activePartner] && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-6">
                  {(partners[activePartner].tapes || []).map((tape, index) => (
                    <TapeSlot
                      key={`${activePartner}-${index}`}
                      tape={tape}
                      onChangeForm={(val) => handleChange(activePartner, index, "form", val)}
                      onEditStickers={() => openStickerEditor(activePartner, index)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {editingStickers && (
        <StickerEditor
          stickers={editingStickers.stickers}
          onSave={saveStickers}
          onClose={() => setEditingStickers(null)}
        />
      )}
    </div>
  );
}