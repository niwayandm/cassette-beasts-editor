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
    <div className="min-h-screen bg-gray-100 p-6 font-mono">
      <div className="max-w-7xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">Cassette Beasts Save Editor</h1>

        <input
          type="file"
          accept=".gcpf"
          onChange={handleFileUpload}
          className="block w-full file:mr-4 file:py-2 file:px-4 file:rounded file:border-0
                     file:text-sm file:font-semibold file:bg-blue-500 file:text-white
                     hover:file:bg-blue-600 cursor-pointer"
        />

        {error && (
          <div className="text-red-600 bg-red-100 p-2 rounded">
            {error}
          </div>
        )}

        {jsonData && (
          <>
            <div className="flex justify-between items-center gap-4">
              <div className="flex gap-4">
                <button
                  className={`px-4 py-2 rounded ${tab === "party" ? "bg-blue-600 text-white" : "bg-gray-300"}`}
                  onClick={() => setTab("party")}
                >
                  Party
                </button>
                <button
                  className={`px-4 py-2 rounded ${tab === "raw" ? "bg-blue-600 text-white" : "bg-gray-300"}`}
                  onClick={() => setTab("raw")}
                >
                  Raw JSON
                </button>
              </div>

              <button
                onClick={handleDownload}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Download Save
              </button>
            </div>


            {tab === "party" && (
              <PartyEditor
                data={jsonData}
                onUpdate={(updated) => {
                  setJsonData(updated);
                  setJsonText(JSON.stringify(updated, null, 2));
                }}
              />
            )}

            {tab === "raw" && (
              <textarea
                value={jsonText}
                onChange={(e) => {
                  const value = e.target.value;
                  setJsonText(value);
                  try {
                    const parsed = JSON.parse(value);
                    setJsonData(parsed);
                  } catch {
                    // silent error on invalid JSON
                  }
                }}
                className="w-full h-96 p-4 border rounded shadow resize-y font-mono text-sm"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
