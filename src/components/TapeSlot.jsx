import TapeCard from "./TapeCard";
import { checkTape } from "../legality";

// Cassette that opens its editor
export default function TapeSlot({ tape, onToggleFavorite, onEdit }) {
  return (
    <div className="px-1 pb-2">
      <div onClick={onEdit} className="cursor-pointer">
        <TapeCard
          form={tape.form}
          grade={tape.grade}
          favorite={tape.favorite}
          expPoints={tape.exp_points}
          nickname={tape.name}
          bootleg={tape.type_override?.length > 0}
          onToggleFavorite={onToggleFavorite}
          issues={checkTape(tape)}
          types={tape.type_override?.length ? tape.type_override : tape.type_native || []}
        />
      </div>

      {/* Edit Button */}
      <button
        type="button"
        onClick={onEdit}
        className="mt-3 w-full flex items-center justify-between px-3 py-1.5 bg-[#ebebeb] border-2 border-black text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-white"
      >
        <span>{tape.form ? `Grade ${tape.grade || 0}` : "Empty"}</span>
        <span>Edit</span>
      </button>
    </div>
  );
}
