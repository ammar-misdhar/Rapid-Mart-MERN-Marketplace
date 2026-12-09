import { useNavigate, useSearchParams } from "react-router-dom";
import { useContext, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";
import AuthLoginForm from "../../component/sheared/AuthLoginForm";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function SellerLogin() {
    const role = "seller";
    const { setSessionUser } = useContext(UserContext);

    const [isSigningIn, setIsSigningIn] = useState(false);
    const navigate = useNavigate();
    const [searchParam] = useSearchParams();
    const redirectTo = searchParam.get('redirectTo') || "";

    const loginData = (e) => {
        setIsSigningIn(true);
        // Login with apiFetch (credentials: "include") so browser saves HttpOnly cookies
        apiFetch('/api/auth/seller', {
            method: "POST",
            headers: {
                'Content-type': 'application/json'
            },
            body: JSON.stringify({ email: e.email, password: e.password })
        }).then((res) => {
            if (!res.ok) {
                return null;
            }
            return res.json();
        }).then((res) => {
            if (res && res.user) {
                setSessionUser(res.user, role);
                toast.success("Welcome to Seller Center!");

                if (redirectTo === "") {
                    navigate('/dashboard');
                } else {
                    navigate(redirectTo.startsWith('/') ? redirectTo : `/${redirectTo}`);
                }
            } else {
                toast.error("Invalid email or password");
            }
        }).catch((err) => {
            console.error("Fetch error:", err);
            toast.error("Connection failed. Please check your network.");
        }).finally(() => {
            setIsSigningIn(false);
        });
    };

    const signUp = (e) => {
        if (e === "seller") {
            navigate('/seller-register');
        } else {
            navigate('/customer-register');
        }
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <AuthLoginForm
                loginData={loginData}
                signUp={signUp}
                role={role}
                isSigningIn={isSigningIn}
            />
        </>
    );
}
