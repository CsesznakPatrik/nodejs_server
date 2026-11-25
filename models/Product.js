import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref:'Category',
        required: true
    },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 }
}, { timestamps: true });

/*
    Ezzel visszaadunk egy MongoDB model objektumot,
    ami használja az adatbázis connectiont,
    és biztosítja a különböző metódusokat, az 
    adatbázisba történő adatfelvitelhez, meg ...
    Ezen modelleken keresztül fogjuk végrehajtani
    az adatbázisműveleteket.
*/
export default mongoose.model('Product', productSchema);