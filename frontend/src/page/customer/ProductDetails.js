import { useNavigate, useParams } from "react-router-dom";
import Imagegallery from "../../component/customer/ImageGallery";
import { useCallback, useContext, useEffect, useState } from "react";
import CustomerNavbar from "../../component/customer/CustomerNavBar";
import ReviewCard from "../../component/sheared/ReviewCard";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ProductDetails() {
    const apiUrl = process.env.REACT_APP_API_URL;

    const navigate = useNavigate();
    const { userData, userRole } = useContext(UserContext);
    const isAuthenticatedCustomer = userData != null && userRole === "customer";
    const { prdId } = useParams();

    const role = "customer";

    const [productData, setProductData] = useState({});
    const [reviewData, setReviewData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewButtonFlag, setReviewButtonFlag] = useState(true);
    const [loginCustomer, setLoginCustomer] = useState("");

    const getReview = useCallback(() => {
        if (isAuthenticatedCustomer) {
            // Load customer reviews using HttpOnly cookie via apiFetch
            apiFetch(`/customerReview/${prdId}`, {
                method: "GET",
                headers: {
                    'Content-Type': 'application/json'
                }
            }).then((res) => {
                if (!res.ok) {
                    return null;
                }
                return res.json();
            }).then((res) => {
                if (res) {
                    setReviewData(res.reviewData || []);
                    setLoginCustomer(res.cusId);
                    setReviewButtonFlag(res.buttonFleg);
                } else {
                    console.log("can't get review data !");
                }
            }).catch((err) => {
                console.error("Error loading reviews:", err);
            });
        }
    }, [isAuthenticatedCustomer, prdId]);

    useEffect(() => {
        const getProductdata = () => {
            setLoading(true);
            fetch(apiUrl + `/product/${prdId}`)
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
                    console.error("Error loading product details:", err);
                }).finally(() => {
                    setLoading(false);
                });
        };

        getProductdata();
    }, [apiUrl, prdId]);

    useEffect(() => {
        getReview();
    }, [getReview]);

    const postReview = (e) => {
        apiFetch('/review', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productID: prdId, customerReview: e })
        }).then((res) => {
            if (!res.ok) {
                return null;
            }
            return res.json();
        }).then((res) => {
            if (res) {
                toast.success("Review posted successfully!");
                getReview();
            } else {
                toast.error("Can't post review");
            }
        }).catch((err) => {
            console.error(err);
            toast.error("Error posting review");
        });
    };

    const handleDeleteReview = (e) => {
        apiFetch(`/delete-review/${e}`, {
            method: "DELETE",
            headers: {
                'Content-Type': 'application/json'
            }
        }).then((res) => {
            if (res.status === 204) {
                toast.success("Review deleted");
                getReview();
            } else if (res.status === 400) {
                toast.error("Review locked. Seller has replied.");
            } else {
                console.log("Review not found");
            }
        }).catch((err) => {
            console.error(err);
        });
    };

    const placeOrder = () => {
        navigate('/place-order/' + prdId);
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <CustomerNavbar />
            {loading ? (
                <LoadingSpinner message="Loading product details..." minHeight="70vh" />
            ) : (
                <>
                    <Imagegallery
                        selectedProduct={productData}
                        placeOrder={placeOrder}
                    />
                    <ReviewCard
                        reviewData={reviewData}
                        reviewButtonFlag={reviewButtonFlag}
                        loginCustomer={loginCustomer}
                        postreview={postReview}
                        handleDeleteReview={handleDeleteReview}
                        role={role}
                    />
                </>
            )}
        </>
    );
}
