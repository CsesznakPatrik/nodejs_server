import mongoose from "mongoose";

const tavaszSchema = new mongoose.Schema({
    sorszam: { type: Number, required: true, unique: true },
    szalloda_az: { type: String, required: true, trim: true, index: true },
    indulas: { type: Date, required: true },
    idotartam: { type: Number, required: true, min: 1},
    ar: { type: Number, required: true, min: 0 }
}, { timestamps: true });

export default mongoose.model("Tavasz", tavaszSchema);