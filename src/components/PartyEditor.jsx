import { useState, Fragment } from "react";
import MonsterSelect from "./MonsterSelect";
import StickerEditor from "./StickerEditor";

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
      className={`${className} object-cover border-2 border-black bg-[#e8e8d0] shrink-0`}
      style={{ imageRendering: "auto" }}
    />
  );
};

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
    <div className="space-y-6 p-6">
      <div>
        {/* Party Panel */}
        {view === "party" && (
        <div className="cb-panel">
          <div className="cb-header">
            <h3 className="text-xl font-bold">PARTY TAPES</h3>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {playerTapes.map((tape, index) => (
                <div key={`player-${index}`} className="cb-tape-card">
                  <div className="cb-tape-header">
                    <span className="font-bold">TAPE {index + 1}</span>
                    <span className="text-sm">LVL {player.level || 1}</span>
                  </div>

                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block text-sm font-bold uppercase mb-1">Monster Form</label>
                      <MonsterSelect
                        value={tape.form || ""}
                        onChange={(val) => handleChange("player", index, "form", val)}
                        className="cb-select"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold uppercase mb-1">Level</label>
                      <input
                        type="number"
                        value={player.level || 1}
                        onChange={(e) => handleLevelChange("player", parseInt(e.target.value))}
                        className="cb-input"
                        min="1"
                        max="100"
                      />
                    </div>

                    <button
                      onClick={() => openStickerEditor("player", index)}
                      className="cb-button-secondary w-full"
                    >
                      EDIT STICKERS
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        )}

        {/* Partners Panel */}
        {view === "partner" && (
        <div className="cb-panel">
          <div className="cb-header">
            <h3 className="text-xl font-bold">PARTNER TAPES</h3>
          </div>

          <div className="p-6">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(partners[activePartner].tapes || []).map((tape, index) => (
                  <div key={`${activePartner}-${index}`} className="cb-tape-card">
                    <div className="cb-tape-header cb-tape-header-alt">
                      <span className="font-bold flex items-center gap-2">
                        <PartnerIcon id={activePartner} className="w-8 h-8" />
                        {(partnerNameMap[activePartner] || activePartner).toUpperCase()}'S TAPE
                      </span>
                      <span className="text-sm">LVL {partners[activePartner].level || 1}</span>
                    </div>

                    <div className="p-4 space-y-4">
                      <div>
                        <label className="block text-sm font-bold uppercase mb-1">Monster Form</label>
                        <MonsterSelect
                          value={tape.form || ""}
                          onChange={(val) => handleChange(activePartner, index, "form", val)}
                          className="cb-select"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold uppercase mb-1">Level</label>
                        <input
                          type="number"
                          value={partners[activePartner].level || 1}
                          onChange={(e) => handleLevelChange(activePartner, parseInt(e.target.value))}
                          className="cb-input"
                          min="1"
                          max="100"
                        />
                      </div>

                      <button
                        onClick={() => openStickerEditor(activePartner, index)}
                        className="cb-button-secondary w-full"
                      >
                        EDIT STICKERS
                      </button>
                    </div>
                  </div>
                ))}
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