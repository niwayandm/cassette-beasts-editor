import { Listbox } from "@headlessui/react";
import { Fragment, useState } from "react";
import { monsterForms } from "../data/monsterForms";

export default function MonsterSelect({ value, onChange }) {
  const [query, setQuery] = useState("");

  const filteredOptions = Object.entries(monsterForms).filter(([_, name]) =>
    name.toLowerCase().includes(query.toLowerCase())
  );

  const getIconPath = (path) =>
    `/icons/${path.includes("archangel") ? "archangels" : "species"}/${monsterForms[path]}.png`;

  return (
    <Listbox
      value={value}
      onChange={(val) => {
        setQuery("");
        onChange(val);
      }}
    >
      <div className="relative">
        <Listbox.Button className="relative w-full cursor-pointer rounded border bg-white p-2 text-left shadow focus:outline-none">
          <span className="flex items-center gap-2">
            {value && (
              <img
                src={getIconPath(value)}
                alt=""
                className="h-6 w-6 object-contain"
              />
            )}
            {monsterForms[value] || "-- Select Form --"}
          </span>
        </Listbox.Button>

        <Listbox.Options
          className="absolute z-10 mt-1 max-h-80 w-full overflow-auto rounded bg-white shadow-lg border text-sm"
        >
          <div className="p-2 border-b sticky top-0 bg-white z-10">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full p-2 border rounded text-sm"
              placeholder="Search..."
              autoFocus
            />
          </div>

          {filteredOptions.length === 0 && (
            <div className="p-2 text-gray-500 italic">No results</div>
          )}

          {filteredOptions.map(([path, name]) => (
            <Listbox.Option key={path} value={path} as={Fragment}>
              {({ active, selected }) => (
                <li
                  className={`flex items-center gap-2 p-2 cursor-pointer ${active ? "bg-blue-100" : ""
                    } ${selected ? "font-bold" : ""}`}
                >
                  <img
                    src={getIconPath(path)}
                    alt={name}
                    className="h-5 w-5 object-contain"
                  />
                  {name}
                </li>
              )}
            </Listbox.Option>
          ))}
        </Listbox.Options>

      </div>
    </Listbox>
  );
}
