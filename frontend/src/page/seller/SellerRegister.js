import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthRegisterForm from "../../component/sheared/AuthRegisterForm";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function SellerRegister() {
    const apiUrl = process.env.REACT_APP_API_URL;
    const role = "seller";
    const navigate = useNavigate();
    const [isRegistering, setIsRegistering] = useState(false);

    const onSubmit = (e) => {
        setIsRegistering(true);
        fetch(apiUrl + '/new-seller', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userName: e.userName,
                firstName: e.firstName,
                lastName: e.lastName,
                email: e.email,
                password: e.password,
                contact: e.contact
            })
        }).then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (res.status === 400) {
                toast.error(data.message || "Seller already exists with this email!");
            } else if (res.ok) {
                toast.success("Seller account created successfully! Redirecting to login...");
                setTimeout(() => {
                    navigate('/seller-login');
                }, 1200);
            } else {
                toast.error("Could not create seller account.");
            }
        }).catch((err) => {
            console.error("Fetch error:", err);
            toast.error("Network error. Please try again.");
        }).finally(() => {
            setIsRegistering(false);
        });
    };

    const login = (e) => {
        if (e === "seller") {
            navigate('/seller-login');
        } else {
            navigate('/customer-login');
        }
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <AuthRegisterForm
                onSubmit={onSubmit}
                role={role}
                login={login}
                isRegistering={isRegistering}
            />
        </>
    );
}
