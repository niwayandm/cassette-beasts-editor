import { createElement, useRef, useState } from "react";
import { Archive, Download, FileText, Upload, Users, UserRound } from "lucide-react";
import { unpackGCPF, repackGCPF } from "./gcpf";
import PartyEditor from "./components/PartyEditor";
import StoredTapesEditor from "./components/StoredTapesEditor";

const TABS = [
  { id: "file", label: "File", icon: FileText },
  { id: "party", label: "Party", icon: Users, needsSave: true },
  { id: "partner", label: "Partners", icon: UserRound, needsSave: true },
  { id: "stored", label: "Stored Tapes", icon: Archive, needsSave: true },
];

export default function App() {
  const [jsonText, setJsonText] = useState("");
  const [jsonData, setJsonData] = useState(null);
  const [filename, setFilename] = useState("");
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("file");
  const fileInput = useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFilename(file.name);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const unpacked = await unpackGCPF(arrayBuffer);
      const parsed = JSON.parse(unpacked);
      setJsonText(JSON.stringify(parsed, null, 2));
      setJsonData(parsed);
      setTab("party");
    } catch (err) {
      setError("Failed to unpack file: " + err.message);
    }
  };

  const handleUpdate = (updated) => {
    setJsonData(updated);
    setJsonText(JSON.stringify(updated, null, 2));
  };

  const handleDownload = () => {
    try {
      const blob = repackGCPF(jsonText);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename.replace(/\.gcpf$/, "_edited.gcpf");
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError("Failed to repack file: " + err.message);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated checkered background */}
      <div className="absolute inset-0 checkered-bg"></div>
      
      <div className="relative z-10 p-3 sm:p-5">
        <div className="max-w-[110rem] mx-auto space-y-6">
          {/* Title Panel */}
          <div className="cb-panel">
            <div className="cb-header">
              <h1 className="text-2xl font-bold">CASSETTE BEASTS SAVE EDITOR</h1>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-start gap-6">
            {/* Side Navigation */}
            <nav className="cb-panel md:w-56 shrink-0 p-2 flex flex-wrap md:flex-col gap-1" aria-label="Sections">
              {TABS.map(({ id, label, icon, needsSave }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  disabled={needsSave && !jsonData}
                  aria-current={tab === id ? "page" : undefined}
                  className={`cb-nav-item ${tab === id ? "active" : ""}`}
                >
                  {createElement(icon, { size: 20 })}
                  {label}
                </button>
              ))}
            </nav>

            <div className="min-w-0 flex-1 space-y-6">
              {error && (
                <div className="cb-panel border-red-600">
                  <div className="cb-header bg-red-600">
                    <span className="text-lg font-bold">ERROR</span>
                  </div>
                  <div className="p-4 font-semibold">
                    {error}
                  </div>
                </div>
              )}

              {/* File Panel */}
              {tab === "file" && (
                <div className="cb-panel">
                  <div className="cb-header">
                    <span className="text-lg font-bold">SAVE FILE</span>
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="flex flex-wrap gap-3">
                      <button onClick={() => fileInput.current.click()} className="cb-game-button !w-52">
                        <span className="flex items-center gap-2">
                          <Upload size={20} />
                          Load Save
                        </span>
                      </button>
                      <button
                        onClick={handleDownload}
                        disabled={!jsonData}
                        className="cb-game-button active !w-52 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <span className="flex items-center gap-2">
                          <Download size={20} />
                          Download Save
                        </span>
                      </button>
                      <input
                        ref={fileInput}
                        type="file"
                        accept=".gcpf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                    {filename && (
                      <p className="mt-3 font-game font-bold text-xl">
                        <span className="text-gray-500">Loaded:</span> {filename}
                      </p>
                    )}

                    {/* Backup Reminder */}
                    <p className="mt-4 p-3 font-game font-bold text-lg cb-game-cream border-2 border-black">
                      Always back up your save file before editing! Edited saves can't be reverted and this editor is not guaranteed to be bug-free.
                    </p>
                  </div>
                </div>
              )}

              {/* Content Panel */}
              {jsonData && tab !== "file" && (
                <div className="cb-panel bg-white">
                  {tab === "stored" ? (
                    <StoredTapesEditor data={jsonData} onUpdate={handleUpdate} />
                  ) : (
                    <PartyEditor view={tab} data={jsonData} onUpdate={handleUpdate} />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}