import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Helyseg from "./models/Helyseg.js";
import Szalloda from "./models/Szalloda.js";
import Tavasz from "./models/Tavasz.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "data");

function stripQuotes(val) {
    return String(val ?? "").trim().replace(/^"|"$/g, "");
}

async function parseTsv(filename) {
    const filePath = path.join(dataDir, filename);
    const raw = await fs.readFile(filePath, "utf8");


    const lines = raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

    if (lines.length < 2) return [];

    const headers = lines[0].split("\t").map(stripQuotes);

    return lines.slice(1).map((line) => {
        const cols = line.split("\t").map(stripQuotes);
        const obj = {};
        headers.forEach((h, i) => {
            obj[h] = cols[i];
        });
        return obj;
    });
}

async function seed() {
    await connectDB();
    
    const tavaszRows = await parseTsv("tavasz.txt");
    console.log("Tavasz beolvasott sorok:", tavaszRows.length);

    let tavaszOk = 0;
    for (let i = 0; i < tavaszRows.length; i++) {
        const row = tavaszRows[i];
        const rawDate = String(row.indulas ?? "")
            .trim()
            .replace(/\.+$/, "")
            .replace(/\./g, "-");

        const parsedSorszam = Number(row.sorszam);
        const sorszam = Number.isInteger(parsedSorszam) && parsedSorszam > 0
            ? parsedSorszam
            : i + 1;

        const doc = {
            sorszam,
            szalloda_az: String(row.szalloda_az ?? "").trim(),
            indulas: new Date(rawDate),
            idotartam: Number(row.idotartam),
            ar: Number(row.ar)
        };

        await Tavasz.updateOne({ sorszam: doc.sorszam }, { $set: doc }, { upsert: true });
        tavaszOk++;
    }
    console.log(`Tavasz utak importálva: ${tavaszOk}`);
    process.exit(0);
}

seed().catch((err) => {
    console.error("Seed hiba:", err);
    process.exit(1);
});