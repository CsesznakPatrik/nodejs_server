import mongoose from "mongoose";

const szallodaSchema = new mongoose.Schema({
    az: { type: String, required: true, unique: true, trim: true },
    nev: { type: String, required: true, trim: true },
    besorolas: { type: Number, required: true, min: 1, max: 5 },
    helyseg_az: { type: Number, required: true, index: true },
    tengerpart_tav: { type: Number, required: true, min: 0 },
    repter_tav: { type: Number, required: true, min: 0 },
    felpanzio: { type: Boolean, required: true }
}, { timestamps: true });

export default mongoose.model("Szalloda", szallodaSchema);