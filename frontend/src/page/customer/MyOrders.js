import { useEffect, useState, useCallback, useContext } from "react";
import OrderList from "../../component/sheared/OrderList";
import CustomerNavbar from "../../component/customer/CustomerNavBar";
import LoadingSpinner from "../../component/sheared/LoadingSpinner";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useSearchParams } from "react-router-dom";

export default function MyOrders() {
    const apiUrl = process.env.REACT_APP_API_URL;

    const role = 'customer';
    const { userData } = useContext(UserContext);
    const isAuthenticated = userData != null;

    const [OrderData, setOrderData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [totalOrders, setTotalOrders] = useState(0);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    const [serachParms, setSearchParams] = useSearchParams();
    const filter = serachParms.get("filter") || "";

    const fetchOrders = useCallback((targetPage = 1, append = false) => {
        if (!isAuthenticated) return;

        if (append) {
            setIsLoadingMore(true);
        } else {
            setLoading(true);
        }

        // Fetch customer orders using HttpOnly cookie via apiFetch
        apiFetch(`/order/customer?filter=${filter}&page=${targetPage}&limit=10`, {
            method: "GET",
            headers: {
                'Content-Type': 'application/json'
            }
        })
            .then((res) => {
                if (!res.ok) {
                    return null;
                }
                return res.json();
            })
            .then((res) => {
                if (res) {
                    const fetchedOrders = Array.isArray(res) ? res : (res.orders || []);
                    const total = res.total ?? fetchedOrders.length;
                    const more = res.hasMore !== undefined ? res.hasMore : (targetPage * 5 < total);

                    if (append) {
                        setOrderData((prev) => [...prev, ...fetchedOrders]);
                    } else {
                        setOrderData(fetchedOrders);
                    }

                    setTotalOrders(total);
                    setHasMore(more);
                    setPage(targetPage);
                } else {
                    if (!append) setOrderData([]);
                    setHasMore(false);
                }
            })
            .catch((err) => {
                console.error("Error fetching orders:", err);
                if (!append) setOrderData([]);
                setHasMore(false);
            })
            .finally(() => {
                setLoading(false);
                setIsLoadingMore(false);
            });
    }, [filter, isAuthenticated]);

    useEffect(() => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }
        fetchOrders(1, false);
    }, [fetchOrders, isAuthenticated]);

    const handleLoadMore = () => {
        if (isLoadingMore || !hasMore) return;
        fetchOrders(page + 1, true);
    };

    const cancelOrder = (e) => {
        fetch(apiUrl + `/order/${e}`, {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: "Order Canceled" })
        }).then((res) => {
            if (res.ok) {
                toast.success("Order Canceled!");
                fetchOrders(1, false);
            } else {
                toast.error("Can't Cancel Order!");
            }
        });
    };

    const filteredOrder = (e) => {
        setSearchParams({ filter: e });
    };

    const delivaryCode = (e) => {
        fetch(apiUrl + '/order/' + e.ordId, {
            method: "PATCH",
            headers: {
                'Content-type': 'application/json'
            },
            body: JSON.stringify({ delivaryCode: e.code })
        }).then((res) => {
            if (!res.ok) {
                return null;
            }
            return res.json();
        }).then((data) => {
            if (data) {
                setOrderData((prev) =>
                    prev.map((item) =>
                        item._id === data._id
                            ? { ...item, status: "Delivered" }
                            : item
                    )
                );
                toast.success("Status Updated");
            } else {
                toast.error("Can't update status !");
            }
        });
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <CustomerNavbar />
            <OrderList
                OrderData={OrderData}
                role={role}
                delivaryCode={delivaryCode}
                cancelOrder={cancelOrder}
                filteredOrder={filteredOrder}
                filter={filter}
                totalOrders={totalOrders}
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                loading={loading}
                onLoadMore={handleLoadMore}
            />
        </>
    );
}
