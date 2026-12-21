import express from 'express';
import {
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
} from '../controllers/authController.js';
import { protectAny } from '../middleware/authMiddleware.js';

const authRouter = express.Router();

// Login endpoints (create DB session & set HttpOnly cookies)
authRouter.post('/api/auth/customer', customerLogin);
authRouter.post('/api/auth/seller', sellerLogin);

// Google OAuth 2.0 login endpoints
authRouter.get('/api/auth/google', googleAuthStart);
authRouter.get('/api/auth/google/callback', googleAuthCallback);

// Refresh expired 15m access cookie using 7d refresh cookie
authRouter.post('/api/auth/refresh', refreshSession);

// Restore logged-in user & role on page refresh
authRouter.get('/api/auth/me', protectAny, getMe);

// Logout current device and clear HttpOnly cookies
authRouter.post('/api/auth/logout', logout);

// Active device session management routes
authRouter.get('/api/auth/sessions', protectAny, getSessions);
authRouter.delete('/api/auth/sessions/:sessionId', protectAny, revokeSession);
authRouter.post('/api/auth/logout-others', protectAny, revokeOtherSessions);

export default authRouter;
