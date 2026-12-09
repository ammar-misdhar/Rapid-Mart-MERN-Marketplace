import { useNavigate, useSearchParams } from "react-router-dom";
import { useContext, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";
import AuthLoginForm from "../../component/sheared/AuthLoginForm";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function CustomerLogin() {
    const { setSessionUser } = useContext(UserContext);
    const role = "customer";

    const [isSigningIn, setIsSigningIn] = useState(false);
    const [searchParam] = useSearchParams();
    const redirectTo = searchParam.get('redirectTo') || "";

    const navigate = useNavigate();

    const loginData = (e) => {
        setIsSigningIn(true);
        // Login with apiFetch (credentials: "include") so browser saves HttpOnly cookies
        apiFetch('/api/auth/customer', {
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
        }).then((data) => {
            if (data && data.user) {
                setSessionUser(data.user, role);
                toast.success("Welcome back!");

                if (redirectTo === "") {
                    navigate('/shop');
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
        if (e === "customer") {
            navigate('/customer-register');
        } else {
            navigate('/seller-register');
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
