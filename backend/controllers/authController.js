import customerModel from "../model/customerModel.js";
import sellerModel from "../model/sellerModel.js";
import sessionModel from "../model/sessionModel.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import bcrypt from "bcrypt";
import 'dotenv/config';

const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

// Hash refresh tokens with SHA-256 before saving or looking them up in MongoDB
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// Cookie settings: HttpOnly blocks JS access; Secure is enabled in HTTPS production
const getCookieOptions = (maxAge) => {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge,
        path: "/"
    };
};

// Build a simple human-readable device name from the browser User-Agent header
const parseDeviceInfo = (userAgent = "") => {
    if (!userAgent) return "Unknown Device";
    let browser = "Browser";
    if (userAgent.includes("Edg")) browser = "Edge";
    else if (userAgent.includes("Chrome")) browser = "Chrome";
    else if (userAgent.includes("Firefox")) browser = "Firefox";
    else if (userAgent.includes("Safari")) browser = "Safari";

    let os = "Unknown OS";
    if (userAgent.includes("Windows")) os = "Windows";
    else if (userAgent.includes("Android")) os = "Android";
    else if (userAgent.includes("iPhone") || userAgent.includes("iPad")) os = "iOS";
    else if (userAgent.includes("Mac OS")) os = "macOS";
    else if (userAgent.includes("Linux")) os = "Linux";

    return `${browser} on ${os}`;
};

// Create a stateful DB session and set both accessToken + refreshToken HttpOnly cookies
const createAuthSession = async (req, res, userId, role) => {
    const rawRefreshToken = crypto.randomBytes(40).toString("hex");
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE);

    // Save session record in MongoDB so this device can be tracked or revoked
    const session = await sessionModel.create({
        userId,
        role,
        refreshTokenHash: hashToken(rawRefreshToken),
        deviceInfo: parseDeviceInfo(req.headers["user-agent"]),
        ipAddress: req.ip || req.socket?.remoteAddress || "",
        lastActiveAt: new Date(),
        expiresAt
    });

    // Short-lived JWT carries user ID, role, and DB sessionId
    const accessToken = jwt.sign(
        { id: userId, role, sessionId: session._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );

    res.cookie("accessToken", accessToken, getCookieOptions(ACCESS_TOKEN_MAX_AGE));
    res.cookie("refreshToken", rawRefreshToken, getCookieOptions(REFRESH_TOKEN_MAX_AGE));

    return session;
};

// Clear both HttpOnly cookies (frontend JS cannot delete HttpOnly cookies directly)
const clearAuthCookies = (res) => {
    const isProduction = process.env.NODE_ENV === "production";
    const clearOpts = {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    };
    res.clearCookie("accessToken", clearOpts);
    res.clearCookie("refreshToken", clearOpts);
};

// Customer login: verify credentials, create DB session, set HttpOnly cookies
const customerLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        const customer = await customerModel.findOne({ email });
        // Guard against missing password for Google-only accounts
        if (!customer || !customer.password) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const isMatch = await bcrypt.compare(password, customer.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        await createAuthSession(req, res, customer._id, "customer");

        res.status(200).json({
            role: "customer",
            user: {
                _id: customer._id,
                firstName: customer.firstName,
                lastName: customer.lastName,
                address: customer.address,
                contact: customer.contact
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

// Seller login: verify credentials, create DB session, set HttpOnly cookies
const sellerLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        const seller = await sellerModel.findOne({ email });
        // Guard against missing password for Google-only accounts
        if (!seller || !seller.password) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const isMatch = await bcrypt.compare(password, seller.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        await createAuthSession(req, res, seller._id, "seller");

        res.status(200).json({
            role: "seller",
            user: {
                _id: seller._id,
                firstName: seller.firstName,
                lastName: seller.lastName,
                contact: seller.contact || "",
                authProvider: seller.authProvider || "local"
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

// Refresh access token using the 7-day refreshToken cookie and rotate it
const refreshSession = async (req, res) => {
    const rawRefreshToken = req.cookies?.refreshToken;
    if (!rawRefreshToken) {
        clearAuthCookies(res);
        return res.status(401).json({ message: "No refresh token" });
    }

    try {
        const session = await sessionModel.findOne({
            refreshTokenHash: hashToken(rawRefreshToken),
            expiresAt: { $gt: new Date() }
        });

        if (!session) {
            clearAuthCookies(res);
            return res.status(401).json({ message: "Session expired or revoked" });
        }

        // Rotate refresh token on every refresh so an old token cannot be reused
        const newRawRefreshToken = crypto.randomBytes(40).toString("hex");
        session.refreshTokenHash = hashToken(newRawRefreshToken);
        session.lastActiveAt = new Date();
        session.expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE);
        await session.save();

        const newAccessToken = jwt.sign(
            { id: session.userId, role: session.role, sessionId: session._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        res.cookie("accessToken", newAccessToken, getCookieOptions(ACCESS_TOKEN_MAX_AGE));
        res.cookie("refreshToken", newRawRefreshToken, getCookieOptions(REFRESH_TOKEN_MAX_AGE));

        return res.status(200).json({ ok: true, role: session.role });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
};

// Return current authenticated user & role from active cookie session
const getMe = async (req, res) => {
    try {
        let user = null;
        if (req.user.role === "seller") {
            user = await sellerModel.findById(req.user.id).select("firstName lastName contact authProvider");
        } else {
            user = await customerModel.findById(req.user.id).select("firstName lastName address contact authProvider");
        }

        if (!user) {
            clearAuthCookies(res);
            return res.status(401).json({ message: "User not found" });
        }

        return res.status(200).json({
            role: req.user.role,
            sessionId: req.user.sessionId,
            user
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
};

// Logout current device: delete DB session and clear cookies
const logout = async (req, res) => {
    try {
        const rawRefreshToken = req.cookies?.refreshToken;
        const rawAccessToken = req.cookies?.accessToken;

        if (rawRefreshToken) {
            await sessionModel.deleteOne({ refreshTokenHash: hashToken(rawRefreshToken) });
        } else if (rawAccessToken) {
            try {
                const decoded = jwt.verify(rawAccessToken, process.env.JWT_SECRET);
                if (decoded?.sessionId) {
                    await sessionModel.deleteOne({ _id: decoded.sessionId });
                }
            } catch {
                // Ignore expired access token during logout
            }
        }

        clearAuthCookies(res);
        return res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
};

// Return all active devices for the logged-in user
const getSessions = async (req, res) => {
    try {
        const sessions = await sessionModel.find({
            userId: req.user.id,
            role: req.user.role,
            expiresAt: { $gt: new Date() }
        })
            .select("deviceInfo ipAddress lastActiveAt createdAt expiresAt")
            .sort({ lastActiveAt: -1 });

        const formatted = sessions.map((s) => ({
            _id: s._id,
            deviceInfo: s.deviceInfo,
            ipAddress: s.ipAddress,
            lastActiveAt: s.lastActiveAt,
            createdAt: s.createdAt,
            expiresAt: s.expiresAt,
            isCurrent: s._id.toString() === req.user.sessionId
        }));

        return res.status(200).json(formatted);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
};

// Revoke a specific device session owned by the logged-in user
const revokeSession = async (req, res) => {
    const { sessionId } = req.params;
    try {
        const deleted = await sessionModel.findOneAndDelete({
            _id: sessionId,
            userId: req.user.id,
            role: req.user.role
        });

        if (!deleted) {
            return res.status(404).json({ message: "Session not found" });
        }

        // Clear cookies if user revoked their own current session
        if (sessionId === req.user.sessionId) {
            clearAuthCookies(res);
        }

        return res.status(200).json({ message: "Device session revoked" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
};

// Log out all other devices while keeping the current device logged in
const revokeOtherSessions = async (req, res) => {
    try {
        await sessionModel.deleteMany({
            userId: req.user.id,
            role: req.user.role,
            _id: { $ne: req.user.sessionId }
        });

        return res.status(200).json({ message: "All other device sessions logged out" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
};

// Step 1 of Google OAuth 2.0: Redirect browser to Google Consent Screen
const googleAuthStart = (req, res) => {
    const role = req.query.role === "seller" ? "seller" : "customer";
    const redirectTo = typeof req.query.redirectTo === "string" ? req.query.redirectTo : "";
    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").split(",")[0].trim();

    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CALLBACK_URL) {
        const loginPath = role === "seller" ? "/seller-login" : "/customer-login";
        return res.redirect(`${frontendUrl}${loginPath}?oauthError=not_configured`);
    }

    // Carry role and optional redirect path safely through OAuth state
    const state = Buffer.from(JSON.stringify({ role, redirectTo })).toString("base64url");

    const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        redirect_uri: process.env.GOOGLE_CALLBACK_URL,
        response_type: "code",
        scope: "openid email profile",
        state,
        prompt: "select_account"
    });
    
    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

// Step 2 of Google OAuth 2.0: Exchange code, find/create user, set HttpOnly cookies, and redirect
const googleAuthCallback = async (req, res) => {
    const { code, state, error } = req.query;
    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").split(",")[0].trim();

    let role = "customer";
    let redirectTo = "";
    try {
        if (state) {
            const parsed = JSON.parse(Buffer.from(state, "base64url").toString("utf8"));
            if (parsed.role === "seller") role = "seller";
            if (typeof parsed.redirectTo === "string" && parsed.redirectTo.startsWith("/")) {
                redirectTo = parsed.redirectTo;
            } else if (typeof parsed.redirectTo === "string" && parsed.redirectTo) {
                redirectTo = `/${parsed.redirectTo}`;
            }
        }
    } catch {
        // Fallback to default customer role if state is malformed
    }

    const loginPath = role === "seller" ? "/seller-login" : "/customer-login";

    if (error || !code) {
        return res.redirect(`${frontendUrl}${loginPath}?oauthError=cancelled`);
    }

    try {
        // 1. Exchange authorization code for Google access token
        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code,
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                redirect_uri: process.env.GOOGLE_CALLBACK_URL,
                grant_type: "authorization_code"
            })
        });

        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.access_token) {
            return res.redirect(`${frontendUrl}${loginPath}?oauthError=token_failed`);
        }

        // 2. Fetch verified user profile from Google
        const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenData.access_token}` }
        });
        const profile = await profileResponse.json();

        if (!profileResponse.ok || !profile.email || !profile.email_verified) {
            return res.redirect(`${frontendUrl}${loginPath}?oauthError=unverified_email`);
        }

        const Model = role === "seller" ? sellerModel : customerModel;

        // 3. Find existing user by googleId or email, or create a new user
        let user = await Model.findOne({
            $or: [{ googleId: profile.sub }, { email: profile.email }]
        });

        if (user) {
            // Link googleId if user previously registered with email & password
            if (!user.googleId) {
                user.googleId = profile.sub;
                await user.save();
            }
        } else {
            const firstName = profile.given_name || profile.name?.split(" ")[0] || "User";
            const lastName = profile.family_name || profile.name?.split(" ").slice(1).join(" ") || "Account";
            const userName = profile.name || profile.email.split("@")[0];

            user = await Model.create({
                userName,
                firstName,
                lastName,
                email: profile.email,
                googleId: profile.sub,
                authProvider: "google"
            });
        }

        // 4. Issue the same stateful MongoDB session + HttpOnly cookies used by password login
        await createAuthSession(req, res, user._id, role);

        const defaultTarget = role === "seller" ? "/dashboard" : "/shop";
        return res.redirect(`${frontendUrl}${redirectTo || defaultTarget}`);
    } catch (err) {
        console.log("Google OAuth callback error:", err);
        return res.redirect(`${frontendUrl}${loginPath}?oauthError=server_error`);
    }
};

export {
    customerLogin,
    sellerLogin,
    refreshSession,
    getMe,
    logout,
    getSessions,
    revokeSession,
    revokeOtherSessions,
    googleAuthStart,
    googleAuthCallback
};
