import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { monsterForms } from "../data/monsterForms";

const isArchangelForm = (path) => path.includes("archangel");

const getIconPath = (path) =>
  `/icons/${isArchangelForm(path) ? "archangels" : "species"}/${monsterForms[path]}.png`;

// Idle GIF and still frame, only some archangels have a GIF
const getSpriteSources = (path, animate) => {
  if (isArchangelForm(path)) {
    const icon = getIconPath(path);
    return animate ? [`/icons/archangels-idle/${monsterForms[path]}.gif`, icon] : [icon];
  }
  const idle = `/icons/species-idle/${monsterForms[path]}`;
  return [animate ? `${idle}.gif` : `${idle}.png`, getIconPath(path)];
};

// Whole-number scaling keeps pixel art crisp
export function FormImage({ path, box, animate = false }) {
  const [size, setSize] = useState(null);
  const [failed, setFailed] = useState([]);
  const sources = getSpriteSources(path, animate);
  // Failed URLs stay failed when animate toggles
  const source = sources.find((s) => !failed.includes(s));

  useEffect(() => {
    setSize(null);
    setFailed([]);
  }, [path]);

  if (!source) {
    return (
      <div className="flex items-center justify-center text-2xl font-bold text-gray-500" style={{ width: box, height: box }}>
        ?
      </div>
    );
  }

  let style = { maxWidth: box, maxHeight: box };
  if (size) {
    const fit = box / Math.max(size.w, size.h);
    const pixelPerfect = fit >= 1;
    const scale = pixelPerfect ? Math.floor(fit) : fit;
    style = { width: size.w * scale, height: size.h * scale, imageRendering: pixelPerfect ? "pixelated" : "auto" };
  }

  return (
    <div className="flex items-center justify-center" style={{ width: box, height: box }}>
      <img
        src={source}
        alt=""
        style={style}
        onLoad={(e) => setSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
        onError={() => setFailed((f) => [...f, source])}
      />
    </div>
  );
}

function MonsterPicker({ value, onSelect, onClose }) {
  const [query, setQuery] = useState("");
  const [hovered, setHovered] = useState(null);
  const selectedRef = useRef(null);

  const options = Object.entries(monsterForms).filter(([, name]) =>
    name.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "center" });
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onMouseDown={onClose}>
      <div
        className="bg-[#ffffff] border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] max-w-5xl w-full max-h-[90vh] flex flex-col"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          className="text-white p-4 font-bold uppercase tracking-wider font-game"
          style={{ backgroundColor: "#ab75e8" }}
        >
          <h2 className="text-xl font-bold">SELECT MONSTER FORM</h2>
        </div>

        <div className="p-4 border-b-2 border-black bg-[#ebebeb]">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full p-2 bg-[#ffffff] border-2 border-black placeholder-gray-600 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#ab75e8]"
            placeholder="SEARCH..."
          />
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          {options.length === 0 ? (
            <div className="p-6 text-center text-gray-600 text-sm uppercase">NO MATCHES</div>
          ) : (
            <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(124px, 1fr))" }}>
              {options.map(([path, name]) => (
                <button
                  key={path}
                  ref={path === value ? selectedRef : null}
                  onClick={() => onSelect(path)}
                  title={name}
                  onMouseEnter={() => setHovered(path)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(path)}
                  onBlur={() => setHovered(null)}
                  className={`p-2 flex flex-col items-center gap-1 border-2 border-black transition-colors ${
                    path === value
                      ? "bg-[#ab75e8] text-white"
                      : isArchangelForm(path)
                        ? "bg-[#f3dc8f] hover:bg-[#ebcf73]"
                        : "bg-[#ebebeb] hover:bg-[#d9d9d9]"
                  }`}
                >
                  <FormImage path={path} box={100} animate={path === hovered} />
                  <span className="w-full text-xs font-bold uppercase truncate">{name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t-2 border-black flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 font-bold uppercase tracking-wider transition-all bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// Compact: button only
export default function MonsterSelect({ value, onChange, compact = false, buttonClassName = "cb-button-secondary w-full", label = "CHANGE SPECIES" }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {compact ? (
        <button onClick={() => setIsOpen(true)} className={buttonClassName}>
          <span>{label}</span>
        </button>
      ) : (
      <div className="flex items-center gap-4">
        <div className={`shrink-0 border-2 border-black ${value && isArchangelForm(value) ? "bg-[#f3dc8f]" : "bg-[#ebebeb]"}`}>
          {value ? (
            <FormImage path={value} box={128} animate />
          ) : (
            <div className="flex items-center justify-center text-3xl font-bold text-gray-500" style={{ width: 128, height: 128 }}>
              ?
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="font-bold uppercase text-sm truncate">
            {value ? monsterForms[value] || value : "-- NO FORM --"}
          </div>
          <button onClick={() => setIsOpen(true)} className="cb-button-secondary w-full">
            CHANGE
          </button>
        </div>
      </div>
      )}

      {isOpen && (
        <MonsterPicker
          value={value}
          onSelect={(path) => {
            onChange(path);
            setIsOpen(false);
          }}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
