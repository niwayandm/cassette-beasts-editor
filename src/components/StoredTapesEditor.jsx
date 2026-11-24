import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import TapeSlot from "./TapeSlot";
import TapeModal from "./TapeModal";
import { SearchSelect } from "./StickerEditor";
import { monsterForms } from "../data/monsterForms";

const PAGE_SIZES = [10, 25, 50, 100];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "favorites", label: "Favorites" },
  { id: "bootlegs", label: "Bootlegs" },
];

const tapeName = (tape) => tape.name || monsterForms[tape.form] || "";
const grade = (tape) => tape.grade || 0;

// Same order as the game's storage, by name then highest grade
const byName = (a, b) => tapeName(a.tape).localeCompare(tapeName(b.tape)) || grade(b.tape) - grade(a.tape);

const SORTS = [
  { value: "name", name: "Name", compare: byName },
  { value: "species", name: "Species", compare: (a, b) => (monsterForms[a.tape.form] || "").localeCompare(monsterForms[b.tape.form] || "") || byName(a, b) },
  { value: "grade", name: "Grade", compare: (a, b) => grade(a.tape) - grade(b.tape) || byName(a, b) },
];

const matches = (tape, filter) =>
  filter === "favorites" ? tape.favorite : filter === "bootlegs" ? tape.type_override?.length > 0 : true;

const selectClass =
  "w-full px-2 py-1 bg-white border-2 border-black text-left cursor-pointer flex justify-between items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#ab75e8]";

export default function StoredTapesEditor({ data, onUpdate }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("name");
  const [descending, setDescending] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);

  const tapes = useMemo(() => data?.tape_collection?.tapes || [], [data]);

  // Keep the save index with each tape
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const { compare } = SORTS.find((s) => s.value === sort);
    return tapes
      .map((tape, index) => ({ tape, index }))
      .filter(({ tape }) => matches(tape, filter))
      .filter(({ tape }) => !q || tapeName(tape).toLowerCase().includes(q) || (monsterForms[tape.form] || "").toLowerCase().includes(q))
      .sort(descending ? (a, b) => compare(b, a) : compare);
  }, [tapes, query, filter, sort, descending]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages - 1);
  const shown = visible.slice(current * pageSize, (current + 1) * pageSize);

  const setTape = (index, tape) => {
    const updated = { ...data, tape_collection: { ...data.tape_collection } };
    updated.tape_collection.tapes = tapes.map((t, i) => (i === index ? tape : t));
    onUpdate(updated);
  };

  // Any change to the list goes back to the first page
  const reset = (setter) => (value) => {
    setter(value);
    setPage(0);
  };

  return (
    <div className="p-2 sm:p-4">
      <div className="cb-panel bg-white">
        <div className="cb-header flex items-center justify-between gap-4">
          <h3 className="text-lg sm:text-xl font-bold whitespace-nowrap">STORED TAPES</h3>
          <span className="font-game font-bold text-lg">{tapes.length} Tapes</span>
        </div>

        <div className="p-3 sm:p-6">
          {/* Search And Filters */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <input
              type="text"
              value={query}
              onChange={(e) => reset(setQuery)(e.target.value)}
              placeholder="Search..."
              aria-label="Search stored tapes"
              className="cb-game-input !w-full sm:!w-64"
            />
            <div className="flex flex-wrap gap-2">
              {FILTERS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => reset(setFilter)(id)}
                  className={`cb-game-button !w-auto !px-5 ${filter === id ? "active" : ""}`}
                >
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Sort And Page Size */}
            <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
              <div className="flex items-center gap-2">
                <span className="font-game font-bold text-base text-gray-500">Sort</span>
                <div className="w-36 flex">
                  <SearchSelect
                    value={sort}
                    onChange={reset(setSort)}
                    options={SORTS}
                    searchable={false}
                    buttonClassName={selectClass}
                  />
                </div>
                <button
                  onClick={() => reset(setDescending)(!descending)}
                  aria-label={descending ? "Descending" : "Ascending"}
                  title={descending ? "Descending" : "Ascending"}
                  className="cb-game-button !w-auto !px-3"
                >
                  <span className="flex items-center gap-1">
                    {descending ? <ArrowDown size={18} /> : <ArrowUp size={18} />}
                    {descending ? "Desc" : "Asc"}
                  </span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-game font-bold text-base text-gray-500">Show</span>
                <div className="w-24 flex">
                  <SearchSelect
                    value={pageSize}
                    onChange={reset(setPageSize)}
                    options={PAGE_SIZES.map((n) => ({ value: n, name: String(n) }))}
                    searchable={false}
                    buttonClassName={selectClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Pager */}
          {pages > 1 && (
            <div className="mb-4 flex items-center justify-center gap-4">
              <button
                onClick={() => setPage(current - 1)}
                disabled={current === 0}
                className="cb-game-button !w-28 sm:!w-32 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Previous</span>
              </button>
              <span className="font-game font-bold text-lg whitespace-nowrap">
                Page {current + 1} / {pages}
              </span>
              <button
                onClick={() => setPage(current + 1)}
                disabled={current >= pages - 1}
                className="cb-game-button !w-28 sm:!w-32 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Next</span>
              </button>
            </div>
          )}

          {/* Tape Grid */}
          {visible.length === 0 ? (
            <p className="py-8 text-center font-game font-bold text-xl text-gray-500">
              {tapes.length === 0 ? "No stored tapes" : "No matching tapes"}
            </p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] items-start gap-x-6 gap-y-6">
              {shown.map(({ tape, index }) => (
                <TapeSlot
                  key={index}
                  tape={tape}
                  onToggleFavorite={() => setTape(index, { ...tape, favorite: !tape.favorite })}
                  onEdit={() => setEditing(index)}
                />
              ))}
            </div>
          )}

        </div>
      </div>

      {editing !== null && tapes[editing] && (
        <TapeModal
          key={editing}
          title="STORED TAPE"
          tape={tapes[editing]}
          onSave={(tape) => {
            setTape(editing, tape);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
