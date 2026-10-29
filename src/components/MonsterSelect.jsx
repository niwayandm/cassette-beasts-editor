import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { monsterForms } from "../data/monsterForms";

const isArchangelForm = (path) => path.includes("archangel");

const getIconPath = (path) =>
  `/icons/${isArchangelForm(path) ? "archangels" : "species"}/${monsterForms[path]}.png`;

// Species have an idle animation (GIF) plus a still of its first frame; archangels only have a static icon
const getSpriteSources = (path, animate) => {
  if (isArchangelForm(path)) return [getIconPath(path)];
  const idle = `/icons/species-idle/${monsterForms[path]}`;
  return [animate ? `${idle}.gif` : `${idle}.png`, getIconPath(path)];
};

// Species sprites are pixel art, so they are scaled by whole numbers to stay crisp
// (and smoothly shrunk if they are bigger than the box). Archangel icons are just fitted to the box.
function FormImage({ path, box, animate = false }) {
  const [size, setSize] = useState(null);
  const [sourceIndex, setSourceIndex] = useState(0);
  const sources = getSpriteSources(path, animate);

  useEffect(() => {
    setSize(null);
    setSourceIndex(0);
  }, [path]);

  if (sourceIndex >= sources.length) {
    return (
      <div className="flex items-center justify-center text-2xl font-bold text-gray-500" style={{ width: box, height: box }}>
        ?
      </div>
    );
  }

  let style = { maxWidth: box, maxHeight: box };
  if (size) {
    const fit = box / Math.max(size.w, size.h);
    const pixelPerfect = !isArchangelForm(path) && fit >= 1;
    const scale = pixelPerfect ? Math.floor(fit) : fit;
    style = { width: size.w * scale, height: size.h * scale, imageRendering: pixelPerfect ? "pixelated" : "auto" };
  }

  return (
    <div className="flex items-center justify-center" style={{ width: box, height: box }}>
      <img
        src={sources[Math.min(sourceIndex, sources.length - 1)]}
        alt=""
        style={style}
        onLoad={(e) => setSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
        onError={() => setSourceIndex((i) => i + 1)}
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
        className="bg-[#f5f5dc] border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] max-w-5xl w-full max-h-[90vh] flex flex-col"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          className="text-white p-4 font-bold uppercase tracking-wider"
          style={{ background: "linear-gradient(to bottom, #b19cd9 0%, #9b84c9 100%)" }}
        >
          <h2 className="text-xl font-bold">SELECT MONSTER FORM</h2>
        </div>

        <div className="p-4 border-b-2 border-black bg-[#e8e8d0]">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full p-2 bg-[#f5f5dc] border-2 border-black placeholder-gray-600 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#b19cd9]"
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
                      ? "bg-[#b19cd9] text-white"
                      : isArchangelForm(path)
                        ? "bg-[#f3dc8f] hover:bg-[#ebcf73]"
                        : "bg-[#e8e8d0] hover:bg-[#d8d8c0]"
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

export default function MonsterSelect({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-4">
        <div className={`shrink-0 border-2 border-black ${value && isArchangelForm(value) ? "bg-[#f3dc8f]" : "bg-[#e8e8d0]"}`}>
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
