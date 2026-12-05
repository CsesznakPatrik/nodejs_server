import mongoose from "mongoose";

/*
    Elkészítünk egy sémát, ami megmondja, hogy a felhasználók
    miként (milyen adatszerkezetként) fognak tárolódni
    az adatbázisban.
*/

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['visitor', 'user', 'admin'],
        default: 'visitor'
    }
}, { timestamps: true });

export default mongoose.model('User', userSchema);