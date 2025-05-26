import { decompressSync, compressSync } from "fflate";

const GCPF_MAGIC = new TextEncoder().encode("GCPF");
const BLOCK_SIZE = 4096;
const COMPRESSION_MODE = 3;

function readUInt32LE(view, offset) {
  return view.getUint32(offset, true);
}

function writeUInt32LE(view, offset, value) {
  view.setUint32(offset, value, true);
}

export async function unpackGCPF(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const uint8 = new Uint8Array(arrayBuffer);
  let offset = 0;

  // Check magic header
  if (!uint8.slice(0, 4).every((b, i) => b === GCPF_MAGIC[i])) {
    throw new Error("Invalid GCPF header");
  }
  offset += 4;

  const compressionMode = readUInt32LE(view, offset); offset += 4;
  const blockSize = readUInt32LE(view, offset); offset += 4;
  const rawSize = readUInt32LE(view, offset); offset += 4;
  const numBlocks = Math.ceil(rawSize / blockSize);

  const blockSizes = [];
  for (let i = 0; i < numBlocks; i++) {
    blockSizes.push(readUInt32LE(view, offset));
    offset += 4;
  }

  const blocks = [];
  for (let size of blockSizes) {
    const compressedBlock = uint8.slice(offset, offset + size);
    blocks.push(decompressSync(compressedBlock));
    offset += size;
  }

  // Check footer
  const footer = uint8.slice(offset, offset + 4);
  if (!footer.every((b, i) => b === GCPF_MAGIC[i])) {
    throw new Error("Invalid GCPF footer");
  }

  const output = new Uint8Array(rawSize);
  let written = 0;
  for (let block of blocks) {
    output.set(block, written);
    written += block.length;
  }

  return new TextDecoder().decode(output);
}

export function repackGCPF(jsonString) {
  const inputBytes = new TextEncoder().encode(jsonString);
  const rawSize = inputBytes.length;
  const numBlocks = Math.ceil(rawSize / BLOCK_SIZE);

  const compressedBlocks = [];
  const blockSizes = [];

  for (let i = 0; i < numBlocks; i++) {
    const slice = inputBytes.slice(i * BLOCK_SIZE, (i + 1) * BLOCK_SIZE);
    const compressed = compressSync(slice, { gzip: true });
    compressedBlocks.push(compressed);
    blockSizes.push(compressed.length);
  }

  const headerSize = 16 + 4 * blockSizes.length;
  const totalSize = headerSize + blockSizes.reduce((a, b) => a + b, 0) + 4;
  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  const uint8 = new Uint8Array(buffer);
  let offset = 0;

  // Header
  uint8.set(GCPF_MAGIC, offset); offset += 4;
  writeUInt32LE(view, offset, COMPRESSION_MODE); offset += 4;
  writeUInt32LE(view, offset, BLOCK_SIZE); offset += 4;
  writeUInt32LE(view, offset, rawSize); offset += 4;

  for (let size of blockSizes) {
    writeUInt32LE(view, offset, size);
    offset += 4;
  }

  for (let block of compressedBlocks) {
    uint8.set(block, offset);
    offset += block.length;
  }

  uint8.set(GCPF_MAGIC, offset); // Footer

  return new Blob([uint8], { type: "application/octet-stream" });
}
