import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { UserContext } from "../../context/UserContext";
import LoadingSpinner from "./LoadingSpinner";

/**
 * Route guard component for protected Customer and Seller pages.
 * Waits for /api/auth/me on page reload, then verifies login & role.
 */
export default function ProtectedRoute({ allowedRole, children }) {
    const { userData, userRole, authLoading } = useContext(UserContext);
    const location = useLocation();

    // Show spinner while checking active HttpOnly cookie session on page reload
    if (authLoading) {
        return <LoadingSpinner message="Verifying your session..." minHeight="65vh" />;
    }

    // Redirect unauthenticated users or users with the wrong role to login
    if (!userData || (allowedRole && userRole !== allowedRole)) {
        const loginPath = allowedRole === "seller" ? "/seller-login" : "/customer-login";
        const redirectTarget = location.pathname.replace(/^\//, "");
        const redirectQuery = redirectTarget ? `?redirectTo=${encodeURIComponent(redirectTarget)}` : "";
        return <Navigate to={`${loginPath}${redirectQuery}`} replace />;
    }

    return children;
}
