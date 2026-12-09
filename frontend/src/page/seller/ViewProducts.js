import { useNavigate, useNavigationType, useSearchParams } from "react-router-dom";
import SellerProductCard from "../../component/seller/SellerProductCard";
import { useEffect, useState, useCallback, useRef, useContext } from "react";
import SellerNavBar from "../../component/seller/SellerNavBar";
import { UserContext } from "../../context/UserContext";
import { apiFetch } from "../../utils/api";

const STORAGE_KEY = "viewProductState";
const MAX_AGE = 10 * 60 * 1000;
const PAGE_SIZE = 10; // ADDED: products per page (must match the backend default)

window.addEventListener("pagehide", () => {
    sessionStorage.removeItem(STORAGE_KEY);
});

function readSaved(quary) {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const s = JSON.parse(raw);
        if (s.quary !== quary || Date.now() - s.savedAt > MAX_AGE) return null;
        return s;

    } catch {
        return null;
    }
}

export default function ViewProduct() {
    const { userData } = useContext(UserContext);
    const isAuthenticated = userData != null;

    const navigate = useNavigate();

    const [searchParam, setSearchParam] = useSearchParams();
    const searchQuary = searchParam.get('qury') || "";

    const navigationType = useNavigationType();

    const [saved] = useState(() =>
        navigationType === "POP" ? readSaved(searchQuary) : null
    );
    const usable = saved && !saved.stale;

    // =========================================================================
    // LOAD MORE PAGINATION STATES FOR SELLER:
    // - productData: Accumulated list of seller's products
    // - page: Current page number for batch fetching
    // - hasMore: Whether more products exist beyond the current page
    // - isLoadingMore: Loading spinner for the "Load More Products" button
    // =========================================================================
    const [productData, setProductData] = useState(usable ? saved.productData : []);
    const [lowStockPrd, setLowStockPrd] = useState(usable ? saved.lowStockPrd : []);
    const [loading, setLoading] = useState(!usable); // Full-page initial loader
    const [isLoadingMore, setIsLoadingMore] = useState(false); // Incremental button loader
    const [page, setPage] = useState(saved?.page || 1);
    const [hasMore, setHasMore] = useState(usable ? saved.hasMore : false);
    const [lenth, setLenth] = useState(usable ? saved.lenth : 0); // Total seller products count

    // Dashboard stats state
    const [sellerStats, setSellerStats] = useState(usable ? saved.sellerStats : null);
    const [statsLoading, setStatsLoading] = useState(!usable);

    const restoredQuery = useRef(usable ? searchQuary : null);

    const staleRestore = useRef(
        saved && saved.stale ? { searchQuary, pages: saved.page } : null
    );

    // scroll position to apply once the list is on screen
    const pendingScroll = useRef(saved ? saved.scrollY : null);

    // =========================================================================
    // FETCH SELLER PRODUCTS:
    // Handles initial fetch (targetPage = 1, append = false) and
    // progressive incremental loading (targetPage > 1, append = true)
    // CHANGED: limit and pageAfter params. A stale refetch sends one request
    // with limit = pages * PAGE_SIZE, then sets page back to pageAfter.
    // =========================================================================
    const fetchSellerProducts = useCallback((targetPage = 1, append = false, limit = PAGE_SIZE, pageAfter = targetPage) => {
        if (!isAuthenticated) return;

        if (append) {
            setIsLoadingMore(true); // Show spinner only on the Load More button
        } else {
            setLoading(true); // Full page spinner on initial load / search change
        }

        // CHANGED: sends limit to the backend via HttpOnly cookie apiFetch
        apiFetch(`/products/seller?p=${targetPage}&limit=${limit}&qury=${encodeURIComponent(searchQuary)}`, {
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
                    const newProducts = res.products || [];
                    const totalCount = res.lenth || 0;

                    if (append) {
                        // LOAD MORE: Append new batch to existing seller product list
                        setProductData((prev) => [...prev, ...newProducts]);
                    } else {
                        // INITIAL / SEARCH CHANGE: Replace list with first batch
                        setProductData(newProducts);
                        setLowStockPrd(res?.lowStockPrd || []);
                    }

                    setLenth(totalCount);
                    setPage(pageAfter); // CHANGED: pageAfter instead of targetPage
                    // CHANGED: check against PAGE_SIZE and the page we end on
                    setHasMore((pageAfter * PAGE_SIZE) < totalCount);
                } else {
                    if (!append) setProductData([]);
                    setHasMore(false);
                }
            })
            .catch((err) => {
                console.error("Error fetching seller products:", err);
                if (!append) setProductData([]);
                setHasMore(false);
            })
            .finally(() => {
                setLoading(false);
                setIsLoadingMore(false);
            });
    }, [isAuthenticated, searchQuary]);

    useEffect(() => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }

        if (restoredQuery.current === searchQuary) return;
        restoredQuery.current = null;

        // CHANGED: stale snapshot, so re-fetch every loaded page in ONE request
        if (staleRestore.current && staleRestore.current.searchQuary === searchQuary) {
            const pages = staleRestore.current.pages;
            fetchSellerProducts(1, false, pages * PAGE_SIZE, pages);
            return;
        }
        staleRestore.current = null;
        pendingScroll.current = null; // search changed, so no scroll restore

        setPage(1);
        fetchSellerProducts(1, false);
    }, [fetchSellerProducts, searchQuary]);

    // scroll only after the list has rendered (loading is false)
    useEffect(() => {
        if (!loading && pendingScroll.current !== null) {
            window.scrollTo({
                top: saved.scrollY,
                left: 0,
                behavior: "instant",
            });
            pendingScroll.current = null;
        }
    }, [loading]);

    // Load seller dashboard stats once
    useEffect(() => {
        if (!isAuthenticated) {
            setStatsLoading(false);
            return;
        }

        if (restoredQuery.current === searchQuary) return;
        restoredQuery.current = null;
        getSellerStats();

    }, [isAuthenticated]);

    const saveState = () => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            quary: searchQuary,
            sellerStats,
            productData,
            lowStockPrd,
            page,
            hasMore,
            lenth,
            scrollY: window.scrollY,
            savedAt: Date.now(),

        }))
    }

    // =========================================================================
    // LOAD MORE HANDLER FOR SELLER:
    // Fetches the next page of products and appends them
    // =========================================================================
    const handleLoadMore = () => {
        if (isLoadingMore || !hasMore) return;
        fetchSellerProducts(page + 1, true);
    };

    const getSellerStats = () => {
        apiFetch(`/seller/stats`, {
            method: "GET",
            headers: {
                'Content-Type': 'application/json'
            }
        }).then((res) => {
            if (!res.ok) return null;
            return res.json();
        }).then((res) => {
            if (res) setSellerStats(res);
        }).catch((err) => {
            console.error("Error fetching seller stats:", err);
        }).finally(() => {
            setStatsLoading(false);
        });
    };

    const searchedProduct = (e) => {
        if (e === "") {
            setSearchParam({});
        } else {
            setSearchParam({ qury: e });
        }
    };

    const handleEdit = (e) => {
        saveState();
        navigate(`/manage-product/edit-prd?prdId=${e}`);
    };

    const clickManageReview = (e) => {
        saveState();
        navigate(`/manage-review/${e}`);
    };

    const handleDeactivate = (prdId) => {
        apiFetch(`/product/deactivate/${prdId}`, {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json'
            }
        }).then((res) => {
            if (res.ok) {
                // Refresh list from page 1 and update stats
                fetchSellerProducts(1, false);
                getSellerStats();
            } else {
                console.log("can't deactivate");
            }
        });
    };

    const handleActivate = (prdId) => {
        apiFetch(`/product/activate/${prdId}`, {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json'
            }
        }).then((res) => {
            if (res.ok) {
                // Refresh list from page 1 and update stats
                fetchSellerProducts(1, false);
                getSellerStats();
            } else {
                console.log("can't activate");
            }
        });
    };

    return (
        <>
            <SellerNavBar />
            <SellerProductCard
                productData={productData}
                lowStockPrd={lowStockPrd}
                handleActivate={handleActivate}
                handleDeactivate={handleDeactivate}
                handleEdit={handleEdit}
                searchedProduct={searchedProduct}
                clickManageReview={clickManageReview}
                sellerStats={sellerStats}
                statsLoading={statsLoading}
                searchQuery={searchQuary}
                loading={loading}
                // LOAD MORE PROPS FOR PRODUCTCARD
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                onLoadMore={handleLoadMore}
                totalProducts={lenth}
            />
        </>
    );
}