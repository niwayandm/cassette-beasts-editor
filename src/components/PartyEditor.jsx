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

export default function PartyEditor({ data, onUpdate }) {
  const player = data?.party?.player || {};
  const playerTapes = player.tapes || [];
  const partners = data?.party?.partners || {};
  const [activePartner, setActivePartner] = useState(Object.keys(partners)[0] || null);
  const [editingStickers, setEditingStickers] = useState(null); // { owner, index, stickers }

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
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
      {/* Player Panel */}
      <div className="md:col-span-7">
        <h2 className="text-xl font-bold mb-4">Player's Tapes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {playerTapes.map((tape, index) => (
            <div key={`player-${index}`} className="p-4 border bg-white rounded shadow relative">

              <div className="flex justify-between items-start mb-2">
                <div className="font-semibold">Tape #{index + 1}</div>
                <button
                  onClick={() => openStickerEditor("player", index)}
                  className="bg-blue-500 text-white text-sm px-2 py-1 rounded hover:bg-blue-600"
                >
                  Stickers
                </button>
              </div>

              <label className="text-sm block mb-1">Form</label>
              <MonsterSelect
                value={tape.form || ""}
                onChange={(val) => handleChange("player", index, "form", val)}
              />

              <label className="text-sm block mb-1 mt-2">Level</label>
              <input
                type="number"
                value={player.level || 1}
                onChange={(e) => handleLevelChange("player", parseInt(e.target.value))}
                className="w-full p-2 border rounded"
              />
            </div>
          ))}
        </div>

      </div>

      {/* Partners Panel */}
      <div className="md:col-span-5">
        <h2 className="text-xl font-bold mb-4">Partners</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.keys(partners).map((id) => {
            const displayName = partnerNameMap[id] || id;
            return (
              <button
                key={id}
                onClick={() => setActivePartner(id)}
                className={`px-4 py-1 rounded ${activePartner === id
                  ? "bg-blue-600 text-white"
                  : "bg-gray-300"
                  }`}
              >
                {displayName}
              </button>
            );
          })}
        </div>

        {activePartner && partners[activePartner] && (
          <div className="space-y-4">
            {(partners[activePartner].tapes || []).map((tape, index) => (
              <div key={`${activePartner}-${index}`} className="p-4 border bg-white rounded shadow">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-semibold">Tape</div>
                  <button
                    onClick={() => openStickerEditor(activePartner, index)}
                    className="bg-blue-500 text-white text-sm px-2 py-1 rounded hover:bg-blue-600"
                  >
                    Stickers
                  </button>
                </div>

                <label className="text-sm block mb-1">Form</label>
                <MonsterSelect
                  value={tape.form || ""}
                  onChange={(val) => handleChange("player", index, "form", val)}
                />
                <label className="text-sm block mb-1">Level</label>
                <input
                  type="number"
                  value={partners[activePartner].level || 1}
                  onChange={(e) =>
                    handleLevelChange(activePartner, parseInt(e.target.value))
                  }
                  className="w-full p-2 border rounded"
                />
              </div>
            ))}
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


