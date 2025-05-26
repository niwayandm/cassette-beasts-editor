import { useState } from "react";
import { unpackGCPF, repackGCPF } from "./gcpf";

export default function App() {
  const [jsonText, setJsonText] = useState("");
  const [filename, setFilename] = useState("");
  const [error, setError] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFilename(file.name);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const unpacked = await unpackGCPF(arrayBuffer);
      setJsonText(unpacked);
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
      <div className="max-w-4xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">Cassette Beasts Save Editor</h1>

        <input
          type="file"
          accept=".gcpf"
          onChange={handleFileUpload}
          className="block w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0
                     file:text-sm file:font-semibold file:bg-blue-500 file:text-white
                     hover:file:bg-blue-600 cursor-pointer"
        />

        {error && (
          <div className="text-red-600 bg-red-100 p-2 rounded">
            {error}
          </div>
        )}

        {jsonText && (
          <>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full h-96 p-4 border rounded shadow resize-y font-mono text-sm"
            />

            <button
              onClick={handleDownload}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Download Edited Save
            </button>
          </>
        )}
      </div>
    </div>
  );
}
