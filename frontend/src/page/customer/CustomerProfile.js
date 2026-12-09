import { useEffect, useState, useContext } from "react";
import UserProfileForm from "../../component/sheared/UserProfileForm";
import CustomerNavbar from "../../component/customer/CustomerNavBar";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function CustomerProfile() {
    const { fetchUser, updateUserData, userData: contextUser } = useContext(UserContext);
    const isAuthenticated = contextUser != null;

    const [userData, setUserData] = useState({});
    const [error, setError] = useState({});
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            setLoading(true);
            // Fetch profile using HttpOnly cookie via apiFetch
            apiFetch('/customer/profile-details', {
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
                console.error("Error loading profile:", err);
            }).finally(() => {
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [isAuthenticated]);

    const formValue = (e) => {
        setError({});
        setIsSubmitting(true);
        apiFetch('/customer/update', {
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
                address: e.address,
                currentPassword: e.currentPassword,
                newPassword: e.newPassword
            })
        }).then(async (res) => {
            const data = await res.json();
            if (res.ok) {
                toast.success("Profile updated successfully!");
                // Update local profile state
                setUserData(prev => ({
                    ...prev,
                    userName: e.userName || prev.userName,
                    firstName: e.firstName || prev.firstName,
                    lastName: e.lastName || prev.lastName,
                    email: e.email || prev.email,
                    contact: e.contact || prev.contact,
                    address: e.address || prev.address
                }));

                // Requirement 2: update context userData for navBar
                updateUserData({
                    firstName: e.firstName,
                    lastName: e.lastName,
                    address: e.address,
                    contact: e.contact
                });
                if (fetchUser) {
                    fetchUser();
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
            <CustomerNavbar />
            {loading ? (
                <LoadingSpinner message="Loading your profile details..." minHeight="60vh" />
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
