import mongoose from "mongoose";

const sellerSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    // Password and contact are optional so Google OAuth sellers can sign in without them
    password: { type: String, required: false },
    email: { type: String, required: true },
    contact: { type: String, required: false, default: "" },
    googleId: { type: String, default: null },
    authProvider: { type: String, enum: ["local", "google"], default: "local" }
}, { timestamps: true });

const sellerModel = mongoose.model('seller', sellerSchema);
export default sellerModel;
