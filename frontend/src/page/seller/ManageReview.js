import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import SellerNavBar from "../../component/seller/SellerNavBar";
import ReviewCard from "../../component/sheared/ReviewCard";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { UserContext } from "../../context/UserContext"; // CHANGED
import { apiFetch } from "../../utils/api"; // CHANGED: cookie-based fetch wrapper
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ManageReview() {
    const apiUrl = process.env.REACT_APP_API_URL;

    // CHANGED: login state comes from UserContext instead of a localStorage token
    const { userData } = useContext(UserContext);
    const isAuthenticated = userData != null;

    const [reviewData, setReviewData] = useState([]);
    const [productData, setProductdata] = useState({});
    const [loading, setLoading] = useState(true);
    const { prdId } = useParams();

    const role = "seller";

    useEffect(() => {
        const getProduct = () => {
            return fetch(apiUrl + `/product/${prdId}`)
                .then((res) => {
                    if (!res.ok) {
                        return null;
                    }
                    return res.json();
                }).then((res) => {
                    if (res) {
                        setProductdata(res);
                    }
                }).catch((err) => {
                    console.error("Error loading product:", err);
                });
        };

        const getSellerReview = () => {
            // CHANGED: skip until the user is loaded, but keep Promise.all working
            if (!isAuthenticated) return Promise.resolve();
            // CHANGED: apiFetch sends the HttpOnly cookie, no Authorization header
            return apiFetch(`/sellerReview/${prdId}`, {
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
                }
            }).catch((err) => {
                console.error("Error loading reviews:", err);
            });
        };

        setLoading(true);
        Promise.all([getProduct(), getSellerReview()]).finally(() => {
            setLoading(false);
        });
    }, [apiUrl, isAuthenticated, prdId]); // CHANGED: depends on login state instead of token

    const refreshReviews = () => {
        // CHANGED: apiFetch instead of fetch, Authorization header removed
        apiFetch(`/sellerReview/${prdId}`, {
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
            }
        });
    };

    const postReplay = (e) => {
        // CHANGED: apiFetch so the cookie is sent with the reply request
        apiFetch('/seller-replay', {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reviewId: e.reviewId, sellerReplay: e.replay })
        }).then((res) => {
            if (res.ok) {
                refreshReviews();
                toast.success("Reply posted successfully!");
            } else {
                toast.error("Can't post reply");
            }
        }).catch((err) => {
            console.error(err);
        });
    };

    const handleDeleteReplay = (e) => {
        // CHANGED: apiFetch so the cookie is sent with the delete request
        apiFetch(`/delete-replay/${e}`, {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json'
            }
        }).then((res) => {
            if (res.status === 204) {
                toast.success("Reply deleted!");
                refreshReviews();
            } else {
                toast.error("Can't delete reply");
            }
        }).catch((err) => {
            console.error(err);
        });
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <SellerNavBar />
            {loading ? (
                <LoadingSpinner message="Loading reviews..." minHeight="65vh" />
            ) : (
                <ReviewCard
                    reviewData={reviewData}
                    productData={productData}
                    role={role}
                    postReplay={postReplay}
                    handleDeleteReplay={handleDeleteReplay}
                />
            )}
        </>
    );
}