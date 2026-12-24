import { useNavigate, useParams } from "react-router-dom";
import AddOrder from "../../component/customer/AddOrder";
import { useCallback, useEffect, useRef, useState, useContext } from "react";
import CustomerNavbar from "../../component/customer/CustomerNavBar";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function PlaceOrder() {
    const apiUrl = process.env.REACT_APP_API_URL;
    const { userData, userRole: role, updateUserData } = useContext(UserContext);
    const { prdId } = useParams();

    const navigate = useNavigate();
    const [productData, setProductData] = useState({});
    const [loading, setLoading] = useState(true);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    // delivery charge data from backend
    const [charges, setCharges] = useState(null);
    const [chargeError, setChargeError] = useState("");
    const timerRef = useRef(null);
    const requestRef = useRef(0);

    useEffect(() => {
        getProductData();
    }, [prdId]);

    // clear pending timer when leaving the page
    useEffect(() => {
        return () => clearTimeout(timerRef.current);
    }, []);

    // get product data by id
    const getProductData = () => {
        setLoading(true);
        fetch(apiUrl + '/product/' + prdId)
            .then((res) => {
                if (!res.ok) {
                    return null;
                }
                return res.json();
            }).then((res) => {
                if (res) {
                    setProductData(res);
                } else {
                    console.log("can't find product");
                }
            }).catch((err) => {
                console.error("Error loading product for checkout:", err);
            }).finally(() => {
                setLoading(false);
            });
    };

    // get delivery charge and totals from backend (debounced 300ms)
    const getCharges = useCallback((quantity) => {
        clearTimeout(timerRef.current);
        setCharges(null);
        setChargeError("");

        if (!quantity || quantity < 1) return;

        const requestId = ++requestRef.current;

        timerRef.current = setTimeout(async () => {
            try {
                const res = await fetch(apiUrl + '/order/calculate', {
                    method: "POST",
                    headers: { 'Content-type': 'application/json' },
                    body: JSON.stringify({ productID: prdId, quantity: quantity })
                });
                const data = await res.json();
                if (requestId !== requestRef.current) return;
                if (!res.ok) throw new Error(data.message || "Can't calculate delivery charge");
                setCharges(data);
            } catch (err) {
                if (requestId !== requestRef.current) return;
                setChargeError(err.message);
            }
        }, 300);
    }, [apiUrl, prdId]);

    // place order to DB
    const placeOrder = (e) => {
        if (!productData) return;

        if (userData != null && role === "customer") {
            setIsPlacingOrder(true);
            // Submit order using HttpOnly cookie via apiFetch
            apiFetch('/order', {
                method: "POST",
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify({
                    productID: prdId,
                    quantity: e.quantity,
                    address: e.address,
                    recipientName: e.recipientName,
                    mobileNumber: e.mobileNumber,
                    secondaryMobileNumber: e.secondaryMobileNumber,
                    postalCode: e.postalCode
                })
            }).then((res) => {
                if (!res.ok) {
                    toast.error("Can't place order!");
                    setIsPlacingOrder(false);
                } else {
                    toast.success("Order placed successfully! Redirecting...");
                    // Sync newly saved phone/address into UserContext if they were empty
                    const profileUpdates = {};
                    if (!String(userData?.contact || "").trim() && e.mobileNumber) {
                        profileUpdates.contact = String(e.mobileNumber).trim();
                    }
                    if (!String(userData?.address || "").trim() && e.address) {
                        profileUpdates.address = String(e.address).trim();
                    }
                    if (Object.keys(profileUpdates).length > 0 && updateUserData) {
                        updateUserData(profileUpdates);
                    }
                    // calculate reduce stock
                    const reducedStock = Math.max(0, productData.productStock - e.quantity);
                    fetch(apiUrl + '/product/stock/' + prdId, {
                        method: "PATCH",
                        headers: {
                            'Content-type': 'application/json'
                        },
                        body: JSON.stringify({ productStock: reducedStock })
                    }).finally(() => {
                        setIsPlacingOrder(false);
                        // Redirect to orders page after short moment
                        setTimeout(() => {
                            navigate('/treck-order');
                        }, 1200);
                    });
                }
            }).catch((err) => {
                console.error(err);
                toast.error("Failed to place order. Please try again.");
                setIsPlacingOrder(false);
            });
        } else {
            navigate(`/customer-login?redirectTo=place-order/${prdId}`);
        }
    };

    const goBack = () => {
        navigate(-1);
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <CustomerNavbar />
            {loading ? (
                <LoadingSpinner message="Preparing checkout details..." minHeight="70vh" />
            ) : (
                <AddOrder
                    productData={productData}
                    charges={charges}
                    chargeError={chargeError}
                    getCharges={getCharges}
                    placeOrder={placeOrder}
                    goBack={goBack}
                    isPlacingOrder={isPlacingOrder}
                />
            )}
        </>
    );
}
