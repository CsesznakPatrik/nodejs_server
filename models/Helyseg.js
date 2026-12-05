import mongoose from "mongoose";

const helysegSchema = new mongoose.Schema({
    az: { type: Number, required: true, unique: true },
    nev: { type: String, required: true, trim: true },
    orszag: { type: String, required: true, trim: true }
}, { timestamps: true });

export default mongoose.model("Helyseg", helysegSchema);