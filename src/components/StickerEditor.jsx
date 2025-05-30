import React from "react";
import { useRef, useState, useEffect } from "react";
import { Listbox } from "@headlessui/react";
import { moveList } from "../data/moveList";

export default function StickerEditor({ stickers = [], onSave, onClose }) {
  const cardRefs = useRef([]);
  const [localStickers, setLocalStickers] = useState([...stickers]);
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
      const updated = [...prev, { sticker: "", rarity: 1, attributes: [] }];
      // After state update, scroll to the last element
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold mb-4">Edit Stickers</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none font-bold px-2 mb-4"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="flex justify-between mb-4">
          <button
            onClick={handleAddSticker}
            className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
          >
            Add Sticker
          </button>
          <div className="space-x-2">
            <button
              onClick={() => onSave(localStickers)}
              className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
            >
              Save
            </button>
          </div>
        </div>

        {localStickers.map((sticker, i) => {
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
              className="border rounded p-4 mb-4 bg-gray-50 space-y-2"
            >
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm">Move Name</label>
                <button
                  onClick={() => handleRemoveSticker(i)}
                  className="text-red-600 hover:text-red-800 text-sm font-semibold"
                >
                  ✕ Remove Sticker
                </button>
              </div>
              <Listbox
                value={sticker.sticker}
                onChange={(val) => {
                  handleUpdate(i, "sticker", val);
                  setQuery(""); // reset after select
                }}
              >
                <div className="relative">
                  <Listbox.Button className="w-full p-2 border rounded text-left text-sm bg-white">
                    {moveList[sticker.sticker] || "-- Select Move --"}
                  </Listbox.Button>

                  <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto bg-white border rounded shadow text-sm">
                    <div className="sticky top-0 bg-white border-b p-2">
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="w-full p-1 border rounded text-sm"
                        placeholder="Search moves..."
                      />
                    </div>

                    {filteredMoves.length === 0 ? (
                      <div className="p-2 text-gray-500 italic">No results</div>
                    ) : (
                      filteredMoves.map(([path, name]) => (
                        <Listbox.Option key={path} value={path}>
                          {({ selected, active }) => (
                            <li
                              className={`cursor-pointer px-2 py-1 ${selected ? "font-bold" : ""
                                } ${active ? "bg-blue-100" : ""}`}
                            >
                              {name}
                            </li>
                          )}
                        </Listbox.Option>
                      ))
                    )}
                  </Listbox.Options>
                </div>
              </Listbox>

              <label className="block text-sm mt-2">Rarity</label>
              <select
                value={sticker.rarity}
                onChange={(e) => handleUpdate(i, "rarity", parseInt(e.target.value))}
                className="w-full p-2 border rounded text-sm"
              >
                {[1, 2, 3, 4, 5].map((val) => (
                  <option key={val} value={val}>
                    {val}
                  </option>
                ))}
              </select>

              <div className="mb-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm font-medium">Attributes</label>
                  <button
                    onClick={() => {
                      const updated = [...localStickers];
                      updated[i].attributes = [...(updated[i].attributes || []), {
                        template_path: "",
                        stat_value: 0
                      }];
                      setLocalStickers(updated);
                    }}
                    className="text-blue-600 hover:underline text-xs"
                  >
                    + Add Attribute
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
                      className="flex-1 p-1 border rounded text-xs"
                      placeholder="res://data/sticker_attributes/heal.tres"
                    />
                    <input
                      type="number"
                      value={attr.stat_value ?? attr.chance ?? ""}
                      onChange={(e) =>
                        handleAttrChange(
                          i,
                          j,
                          attr.stat_value !== undefined ? "stat_value" : "chance",
                          parseInt(e.target.value)
                        )
                      }
                      className="w-20 p-1 border rounded text-xs"
                      placeholder="Value"
                    />
                    <button
                      onClick={() => {
                        const updated = [...localStickers];
                        updated[i].attributes.splice(j, 1);
                        setLocalStickers(updated);
                      }}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold"
                      title="Remove"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
