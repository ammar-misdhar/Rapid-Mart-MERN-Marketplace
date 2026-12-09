import { useEffect, useState } from "react";
import OrderForm from "../../component/seller/OrderForm";
import SellerNavBar from "../../component/seller/SellerNavBar";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ManageOrder() {
    const apiUrl = process.env.REACT_APP_API_URL;

    const navigate = useNavigate();

    const { ordId } = useParams();
    const [orderData, setOrderData] = useState({});
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        getOrderByID();
    }, [ordId]);

    const markOrdersListStale = () => {
        try {
            const raw = sessionStorage.getItem("viewOrdersState");
            if (!raw) return;
            const s = JSON.parse(raw);
            s.stale = true;
            sessionStorage.setItem("viewOrdersState", JSON.stringify(s));
        } catch (e) {
            // ignore
        }
    };

    const getOrderByID = () => {
        setLoading(true);
        fetch(apiUrl + '/order/' + ordId)
            .then((res) => {
                if (!res.ok) {
                    return null;
                }
                return res.json();
            }).then((res) => {
                if (res) {
                    setOrderData(res);
                } else {
                    console.log("Order not found");
                }
            }).catch((err) => {
                console.error("Error loading order:", err);
            }).finally(() => {
                setLoading(false);
            });
    };

    const UpdateOrder = (e) => {
        setIsSubmitting(true);
        fetch(apiUrl + '/order/' + ordId, {
            method: "PATCH",
            headers: {
                'Content-type': 'application/json'
            },
            body: JSON.stringify({ status: e.status, trackingNo: e.trackingNo, sellerNote: e.sellerNote })
        }).then((res) => {
            if (res.ok) {
                toast.success("Order status updated successfully!");
                markOrdersListStale();
                getOrderByID();
            } else {
                toast.error("Can't update order status");
            }
        }).catch((err) => {
            console.error(err);
            toast.error("Server error");
        }).finally(() => {
            setIsSubmitting(false);
        });
    };

    const closeCliked = () => {
        navigate(-1);
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <SellerNavBar />
            {loading ? (
                <LoadingSpinner message="Loading order details..." minHeight="65vh" />
            ) : (
                <OrderForm
                    orderData={orderData}
                    UpdateOrder={UpdateOrder}
                    closeCliked={closeCliked}
                    isSubmitting={isSubmitting}
                />
            )}
        </>
    );
}
