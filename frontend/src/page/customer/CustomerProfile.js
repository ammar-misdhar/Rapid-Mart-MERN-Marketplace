import { useEffect, useState } from "react";
import UserProfileForm from "../../component/sheared/UserProfileForm";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function CustomerProfile() {
    const apiUrl = process.env.REACT_APP_API_URL;
    const token = localStorage.getItem("token");

    const [userData, setUserData] = useState({});
    const [error, setError] = useState({});

    useEffect(() => {
        if (token != null) {
            fetch(apiUrl + '/customer/profile-details', {
                method: "GET",
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }).then((res) => {
                if (!res.ok) {
                    return null
                }
                return res.json();
            }).then((data) => {
                if (data) {
                    setUserData(data)
                } else {
                    console.log("Can't get data ");
                }
            })
        }

    }, []);

    const formValue = (e) => {
        setError({})
        fetch(apiUrl + '/customer/update', {
            method: "PATCH",
            headers: {
                'Authorization': `Bearer ${token}`,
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
                toast.success("Success");
            } else if (res.status === 400) {
                if (data.message === "invalid email") {
                    setError({ errEmail: data.message });
                } else if (data.message === "invalid current password")
                    setError({ errPass: data.message });
            } else {
                toast.error("Something went wrong");
            }
        }).catch((error) => {
            console.error(error);
        });
    }

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <UserProfileForm
                userData={userData}
                formValue={formValue}
                error={error}
            />
        </>
    )
}