import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../../context/UserContext";
import AuthLoginForm from "../../component/sheared/AuthLoginForm";
import { toast, ToastContainer } from 'react-toastify';

export default function SellerLogin() {

    const apiUrl = process.env.REACT_APP_API_URL;
    const role = "seller";
    const { fetchUser } = useContext(UserContext);

    const navigate = useNavigate();
    const [searchParam] = useSearchParams();//to see url
    const redirectTo = searchParam.get('redirectTo') || "";

    const loginData = (e) => {
        fetch(apiUrl + '/api/auth/seller', {
            method: "POST",
            headers: {
                'Content-type': 'application/json'
            },
            body: JSON.stringify({ email: e.email, password: e.password })
        }).then((res) => {
            if (!res.ok) {
                return null;
            }
            return res.json()
        }).then((res) => {
            if (res && res.token) {
                //for navbar data load
                fetchUser(res.token, role)
                console.log("seller verified");

                if (redirectTo === "") {
                    navigate('/dashboard');
                } else {
                    navigate(`/${redirectTo}`);
                }
            } else {
                toast.error("Invalid email or password");
            }
        }).catch((err) => {
            console.error("Fetch error:", err);
        })
    }

    const signUp = (e) => {
        if (e === "seller") {
            navigate('/seller-register')
        }
    }

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <AuthLoginForm loginData={loginData}
                signUp={signUp}
                role={role} />
        </>
    )
}