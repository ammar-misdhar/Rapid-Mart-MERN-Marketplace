import { useNavigate, useSearchParams, useNavigationType } from "react-router-dom";
import SellerNavBar from "../../component/seller/SellerNavBar";
import OrderList from "../../component/sheared/OrderList";
import { useEffect, useState, useCallback, useRef, useContext } from "react";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";

const STORAGE_KEY = "viewOrdersState";
const MAX_AGE = 10 * 60 * 1000; // 10 minutes

window.addEventListener("pagehide", () => {
    sessionStorage.removeItem(STORAGE_KEY);
});

function readSaved(filter) {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const s = JSON.parse(raw);
        if (s.filter !== filter || Date.now() - s.savedAt > MAX_AGE) return null;
        return s;
    } catch {
        return null;
    }
}

export default function ViewOrders() {
    const navigate = useNavigate();

    const role = "seller";

    // CHANGED: login state comes from UserContext (HttpOnly cookie session), not localStorage
    const { userData } = useContext(UserContext);
    const isAuthenticated = userData != null;

    const [serachParms, setSearchParams] = useSearchParams();
    const filter = serachParms.get("filter") || "";

    const navigationType = useNavigationType();

    const [saved] = useState(() =>
        navigationType === "POP" ? readSaved(filter) : null
    );

    // a stale snapshot keeps scroll + page count but its data is re-fetched
    const usable = saved && !saved.stale;

    // only use saved data when the snapshot is not stale
    const [OrderData, setOrderData] = useState(usable ? saved.OrderData : []);
    const [loading, setLoading] = useState(!usable); // spinner for fresh fetch and stale refetch
    const [page, setPage] = useState(saved?.page || 1);
    const [hasMore, setHasMore] = useState(usable ? saved.hasMore : false);
    const [totalOrders, setTotalOrders] = useState(usable ? saved.totalOrders : 0);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // only skip the fetch when the snapshot is fresh
    const restoredFilter = useRef(usable ? filter : null);

    // for a stale snapshot, remember how many pages to re-fetch
    const staleRestore = useRef(
        saved && saved.stale ? { filter, pages: saved.page } : null
    );

    // scroll position to apply once the list is on screen
    const pendingScroll = useRef(saved ? saved.scrollY : null);

    // added limit and pageAfter params (defaults keep the old behavior)
    const fetchSellerOrders = useCallback((targetPage = 1, append = false, limit = 10, pageAfter = targetPage) => {
        // CHANGED: check context login instead of token
        if (!isAuthenticated) return;
        if (append) {
            setIsLoadingMore(true);
        } else {
            setLoading(true);
        }

        // CHANGED: apiFetch sends the HttpOnly cookie and refreshes it on 401
        apiFetch(`/order/seller?filter=${filter}&page=${targetPage}&limit=${limit}`, {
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
                    const more = res.hasMore !== undefined ? res.hasMore : (targetPage * limit < total);

                    if (append) {
                        setOrderData((prev) => [...prev, ...fetchedOrders]);
                    } else {
                        setOrderData(fetchedOrders);
                    }

                    setTotalOrders(total);
                    setHasMore(more);
                    setPage(pageAfter);
                } else {
                    if (!append) setOrderData([]);
                    setHasMore(false);
                }
            })
            .catch((err) => {
                console.error("Error fetching seller orders:", err);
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

        if (restoredFilter.current === filter) return;
        restoredFilter.current = null;

        // stale snapshot, so re-fetch every page that was loaded, in one request
        if (staleRestore.current && staleRestore.current.filter === filter) {
            const pages = staleRestore.current.pages;
            fetchSellerOrders(1, false, pages * 10, pages);
            return;
        }
        staleRestore.current = null;
        pendingScroll.current = null; // filter changed, so no scroll restore

        setPage(1);
        fetchSellerOrders(1, false);
    }, [fetchSellerOrders, filter, isAuthenticated]);

    // scroll once the list is rendered (works for fresh and stale restore)
    useEffect(() => {
        if (!loading && pendingScroll.current !== null) {
            window.scrollTo(0, pendingScroll.current);
            pendingScroll.current = null;
        }
    }, [loading]);

    const saveState = () => {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
                filter,
                OrderData,
                page,
                hasMore,
                totalOrders,
                scrollY: window.scrollY,
                savedAt: Date.now(),
            }));
        } catch (e) {
            // storage full or unavailable, ignore
        }
    };

    const handleLoadMore = () => {
        if (isLoadingMore || !hasMore) return;
        fetchSellerOrders(page + 1, true);
    };

    const clickEdit = (e) => {
        saveState();
        navigate('/manage-order/' + e);
    };

    const filteredOrder = (e) => {
        setSearchParams({ filter: e });
    };

    return (
        <>
            <SellerNavBar />
            <OrderList
                OrderData={OrderData}
                role={role}
                clickEdit={clickEdit}
                filteredOrder={filteredOrder}
                filter={filter}
                totalOrders={totalOrders}
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                onLoadMore={handleLoadMore}
                loading={loading}
            />
        </>
    );
}