import React from "react";
import { useRef, useState, useEffect } from "react";
import { Listbox } from "@headlessui/react";
import { moveList } from "../data/moveList";
import { stickerAttributes } from "../data/stickerAttributes";
import { statusAttributes, defaultStatusAmount } from "../data/statusEffects";
import { createPortal } from "react-dom";

function SearchSelect({ value, onChange, options, placeholder }) {
  const [query, setQuery] = useState("");
  const filtered = options.filter(({ name }) =>
    name.toLowerCase().includes(query.toLowerCase())
  );
  const selected = options.find((o) => o.value === value);
  const label = selected?.name || value;

  return (
    <Listbox
      value={value}
      onChange={(val) => {
        onChange(val);
        setQuery("");
      }}
    >
      <div className="relative flex-1">
        <Listbox.Button className="w-full p-2 bg-[#f5f5dc] border-2 border-black text-left hover:bg-[#e8e8d0] transition-colors focus:outline-none flex justify-between items-center">
          <span className="flex items-center gap-2 min-w-0">
            {selected?.icon && <img src={selected.icon} alt="" className="h-5 w-5 object-contain shrink-0" />}
            <span className="font-bold uppercase text-xs truncate">
              {label || placeholder}
            </span>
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
            {filtered.length === 0 ? (
              <div className="p-2 text-center text-gray-600 text-xs uppercase">
                NO MATCHES
              </div>
            ) : (
              filtered.map(({ value: optionValue, name, icon }) => (
                <Listbox.Option key={optionValue} value={optionValue}>
                  {({ selected, active }) => (
                    <li
                      className={`p-1 px-2 cursor-pointer text-sm uppercase font-bold transition-colors
                        ${active ? "bg-[#b19cd9] text-white" : ""}
                        ${selected ? "text-[#b19cd9]" : ""} ${icon ? "flex items-center gap-2" : ""}`}
                    >
                      {icon && <img src={icon} alt="" className="h-5 w-5 object-contain shrink-0" />}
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
  );
}

const attributeOptions = Object.entries(stickerAttributes).map(([value, { name }]) => ({ value, name }));
const statusOptions = Object.fromEntries(
  Object.entries(statusAttributes).map(([path, { list }]) => [
    path,
    list.map((s) => ({ value: s.path, name: s.name, icon: s.icon })),
  ])
);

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
  const [collapsed, setCollapsed] = useState(stickers.map(() => true));
  const [animating, setAnimating] = useState(null);

  const toggleCollapsed = (index) => {
    setCollapsed((prev) => prev.map((c, i) => (i === index ? !c : c)));
    // Keep the body clipped while it animates so dropdowns don't poke out mid-transition
    setAnimating(index);
    setTimeout(() => setAnimating(null), 300);
  };

  const updateSticker = (index, fn) => {
    setLocalStickers((prev) => prev.map((s, i) => (i === index ? fn(s) : s)));
  };

  const updateAttrs = (index, fn) => {
    updateSticker(index, (s) => ({ ...s, attributes: fn(s.attributes ?? []) }));
  };

  const handleUpdate = (index, field, value) => {
    updateSticker(index, (s) => ({ ...s, [field]: value }));
  };

  const handleAddAttribute = (index) => {
    updateAttrs(index, (attrs) => [...attrs, { template_path: "", stat_value: 0 }]);
  };

  const handleRemoveAttribute = (index, attrIndex) => {
    updateAttrs(index, (attrs) => attrs.filter((_, j) => j !== attrIndex));
  };

  const handleAttrTypeChange = (index, attrIndex, path) => {
    const valueField = stickerAttributes[path]?.value;
    const status = statusAttributes[path];
    const next = {
      template_path: path,
      ...(valueField ? { [valueField]: 0 } : {}),
      // Status attributes are only valid with a status, so start on the first one in the game's list
      ...(status
        ? { [status.field]: status.list[0].path, amount: defaultStatusAmount(status.list, status.list[0].path) }
        : {}),
    };
    updateAttrs(index, (attrs) => attrs.map((a, j) => (j === attrIndex ? next : a)));
  };

  const handleStatusChange = (index, attrIndex, field, list, path) => {
    updateAttrs(index, (attrs) =>
      attrs.map((a, j) => (j === attrIndex ? { ...a, [field]: path, amount: defaultStatusAmount(list, path) } : a))
    );
  };

  const handleAttrChange = (index, attrIndex, field, value) => {
    updateAttrs(index, (attrs) => attrs.map((a, j) => (j === attrIndex ? { ...a, [field]: value } : a)));
  };

  const handleSave = () => {
    onSave(
      localStickers.map((s) => {
        // Common stickers can't carry attributes, and an attribute with no type is just a blank row
        const attributes = s.rarity > 0 ? (s.attributes ?? []).filter((a) => a.template_path) : [];
        return s.sticker || attributes.length > 0 ? { ...s, attributes } : null;
      })
    );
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
    setCollapsed((prev) => [...prev, false]);
  };

  const handleRemoveSticker = (index) => {
    const updated = [...localStickers];
    updated.splice(index, 1);
    const updatedQueries = [...searchQueries];
    updatedQueries.splice(index, 1);
    setLocalStickers(updated);
    setSearchQueries(updatedQueries);
    setCollapsed((prev) => prev.filter((_, i) => i !== index));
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
                onClick={handleSave}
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
                <div
                  onClick={() => toggleCollapsed(i)}
                  className={`bg-[#9b84c9] text-white p-3 font-bold flex justify-between items-center cursor-pointer select-none border-black transition-[border-width] ${collapsed[i] ? "border-b-0" : "border-b-2"}`}
                >
                  <span className="font-bold flex items-center gap-2 min-w-0">
                    <span
                      className={`text-xs transition-transform duration-300 ${collapsed[i] ? "-rotate-90" : ""}`}
                    >
                      ▼
                    </span>
                    <span>STICKER {i + 1}</span>
                    {collapsed[i] && (
                      <span className="truncate text-xs uppercase font-semibold opacity-80">
                        {moveList[sticker.sticker] ? `· ${moveList[sticker.sticker]}` : ""}
                      </span>
                    )}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveSticker(i);
                    }}
                    className="text-white hover:text-red-300 font-bold"
                  >
                    ✕ REMOVE
                  </button>
                </div>

                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${collapsed[i] ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}
                >
                <div className={`min-h-0 ${collapsed[i] || animating === i ? "overflow-hidden" : ""}`}>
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
                          onClick={() => handleAddAttribute(i)}
                          className="px-4 py-2 font-bold uppercase tracking-wider transition-all bg-[#57b8d9] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] text-xs"
                        >
                          ADD ATTRIBUTE
                        </button>
                      </div>

                      {(sticker.attributes || []).map((attr, j) => {
                        const info = stickerAttributes[attr.template_path];
                        const status = statusAttributes[attr.template_path];
                        const selectedStatus = status?.list.find((s) => s.path === attr[status.field]);
                        const valueField = attr.stat_value !== undefined ? "stat_value"
                          : attr.chance !== undefined ? "chance"
                            : info?.value || null;
                        const hasValue = valueField !== null;
                        const current = hasValue ? (attr[valueField] ?? 0) : null;
                        const range = hasValue ? info?.range : null;
                        const outOfRange = range && (current < range[0] || current > range[1]);

                        return (
                          <div key={j} className="mb-3">
                            <div className="flex gap-2 items-center">
                              <SearchSelect
                                value={attr.template_path || ""}
                                onChange={(path) => handleAttrTypeChange(i, j, path)}
                                options={attributeOptions}
                                placeholder="-- SELECT ATTRIBUTE --"
                              />
                              <div className="relative w-24">
                                <input
                                  type="number"
                                  min="0"
                                  disabled={!hasValue}
                                  value={hasValue ? current : ""}
                                  onChange={(e) => {
                                    const numValue = e.target.value === "" ? 0 : parseInt(e.target.value);
                                    handleAttrChange(i, j, valueField, numValue);
                                  }}
                                  className={`w-full p-2 pr-7 bg-white border-2 focus:outline-none focus:ring-2 focus:ring-[#b19cd9] font-semibold text-xs disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed ${outOfRange ? "border-amber-500" : "border-black"}`}
                                  placeholder={hasValue ? "0" : "—"}
                                />
                                {hasValue && (
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-600 pointer-events-none">
                                    %
                                  </span>
                                )}
                              </div>
                              <button
                                onClick={() => handleRemoveAttribute(i, j)}
                                className="text-red-500 hover:text-red-700 font-bold"
                                title="Remove"
                              >
                                ✕
                              </button>
                            </div>
                            {status && (
                              <div className="mt-2">
                                <div className="flex gap-2 items-center">
                                  <span className="w-16 shrink-0 text-xs font-bold uppercase">Status</span>
                                  <SearchSelect
                                    value={attr[status.field] || ""}
                                    onChange={(path) => handleStatusChange(i, j, status.field, status.list, path)}
                                    options={statusOptions[attr.template_path]}
                                    placeholder="-- SELECT STATUS --"
                                  />
                                </div>
                                {selectedStatus && (
                                  <p className="mt-1 ml-[4.5rem] flex items-center gap-2 text-xs text-gray-600">
                                    <img src={selectedStatus.icon} alt="" className="h-6 w-6 object-contain shrink-0" />
                                    {selectedStatus.description}
                                  </p>
                                )}
                              </div>
                            )}
                            {info && (
                              <p className="mt-1 text-xs text-gray-600">
                                {info.description}
                                {range && ` · Normal roll: ${range[0]}–${range[1]}%`}
                              </p>
                            )}
                            {outOfRange && (
                              <p className="mt-1 text-xs font-bold text-amber-700">
                                ⚠ {current}% is outside the normal in-game roll ({range[0]}–{range[1]}%).
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {sticker.rarity === 0 && (
                    <p className="text-xs italic text-gray-600">Common stickers do not support attributes.</p>
                  )}
                </div>
                </div>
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