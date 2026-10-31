import { useRef, useState, useEffect } from "react";
import { Listbox } from "@headlessui/react";
import { Trash2 } from "lucide-react";
import { checkSticker } from "../legality";
import IssueBadge from "./IssueBadge";
import { moveList } from "../data/moveList";
import { stickerAttributes } from "../data/stickerAttributes";
import { statusAttributes, defaultStatusAmount } from "../data/statusEffects";

export function SearchSelect({ value, onChange, options, placeholder, searchable = true, buttonClassName }) {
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
      <div className="relative flex-1 min-w-0">
        <Listbox.Button className={buttonClassName || "w-full px-2 py-1 bg-white border-2 border-black text-left cursor-pointer hover:bg-[#ebebeb] transition-colors focus:outline-none focus:ring-2 focus:ring-[#ab75e8] flex justify-between items-center gap-2"}>
          <span className="flex items-center gap-2 min-w-0">
            {selected?.icon && <img src={selected.icon} alt="" className="h-5 w-5 object-contain shrink-0" />}
            <span className="font-game font-bold text-lg truncate">
              {label || placeholder}
            </span>
          </span>
          <span className="text-xs">▼</span>
        </Listbox.Button>

        <Listbox.Options className="absolute z-10 mt-1 w-full bg-[#ffffff] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col" style={{ maxHeight: '200px' }}>
          {searchable && (
            <div className="p-2 bg-[#ffffff] border-b border-black">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full p-1 bg-[#ebebeb] border border-black placeholder-gray-600 text-sm uppercase focus:outline-none"
                placeholder="SEARCH..."
              />
            </div>
          )}

          <div className="overflow-y-auto" style={{ maxHeight: searchable ? '150px' : '200px' }}>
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
                        ${active ? "bg-[#ab75e8] text-white" : ""}
                        ${selected ? "text-[#ab75e8]" : ""} ${icon ? "flex items-center gap-2" : ""}`}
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

// Game rarity text colours
const rarityColors = ["#000", "#225d31", "#35379d"];

const rarityOptions = [
  { label: "Common", val: 0 },
  { label: "Uncommon", val: 1 },
  { label: "Rare", val: 2 },
];

function RarityToggle({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {rarityOptions.map(({ label, val }) => (
        <button
          key={val}
          type="button"
          onClick={() => onChange(val)}
          className={`cb-game-button !w-auto ${value === val ? "active" : ""}`}
        >
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

const moveOptions = Object.entries(moveList).map(([value, name]) => ({ value, name }));
const attributeOptions = Object.entries(stickerAttributes).map(([value, { name }]) => ({ value, name }));
const statusOptions = Object.fromEntries(
  Object.entries(statusAttributes).map(([path, { list }]) => [
    path,
    list.map((s) => ({ value: s.path, name: s.name, icon: s.icon })),
  ])
);

// Editor-only id for card keys, removed on save
let nextStickerId = 0;
const newStickerId = () => ++nextStickerId;
const emptySticker = () => ({ _id: newStickerId(), sticker: "", rarity: 0, attributes: [] });

export default function StickerEditor({ stickers = [], onChange }) {
  const cardRefs = useRef(new Map());
  const pendingScrollId = useRef(null);
  const [localStickers, setLocalStickers] = useState(() =>
    stickers.map((s) =>
      s && typeof s === "object"
        ? { ...s, _id: newStickerId() }
        : emptySticker()
    )
  );
  const [collapsed, setCollapsed] = useState(() => new Set(localStickers.map((s) => s._id)));
  const [animating, setAnimating] = useState(null);

  useEffect(() => {
    if (pendingScrollId.current === null) return;
    cardRefs.current.get(pendingScrollId.current)?.scrollIntoView({ behavior: "smooth", block: "start" });
    pendingScrollId.current = null;
  }, [localStickers]);

  const toggleCollapsed = (id) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
    // Clip the body during the animation
    setAnimating(id);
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
      // Start on the first status in the game's list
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

  const handleAddSticker = () => {
    const sticker = emptySticker();
    pendingScrollId.current = sticker._id;
    setLocalStickers((prev) => [...prev, sticker]);
  };

  const handleRemoveSticker = (index) => {
    setLocalStickers((prev) => prev.filter((_, i) => i !== index));
  };

  // Report cleaned stickers after each edit
  const onChangeRef = useRef(onChange);
  const initial = useRef(localStickers);
  useEffect(() => {
    onChangeRef.current = onChange;
  });
  useEffect(() => {
    if (localStickers === initial.current) return;
    onChangeRef.current(
      localStickers.map((sticker) => {
        const s = { ...sticker };
        delete s._id;
        // Drop attributes on Common and blank attribute rows
        const attributes = s.rarity > 0 ? (s.attributes ?? []).filter((a) => a.template_path) : [];
        return s.sticker || attributes.length > 0 ? { ...s, attributes } : null;
      })
    );
  }, [localStickers]);

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={handleAddSticker}
          className="cb-game-button !w-auto"
        >
          <span>Add Sticker</span>
        </button>
      </div>

      {localStickers.map((sticker, i) => {
        const id = sticker._id;
        const isCollapsed = collapsed.has(id);

        return (
          <div
            key={id}
            ref={(el) => {
              if (el) cardRefs.current.set(id, el);
              else cardRefs.current.delete(id);
            }}
            className="border-b-2 border-black/15"
          >
            {/* Sticker Row */}
            <div
              onClick={() => toggleCollapsed(id)}
              className="flex justify-between items-center gap-3 px-2 py-1.5 cursor-pointer select-none hover:bg-black/5"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className={`text-xs transition-transform duration-300 ${isCollapsed ? "-rotate-90" : ""}`}>
                  ▼
                </span>
                <span
                  className={`truncate font-game font-bold text-xl ${moveList[sticker.sticker] ? "" : "text-gray-500"}`}
                  style={{ color: moveList[sticker.sticker] ? rarityColors[sticker.rarity] : undefined }}
                >
                  {moveList[sticker.sticker] || `Empty Slot ${i + 1}`}
                </span>
              </span>
              <span className="flex items-center gap-3 shrink-0">
                <IssueBadge issues={checkSticker(sticker)} size={16} />
                <span className="font-game font-bold text-lg text-gray-500">{rarityOptions[sticker.rarity]?.label}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveSticker(i);
                  }}
                  aria-label="Remove sticker"
                  title="Remove sticker"
                  className="flex items-center gap-1 px-2 py-0.5 bg-white border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-colors font-game font-bold text-base cursor-pointer"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </span>
            </div>

            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}
            >
            <div className={`min-h-0 ${isCollapsed || animating === id ? "overflow-hidden" : ""}`}>
            <div className="p-4 space-y-4 bg-white/60 border-t-2 border-[#3fbb9f]">
              {/* Move Selection */}
              <div>
                <label className="block font-game font-bold text-base text-gray-500">Move Name</label>
                <SearchSelect
                  value={sticker.sticker}
                  onChange={(val) => handleUpdate(i, "sticker", val)}
                  options={moveOptions}
                  placeholder="-- SELECT MOVE --"
                />
              </div>

              {/* Rarity */}
              <div>
                <label className="block font-game font-bold text-base text-gray-500 mb-1">Rarity</label>
                <RarityToggle
                  value={sticker.rarity}
                  onChange={(val) => handleUpdate(i, "rarity", val)}
                />
              </div>

              {/* Attributes */}
              {sticker.rarity > 0 && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="font-game font-bold text-base text-gray-500">Attributes</label>
                    <button
                      onClick={() => handleAddAttribute(i)}
                      className="cb-game-button !w-auto"
                    >
                      <span>Add Attribute</span>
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
                              className={`w-full px-2 py-1 pr-7 bg-white border-2 focus:outline-none focus:ring-2 focus:ring-[#ab75e8] font-game font-bold text-lg disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed ${outOfRange ? "border-amber-500" : "border-black"}`}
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
                            className="shrink-0 p-1.5 bg-white border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                            title="Remove attribute"
                            aria-label="Remove attribute"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                        {status && (
                          <div className="mt-2">
                            <div className="flex gap-2 items-center">
                              <span className="w-16 shrink-0 font-game font-bold text-base text-gray-500">Status</span>
                              <SearchSelect
                                value={attr[status.field] || ""}
                                onChange={(path) => handleStatusChange(i, j, status.field, status.list, path)}
                                options={statusOptions[attr.template_path]}
                                placeholder="-- SELECT STATUS --"
                              />
                            </div>
                            {selectedStatus && (
                              <p className="mt-1 ml-[4.5rem] flex items-center gap-2 font-game text-base text-gray-600">
                                <img src={selectedStatus.icon} alt="" className="h-6 w-6 object-contain shrink-0" />
                                {selectedStatus.description}
                              </p>
                            )}
                          </div>
                        )}
                        {info && (
                          <p className="mt-1 font-game text-base text-gray-600">
                            {info.description}
                            {range && ` · Normal roll: ${range[0]}–${range[1]}%`}
                          </p>
                        )}
                        {outOfRange && (
                          <p className="mt-1 font-game text-base font-bold text-amber-700">
                            ⚠ {current}% is outside the normal in-game roll ({range[0]}–{range[1]}%).
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {sticker.rarity === 0 && (
                <p className="font-game text-base italic text-gray-600">Common stickers do not support attributes.</p>
              )}
            </div>
            </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
