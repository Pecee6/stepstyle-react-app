import express from "express";
import cors from "cors";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const DATA_FILE = path.join(__dirname, "data", "state.json");

async function readState() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw || "{}");
  } catch (e) {
    return {};
  }
}

async function writeState(next) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(next ?? {}, null, 2), "utf-8");
}

app.get("/api/state", async (_req, res) => {
  const state = await readState();
  res.json(state);
});

app.put("/api/state", async (req, res) => {
  const incoming = req.body ?? {};
  const current = await readState();

  // Merge so missing keys don't erase existing data
  const merged = {
    ...current,
    ...incoming,
  };

  await writeState(merged);
  res.json({ ok: true });
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 5174;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
