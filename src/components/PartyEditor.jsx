import { useState } from "react";
import TapeCard from "./TapeCard";
import TapeModal from "./TapeModal";
import { checkTape } from "../legality";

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
function LevelField({ value, onChange, label, min = 1, max = 100 }) {
  const [draft, setDraft] = useState(null);

  return (
    <label className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          const level = parseInt(e.target.value);
          if (!Number.isNaN(level)) onChange(Math.min(max, Math.max(min, level)));
        }}
        onBlur={() => setDraft(null)}
        className="w-16 sm:w-20 px-2 py-1 bg-white text-black border-2 border-black font-bold text-sm focus:outline-none focus:ring-2 focus:ring-white"
      />
    </label>
  );
}

// Cassette that opens its editor
function TapeSlot({ tape, onToggleFavorite, onEdit }) {
  return (
    <div className="px-1 pb-2">
      <div onClick={onEdit} className="cursor-pointer">
        <TapeCard
          form={tape.form}
          grade={tape.grade}
          favorite={tape.favorite}
          expPoints={tape.exp_points}
          nickname={tape.name}
          bootleg={tape.type_override?.length > 0}
          onToggleFavorite={onToggleFavorite}
          issues={checkTape(tape)}
          types={tape.type_override?.length ? tape.type_override : tape.type_native || []}
        />
      </div>

      {/* Edit Button */}
      <button
        type="button"
        onClick={onEdit}
        className="mt-3 w-full flex items-center justify-between px-3 py-1.5 bg-[#ebebeb] border-2 border-black text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-white"
      >
        <span>{tape.form ? `Grade ${tape.grade || 0}` : "Empty"}</span>
        <span>Edit</span>
      </button>
    </div>
  );
}

export default function PartyEditor({ data, onUpdate, view = "party" }) {
  const [activePartner, setActivePartner] = useState(Object.keys(data?.party?.partners || {})[0] || null);
  const [editing, setEditing] = useState(null);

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

  const tapeList = (owner) =>
    owner === "player" ? player.tapes || [] : partners[owner]?.tapes || [];

  const saveTape = (tape) => {
    const updated = { ...data };
    const { owner, index } = editing;
    const list = owner === "player" ? updated.party.player.tapes : updated.party.partners[owner].tapes;
    list[index] = tape;
    setEditing(null);
    onUpdate(updated);
  };

  return (
    <div className="space-y-6 p-2 sm:p-4">
      <div>
        {/* Party Panel */}
        {view === "party" && (
        <div className="cb-panel bg-white">
          <div className="cb-header flex items-center justify-between gap-4">
            <h3 className="text-lg sm:text-xl font-bold whitespace-nowrap">PARTY TAPES</h3>
            <LevelField label="Lvl" value={player.level || 1} onChange={(level) => handleLevelChange("player", level)} />
          </div>

          <div className="p-3 sm:p-6">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] items-start gap-x-6 gap-y-6">
              {playerTapes.map((tape, index) => (
                <TapeSlot
                  key={`player-${index}`}
                  tape={tape}
                  onToggleFavorite={() => handleChange("player", index, "favorite", !tape.favorite)}
                  onEdit={() => setEditing({ owner: "player", index })}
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
                <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] items-start gap-x-6 gap-y-6">
                  {(partners[activePartner].tapes || []).map((tape, index) => (
                    <TapeSlot
                      key={`${activePartner}-${index}`}
                      tape={tape}
                      onToggleFavorite={() => handleChange(activePartner, index, "favorite", !tape.favorite)}
                      onEdit={() => setEditing({ owner: activePartner, index })}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {editing && tapeList(editing.owner)[editing.index] && (
        <TapeModal
          key={`${editing.owner}-${editing.index}`}
          title={editing.owner === "player" ? "PARTY TAPE" : `${(partnerNameMap[editing.owner] || editing.owner).toUpperCase()}'S TAPE`}
          tape={tapeList(editing.owner)[editing.index]}
          onSave={saveTape}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}