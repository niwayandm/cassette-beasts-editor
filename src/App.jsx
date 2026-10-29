import { useState } from "react";
import { unpackGCPF, repackGCPF } from "./gcpf";
import PartyEditor from "./components/PartyEditor";

export default function App() {
  const [jsonText, setJsonText] = useState("");
  const [jsonData, setJsonData] = useState(null);
  const [filename, setFilename] = useState("");
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("party");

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
    } catch (err) {
      setError("Failed to unpack file: " + err.message);
    }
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
      
      <div className="relative z-10 p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Title Panel */}
          <div className="cb-panel">
            <div className="cb-header">
              <h1 className="text-2xl font-bold">CASSETTE BEASTS SAVE EDITOR</h1>
            </div>
          </div>

          {/* File Upload Panel */}
          <div className="cb-panel">
            <div className="cb-header">
              <span className="text-lg font-bold">LOAD SAVE FILE</span>
            </div>
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <input
                  type="file"
                  accept=".gcpf"
                  onChange={handleFileUpload}
                  className="block w-full file:mr-4 file:py-3 file:px-6 file:rounded-none file:border-2 file:border-black
                           file:text-sm file:font-bold file:bg-[#b19cd9] file:text-white file:uppercase
                           hover:file:bg-[#9b84c9] cursor-pointer file:transition-colors"
                />
                <button
                  onClick={handleDownload}
                  disabled={!jsonData}
                  className="cb-button shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  DOWNLOAD SAVE
                </button>
              </div>
              {filename && (
                <p className="mt-2 text-sm font-semibold">Loaded: {filename}</p>
              )}
              <p className="mt-3 p-3 text-sm font-semibold text-white border-2 border-black bg-gradient-to-b from-[#b19cd9] to-[#9b84c9]">
                REMINDER: Always back up your save file before editing! Edited saves can't be reverted and this editor is not guaranteed to be bug-free.
              </p>
            </div>
          </div>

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

          {jsonData && (
            <>
              {/* Tab Navigation */}
              <div className="cb-panel">
                <div className="flex">
                  <button
                    className={`cb-tab ${tab === "party" ? "active" : ""}`}
                    onClick={() => setTab("party")}
                  >
                    PARTY TAPES
                  </button>
                  <button
                    className={`cb-tab ${tab === "partner" ? "active" : ""}`}
                    onClick={() => setTab("partner")}
                  >
                    PARTNER TAPES
                  </button>
                </div>
              </div>

              {/* Content Panel */}
              <div className="cb-panel">
                <PartyEditor
                  view={tab}
                  data={jsonData}
                  onUpdate={(updated) => {
                    setJsonData(updated);
                    setJsonText(JSON.stringify(updated, null, 2));
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}