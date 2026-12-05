import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    user: {
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        default: null
    },
}, { timestamps: true });

export default mongoose.model('Feedback', feedbackSchema);