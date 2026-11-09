import mongoose from "mongoose";

const connectDB = async ()=> {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB csatlakozva: ${conn.connection.host}`);
    } catch(err) {
        console.error(`Hiba a csatlakozás során: ${err.message}`);
    }
};

export default connectDB;