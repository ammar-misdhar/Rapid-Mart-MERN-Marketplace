import mongoose from "mongoose";

/**
 * Stateful session schema stored in MongoDB.
 * Every login creates one document representing that browser/device so users
 * can view active devices and revoke access from any device at any time.
 */
const sessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true
    },
    role: {
        type: String,
        enum: ["customer", "seller"],
        required: true
    },
    // Store only a SHA-256 hash of the refresh token for database security
    refreshTokenHash: {
        type: String,
        required: true,
        index: true
    },
    deviceInfo: {
        type: String,
        default: "Unknown Device"
    },
    ipAddress: {
        type: String,
        default: ""
    },
    lastActiveAt: {
        type: Date,
        default: Date.now
    },
    // MongoDB TTL index automatically deletes the document once expiresAt passes
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 }
    }
}, { timestamps: true });

const sessionModel = mongoose.model("session", sessionSchema);
export default sessionModel;
