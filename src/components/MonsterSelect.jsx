import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { monsterForms } from "../data/monsterForms";

export default function MonsterSelect({ value, onChange, className }) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const optionRefs = useRef({});

  const filteredOptions = Object.entries(monsterForms).filter(([_, name]) =>
    name.toLowerCase().includes(query.toLowerCase())
  );

  const getIconPath = (path) =>
    `/icons/${path.includes("archangel") ? "archangels" : "species"}/${monsterForms[path]}.png`;

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: "absolute",
        top: `${rect.bottom + window.scrollY + 2}px`,
        left: `${rect.left + window.scrollX}px`,
        width: `${rect.width}px`,
        zIndex: 9999,
      });
      optionRefs.current[value].scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }
  }, [isOpen, value]);

  // Focus search input without scrolling
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      const scrollY = window.scrollY;
      searchInputRef.current.focus({ preventScroll: true });
      window.scrollTo(0, scrollY);
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isOpen && !dropdownRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <>
      <div className="relative">
        <button
          ref={buttonRef}
          onClick={() => setIsOpen(!isOpen)}
          className={`cb-select-button ${className || ""}`}
        >
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              {value && (
                <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  <img
                    src={getIconPath(value)}
                    alt=""
                    className="h-4 w-4 object-contain"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "block";
                    }}
                  />
                  <div className="text-xs font-bold hidden">?</div>
                </div>
              )}
              <span className="font-bold uppercase text-xs">
                {value ? monsterForms[value] : "-- SELECT --"}
              </span>
            </span>
            <span className="text-xs">▼</span>
          </span>
        </button>
      </div>

      {isOpen &&
        createPortal(
          <div ref={dropdownRef} style={dropdownStyle}>
            <div className="bg-[#f5f5dc] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col" style={{ maxHeight: '200px' }}>
              {/* Search */}
              <div className="p-2 bg-[#f5f5dc] border-b border-black">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full p-1 bg-[#e8e8d0] border border-black placeholder-gray-600 text-sm uppercase focus:outline-none"
                  placeholder="SEARCH..."
                // Removed autoFocus
                />
              </div>

              {/* Options */}
              <div className="overflow-y-auto flex-1">
                {filteredOptions.length > 0 ? (
                  filteredOptions.map(([path, name]) => (
                    <div
                      key={path}
                      ref={(el) => (optionRefs.current[path] = el)}
                      onClick={() => {
                        onChange(path);
                        setQuery("");
                        setIsOpen(false);
                      }}
                      className={`p-1 px-2 cursor-pointer flex items-center gap-2 transition-colors text-sm uppercase border-2 ${value === path
                          ? "bg-[#b19cd9] text-white border-[#b19cd9]"
                          : "hover:bg-[#b19cd9] hover:text-white border-transparent"
                        }`}
                    >
                      <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                        <img
                          src={getIconPath(path)}
                          alt={name}
                          className="h-4 w-4 object-contain"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                        <div className="text-xs font-bold hidden">?</div>
                      </div>
                      <span className="font-bold">{name}</span>
                    </div>
                  ))
                ) : (
                  <div className="p-2 text-center text-gray-600 text-xs uppercase">
                    NO MATCHES
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}