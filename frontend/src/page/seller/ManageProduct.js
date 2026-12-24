import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import ProductForm from "../../component/seller/ProductForm";
import SellerNavBar from "../../component/seller/SellerNavBar";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api"; // CHANGED: cookie-based fetch wrapper
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ManageProduct() {
    const apiUrl = process.env.REACT_APP_API_URL;

    const navigate = useNavigate();
    const [searchParam] = useSearchParams();
    const [selectedProduct, setselectedProduct] = useState({});
    const [aiDescriptionText, setAiDescriptionText] = useState("");
    const [loading, setLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // CHANGED: localStorage token removed, the HttpOnly cookie is sent by apiFetch
    const { userData } = useContext(UserContext);
    const { oparator } = useParams();
    const prdId = searchParam.get('prdId') || "";
    // Sellers (e.g. Google OAuth sign-ups) must save a phone number before posting a product
    const missingPhone = oparator === 'add-prd' && !String(userData?.contact || '').trim();

    const markProductsListStale = () => {
        try {
            const raw = sessionStorage.getItem("viewProductState");
            if (!raw) return;
            const s = JSON.parse(raw);
            s.stale = true;
            sessionStorage.setItem("viewProductState", JSON.stringify(s));
        } catch (e) {
            // ignore
        }
    };

    useEffect(() => {
        if (oparator !== 'add-prd' && prdId) {
            setLoading(true);
            // edit mode: seller-only endpoint, cookie sent by apiFetch
            apiFetch(`/seller/product/${prdId}`, { method: "GET" })
                .then((res) => {
                    if (!res.ok) {
                        return null;
                    }
                    return res.json();
                }).then((res) => {
                    if (res) {
                        setselectedProduct(res);
                    } else {
                        toast.error("Product not found");
                        setTimeout(() => navigate("/dashboard"), 1200);
                    }
                }).catch((err) => {
                    console.error("Error loading product for edit:", err);
                }).finally(() => {
                    setLoading(false);
                });
        } else {
            setselectedProduct({});
            setLoading(false);
        }
    }, [oparator, prdId, navigate]);

    const formData = (e) => {
        if (oparator !== 'add-prd' && !prdId) return;

        setIsSubmitting(true);
        const data = new FormData();
        data.append('productName', e.productName);
        data.append('productDescription', e.productDescription);
        data.append('productStock', e.productStock);
        data.append('sellingPrice', e.sellingPrice);
        data.append('category', e.category);
        data.append('courierService', e.courierService);
        data.append('productWeight', e.productWeight);

        // Separate existing URLs and newly picked File objects, while preserving exact slot order
        const existingImages = [];
        const imageOrder = [];
        let newFileIndex = 0;

        (e.images || []).forEach((item) => {
            if (item instanceof File) {
                data.append('images', item);
                imageOrder.push(`new:${newFileIndex++}`);
            } else if (typeof item === 'string' && item) {
                existingImages.push(item);
                imageOrder.push(`url:${item}`);
            }
        });

        if (oparator !== 'add-prd') {
            data.append('existingImages', JSON.stringify(existingImages));
            data.append('imageOrder', JSON.stringify(imageOrder));
        }

        const endPoint = oparator === 'add-prd' ? `/product` : `/product/${prdId}`;
        const methord = oparator === 'add-prd' ? "POST" : "PUT";

        // CHANGED: apiFetch sends the HttpOnly cookie, no Authorization header.
        // No Content-Type header, so the browser sets the multipart boundary for FormData.
        apiFetch(endPoint, {
            method: methord,
            body: data
        }).then(async (res) => {
            if (!res.ok) {
                let msg = "Can't save product. Please check all details.";
                try {
                    const errData = await res.json();
                    if (errData?.message) msg = errData.message;
                } catch {
                    // Keep default error message
                }
                toast.error(msg);
            } else {
                if (oparator === "add-prd") {
                    toast.success("Product published successfully!");
                    markProductsListStale();
                    setTimeout(() => {
                        navigate("/dashboard");
                    }, 1200);
                } else {
                    toast.success("Product updated successfully!");
                    markProductsListStale();
                    setTimeout(() => {
                        navigate(-1);
                    }, 1200);
                }
            }
        }).catch((err) => {
            console.error(err);
            toast.error("Server error while saving product");
        }).finally(() => {
            setIsSubmitting(false);
        });
    };

    const goBack = () => {
        navigate(-1);
    };

    const fetchAiDescription = (productName) => {
        setAiDescriptionText("");
        fetch(apiUrl + `/api/ai/generate-description`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: productName })
        }).then((res) => {
            if (!res.ok) {
                return null;
            }
            return res.json();
        }).then((data) => {
            if (data && data.description) {
                setAiDescriptionText(data.description);
            } else {
                setAiDescriptionText("error");
                toast.error("Can't generate AI Description");
            }
        }).catch((err) => {
            console.error(err);
            setAiDescriptionText("error");
            toast.error("AI service temporarily unavailable");
        });
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <SellerNavBar />
            {loading ? (
                <LoadingSpinner message="Loading product information..." minHeight="65vh" />
            ) : (
                <ProductForm
                    formData={formData}
                    goBack={goBack}
                    fetchAiDescription={fetchAiDescription}
                    selectedProduct={selectedProduct}
                    oparator={oparator}
                    aiDescriptionText={aiDescriptionText}
                    isSubmitting={isSubmitting}
                    missingPhone={missingPhone}
                />
            )}
        </>
    );
}