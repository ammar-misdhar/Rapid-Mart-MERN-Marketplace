import { createContext, useCallback, useEffect, useState } from "react";
import { apiFetch, setUnauthorizedHandler } from "../utils/api";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [userData, setUserData] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Reset client state if session expires or is revoked from another device
    const clearLocalSession = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("search");
        setUserData(null);
        setUserRole(null);
    }, []);

    // Ask backend for current logged-in user via HttpOnly cookie (/api/auth/me)
    const fetchUser = useCallback(async () => {
        try {
            const res = await apiFetch("/api/auth/me", { method: "GET" });
            if (!res.ok) {
                clearLocalSession();
                return null;
            }
            const data = await res.json();
            if (data && data.user) {
                setUserData(data.user);
                setUserRole(data.role);
                return data.user;
            }
            clearLocalSession();
            return null;
        } catch (err) {
            console.log("Error fetching user:", err);
            return null;
        } finally {
            setAuthLoading(false);
        }
    }, [clearLocalSession]);

    useEffect(() => {
        // Remove any old localStorage tokens left over from before cookie migration
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");

        setUnauthorizedHandler(clearLocalSession);
        fetchUser();
    }, [clearLocalSession, fetchUser]);

    // Store user & role immediately after login succeeds
    const setSessionUser = (user, role) => {
        setUserData(user);
        setUserRole(role);
        setAuthLoading(false);
    };

    const updateUserData = (updatedFields) => {
        if (!updatedFields) return;
        setUserData(prev => ({ ...(prev || {}), ...updatedFields }));
    };

    // Logout current device: revoke DB session, clear HttpOnly cookies, and reset state
    const signOut = async () => {
        try {
            await apiFetch("/api/auth/logout", {
                method: "POST",
                skipAuthRefresh: true
            });
        } catch (err) {
            console.log("Error during logout:", err);
        } finally {
            clearLocalSession();
        }
    };

    return (
        <UserContext.Provider value={{
            userData,
            setUserData,
            userRole,
            authLoading,
            setSessionUser,
            updateUserData,
            fetchUser,
            signOut
        }}>
            {children}
        </UserContext.Provider>
    );
};
