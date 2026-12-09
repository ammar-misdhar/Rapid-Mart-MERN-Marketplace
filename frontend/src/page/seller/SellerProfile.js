import { useEffect, useState, useContext } from "react";
import UserProfileForm from "../../component/sheared/UserProfileForm";
import SellerNavBar from "../../component/seller/SellerNavBar";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api"; // CHANGED: cookie-based fetch wrapper
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function SellerProfile() {
    // CHANGED: no apiUrl or localStorage token; login state comes from UserContext
    const { fetchUser, updateUserData, userData: contextUser } = useContext(UserContext);
    const isAuthenticated = contextUser != null;

    const [userData, setUserData] = useState({});
    const [error, setError] = useState({});
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            setLoading(true);
            // CHANGED: apiFetch sends the HttpOnly cookie, no Authorization header
            apiFetch('/seller/profile-details', {
                method: "GET"
            }).then((res) => {
                if (!res.ok) {
                    return null;
                }
                return res.json();
            }).then((data) => {
                if (data) {
                    setUserData(data);
                } else {
                    console.log("Can't get data");
                }
            }).catch((err) => {
                console.error("Error loading seller profile:", err);
            }).finally(() => {
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [isAuthenticated]); // CHANGED: depends on login state instead of token

    const formValue = (e) => {
        setError("");
        setIsSubmitting(true);
        // CHANGED: apiFetch instead of fetch, Authorization header removed
        apiFetch('/seller/update', {
            method: "PATCH",
            headers: {
                'Content-Type': 'Application/json'
            },
            body: JSON.stringify({
                userName: e.userName,
                firstName: e.firstName,
                lastName: e.lastName,
                email: e.email,
                contact: e.contact,
                currentPassword: e.currentPassword,
                newPassword: e.newPassword
            })
        }).then(async (res) => {
            const data = await res.json();
            if (res.ok) {
                toast.success("Profile updated successfully!");
                // Update local state
                setUserData(prev => ({
                    ...prev,
                    userName: e.userName || prev.userName,
                    firstName: e.firstName || prev.firstName,
                    lastName: e.lastName || prev.lastName,
                    email: e.email || prev.email,
                    contact: e.contact || prev.contact
                }));

                // Requirement 2: update context userData for navBar
                updateUserData({
                    firstName: e.firstName,
                    lastName: e.lastName
                });
                if (fetchUser) {
                    fetchUser(); // CHANGED: no token or role needed, uses the cookie session
                }
            } else if (res.status === 400) {
                if (data.message === "invalid email") {
                    setError({ errEmail: data.message });
                } else if (data.message === "invalid current password") {
                    setError({ errPass: data.message });
                } else {
                    toast.error(data.message || "Failed to update profile");
                }
            } else {
                toast.error("Something went wrong");
            }
        }).catch((error) => {
            console.error(error);
            toast.error("Error connecting to server");
        }).finally(() => {
            setIsSubmitting(false);
        });
    }

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <SellerNavBar />
            {loading ? (
                <LoadingSpinner message="Loading seller profile..." minHeight="60vh" />
            ) : (
                <UserProfileForm
                    userData={userData}
                    formValue={formValue}
                    error={error}
                    isSubmitting={isSubmitting}
                />
            )}
        </>
    );
}