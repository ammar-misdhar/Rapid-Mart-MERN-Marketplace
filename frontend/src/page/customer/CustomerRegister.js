import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthRegisterForm from "../../component/sheared/AuthRegisterForm";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function CustomerRegister() {
    const apiUrl = process.env.REACT_APP_API_URL;
    const role = "customer";
    const navigate = useNavigate();
    const [isRegistering, setIsRegistering] = useState(false);

    const onSubmit = (e) => {
        setIsRegistering(true);
        fetch(apiUrl + '/new-customer', {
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
                contact: e.contact,
                address: e.address
            })
        }).then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (res.status === 400) {
                toast.error(data.message || "Customer already exists with this email!");
            } else if (res.ok) {
                toast.success("Account created successfully! Redirecting to login...");
                setTimeout(() => {
                    navigate('/customer-login');
                }, 1200);
            } else {
                toast.error("Could not create account. Please check your details.");
            }
        }).catch((err) => {
            console.error("Fetch error:", err);
            toast.error("Network error. Please try again.");
        }).finally(() => {
            setIsRegistering(false);
        });
    };

    const login = (e) => {
        if (e === "customer") {
            navigate('/customer-login');
        } else {
            navigate('/seller-login');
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
