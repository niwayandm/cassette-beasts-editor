import React from "react";
import { useRef, useState, useEffect } from "react";
import { Listbox } from "@headlessui/react";
import { moveList } from "../data/moveList";
import { createPortal } from "react-dom";

export default function StickerEditor({ stickers = [], onSave, onClose }) {
  const cardRefs = useRef([]);
  const [localStickers, setLocalStickers] = useState(
    stickers.map((s) =>
      s && typeof s === "object"
        ? { ...s }
        : { sticker: "", rarity: 0, attributes: [] }
    )
  );
  const [searchQueries, setSearchQueries] = useState(stickers.map(() => ""));

  const handleUpdate = (index, field, value) => {
    const updated = [...localStickers];
    updated[index] = { ...updated[index], [field]: value };
    setLocalStickers(updated);
  };

  const handleAttrChange = (index, attrIndex, field, value) => {
    const updated = [...localStickers];
    const attrs = [...(updated[index].attributes || [])];
    attrs[attrIndex] = { ...attrs[attrIndex], [field]: value };
    updated[index].attributes = attrs;
    setLocalStickers(updated);
  };

  const handleAddSticker = () => {
    setLocalStickers((prev) => {
      const updated = [...prev, { sticker: "", rarity: 0, attributes: [] }];
      setTimeout(() => {
        const lastRef = cardRefs.current[updated.length - 1];
        if (lastRef) {
          lastRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 0);
      return updated;
    });
    setSearchQueries((prev) => [...prev, ""]);
  };

  const handleRemoveSticker = (index) => {
    const updated = [...localStickers];
    updated.splice(index, 1);
    const updatedQueries = [...searchQueries];
    updatedQueries.splice(index, 1);
    setLocalStickers(updated);
    setSearchQueries(updatedQueries);
  };

  // Rarity toggle
  const RarityToggle = ({ value, onChange }) => (
    <div className="flex gap-2">
      {[
        { label: "Common", val: 0 },
        { label: "Uncommon", val: 1 },
        { label: "Rare", val: 2 },
      ].map(({ label, val }) => (
        <button
          key={val}
          onClick={() => onChange(val)}
          className={`px-4 py-1 rounded font-bold uppercase border-2 transition-all
            ${value === val
              ? "bg-[#b19cd9] text-white border-[#b19cd9]"
              : "bg-white text-black border-black hover:bg-[#e8e8d0]"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );


  return createPortal(
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-15 p-4">
      <div
        className="bg-[#f5f5dc] border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] max-w-5xl w-full max-h-[90vh] flex flex-col"
        style={{
          clipPath: 'polygon(0 8px, 8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px))'
        }}
      >
        <div className="bg-[#b19cd9] text-white p-4 font-bold uppercase tracking-wider"
          style={{
            background: 'linear-gradient(to bottom, #b19cd9 0%, #9b84c9 100%)',
            clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 20px) 100%, 0 100%)'
          }}>
          <h2 className="text-xl font-bold">EDIT STICKERS</h2>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="flex justify-between mb-6">
            <button
              onClick={handleAddSticker}
              className="px-4 py-2 font-bold uppercase tracking-wider transition-all bg-[#57b8d9] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
            >
              ADD STICKER
            </button>
            <div className="space-x-2">
              <button
                onClick={onClose}
                className="px-8 py-3 font-bold uppercase tracking-wider transition-all bg-gray-500 text-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px]"
              >
                CANCEL
              </button>
              <button
                onClick={() => onSave(
                  localStickers.map((s) =>
                    s.sticker || s.attributes.length > 0 ? s : null
                  )
                )}
                className="px-8 py-3 font-bold uppercase tracking-wider transition-all bg-[#66c266] text-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px]"
              >
                SAVE
              </button>
            </div>
          </div>

          {localStickers.map((sticker, i) => {
            if (!sticker || typeof sticker !== "object") {
              console.warn(`Sticker at index ${i} is invalid:`, sticker);
              return null; // Skip rendering this broken entry
            }

            const query = searchQueries[i] || "";
            const filteredMoves = Object.entries(moveList).filter(([_, name]) =>
              name.toLowerCase().includes(query.toLowerCase())
            );
            const setQuery = (val) => {
              const updated = [...searchQueries];
              updated[i] = val;
              setSearchQueries(updated);
            };

            if (!cardRefs.current[i]) cardRefs.current[i] = React.createRef();

            return (
              <div
                key={i}
                ref={cardRefs.current[i]}
                className="bg-[#e8e8d0] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-4"
              >
                <div className="bg-[#9b84c9] text-white p-3 font-bold flex justify-between items-center border-b-2 border-black">
                  <span className="font-bold">STICKER {i + 1}</span>
                  <button
                    onClick={() => handleRemoveSticker(i)}
                    className="text-white hover:text-red-300 font-bold"
                  >
                    ✕ REMOVE
                  </button>
                </div>

                <div className="p-4 space-y-4">
                  {/* Move Selection */}
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">Move Name</label>
                    <Listbox
                      value={sticker.sticker}
                      onChange={(val) => {
                        handleUpdate(i, "sticker", val);
                        setQuery("");
                      }}
                    >
                      <div className="relative">
                        <Listbox.Button className="w-full p-2 bg-[#f5f5dc] border-2 border-black text-left hover:bg-[#e8e8d0] transition-colors focus:outline-none flex justify-between items-center">
                          <span className="font-bold uppercase text-sm">
                            {moveList[sticker.sticker] || "-- SELECT MOVE --"}
                          </span>
                          <span className="text-xs">▼</span>
                        </Listbox.Button>

                        <Listbox.Options className="absolute z-10 mt-1 w-full bg-[#f5f5dc] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col" style={{ maxHeight: '200px' }}>
                          <div className="p-2 bg-[#f5f5dc] border-b border-black">
                            <input
                              type="text"
                              value={query}
                              onChange={(e) => setQuery(e.target.value)}
                              className="w-full p-1 bg-[#e8e8d0] border border-black placeholder-gray-600 text-sm uppercase focus:outline-none"
                              placeholder="SEARCH..."
                            />
                          </div>

                          <div className="overflow-y-auto" style={{ maxHeight: '150px' }}>
                            {filteredMoves.length === 0 ? (
                              <div className="p-2 text-center text-gray-600 text-xs uppercase">
                                NO MATCHES
                              </div>
                            ) : (
                              filteredMoves.map(([path, name]) => (
                                <Listbox.Option key={path} value={path}>
                                  {({ selected, active }) => (
                                    <li
                                      className={`p-1 px-2 cursor-pointer text-sm uppercase font-bold transition-colors
                                        ${active ? "bg-[#b19cd9] text-white" : ""}
                                        ${selected ? "text-[#b19cd9]" : ""}`}
                                    >
                                      {name}
                                    </li>
                                  )}
                                </Listbox.Option>
                              ))
                            )}
                          </div>
                        </Listbox.Options>
                      </div>
                    </Listbox>
                  </div>

                  {/* Rarity */}
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">Rarity</label>
                    <RarityToggle
                      value={sticker.rarity}
                      onChange={(val) => handleUpdate(i, "rarity", val)}
                    />
                  </div>

                  {/* Attributes */}
                  {sticker.rarity > 0 && (
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-bold uppercase">Attributes</label>
                        <button
                          onClick={() => {
                            const updated = [...localStickers];
                            updated[i].attributes = [...(updated[i].attributes || []), {
                              template_path: "",
                              stat_value: 0
                            }];
                            setLocalStickers(updated);
                          }}
                          className="px-4 py-2 font-bold uppercase tracking-wider transition-all bg-[#57b8d9] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] text-xs"
                        >
                          ADD ATTRIBUTE
                        </button>
                      </div>

                      {(sticker.attributes || []).map((attr, j) => (
                        <div key={j} className="flex gap-2 items-center mb-2">
                          <input
                            type="text"
                            value={attr.template_path || ""}
                            onChange={(e) =>
                              handleAttrChange(i, j, "template_path", e.target.value)
                            }
                            className="flex-1 p-2 bg-white border-2 border-black focus:outline-none focus:ring-2 focus:ring-[#b19cd9] font-semibold text-xs"
                            placeholder="res://data/sticker_attributes/heal.tres"
                          />
                          <input
                            type="number"
                            value={
                              attr.stat_value !== undefined ? attr.stat_value :
                                attr.chance !== undefined ? attr.chance :
                                  ""
                            }
                            onChange={(e) => {
                              const valueField = attr.stat_value !== undefined ? "stat_value" : "chance";
                              const numValue = e.target.value === "" ? 0 : parseInt(e.target.value);
                              handleAttrChange(i, j, valueField, numValue);
                            }}
                            className="w-20 p-2 bg-white border-2 border-black focus:outline-none focus:ring-2 focus:ring-[#b19cd9] font-semibold text-xs"
                            placeholder="0"
                          />
                          <button
                            onClick={() => {
                              const updated = [...localStickers];
                              updated[i].attributes.splice(j, 1);
                              setLocalStickers(updated);
                            }}
                            className="text-red-500 hover:text-red-700 font-bold"
                            title="Remove"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {sticker.rarity === 0 && (
                    <p className="text-xs italic text-gray-600">Common stickers do not support attributes.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}