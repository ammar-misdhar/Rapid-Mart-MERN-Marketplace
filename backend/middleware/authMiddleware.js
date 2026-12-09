import jwt from 'jsonwebtoken';
import sessionModel from '../model/sessionModel.js';

/**
 * Shared authentication helper:
 * 1. Reads the short-lived accessToken from the HttpOnly cookie
 * 2. Verifies the JWT signature and checks the user's role
 * 3. Checks MongoDB to confirm the session has not been revoked
 */
const verifySessionRequest = async (req, res, next, allowedRoles) => {
    // 1. Read access token from HttpOnly cookie (set by backend on login/refresh)
    const token = req.cookies?.accessToken;

    if (!token) {
        return res.status(401).json({ message: "Not authorized, no active session" });
    }

    try {
        // 2. Verify JWT signature and expiration
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Check if the user has the required role for this route
        if (allowedRoles && !allowedRoles.includes(decoded.role)) {
            return res.status(403).json({ message: "Role not verified" });
        }

        if (!decoded.sessionId) {
            return res.status(401).json({ message: "Invalid session token" });
        }

        // 4. Confirm the session still exists in MongoDB (instant revocation check)
        const activeSession = await sessionModel.findOne({
            _id: decoded.sessionId,
            userId: decoded.id,
            role: decoded.role,
            expiresAt: { $gt: new Date() }
        });

        if (!activeSession) {
            return res.status(401).json({ message: "Session expired or revoked" });
        }

        // 5. Update lastActiveAt at most once per minute to avoid extra DB writes
        if (Date.now() - new Date(activeSession.lastActiveAt).getTime() > 60 * 1000) {
            sessionModel.updateOne(
                { _id: activeSession._id },
                { $set: { lastActiveAt: new Date() } }
            ).catch(() => {});
        }

        req.user = {
            id: decoded.id,
            role: decoded.role,
            sessionId: decoded.sessionId
        };
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token is not valid" });
    }
};

// Role-specific guard used on customer and seller routes
const protect = (requiredRole) => {
    return (req, res, next) => verifySessionRequest(req, res, next, [requiredRole]);
};

// Shared guard for endpoints usable by either customer or seller (e.g. /me, /sessions)
const protectAny = (req, res, next) => verifySessionRequest(req, res, next, ["customer", "seller"]);

export { protectAny };
export default protect;
