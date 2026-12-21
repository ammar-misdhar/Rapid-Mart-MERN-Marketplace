import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    // Password, contact, and address are optional so Google OAuth users can sign in without them
    password: { type: String, required: false },
    contact: { type: String, required: false, default: "" },
    address: { type: String, required: false, default: "" },
    googleId: { type: String, default: null },
    authProvider: { type: String, enum: ["local", "google"], default: "local" }
}, { timestamps: true });

const customerModel = mongoose.model('customer', customerSchema);
export default customerModel;
