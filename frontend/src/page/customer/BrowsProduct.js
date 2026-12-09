import { useNavigate, useSearchParams, useNavigationType } from "react-router-dom"; // ADDED useNavigationType
import CustomerProductCard from "../../component/customer/CustomerProductCard";
import { useEffect, useState, useCallback, useRef } from "react";
import CustomerNavbar from "../../component/customer/CustomerNavBar";

// ADDED: sessionStorage settings for restoring the list when user comes back
const STORAGE_KEY = "browsProductState";
const MAX_AGE = 10 * 60 * 1000; // 10 minutes

// ADDED: when the page is really unloaded (refresh / close tab), drop the saved
// snapshot so the next load fetches fresh data. In-app navigation does not trigger this.
window.addEventListener("pagehide", () => {
    sessionStorage.removeItem(STORAGE_KEY);
});

// ADDED: read saved state only if it matches the current search and is not too old
function readSaved(query) {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const s = JSON.parse(raw);
        if (s.query !== query || Date.now() - s.savedAt > MAX_AGE) return null;
        return s;
    } catch {
        return null;
    }
}

export default function BrowsProduct() {
    const apiUrl = process.env.REACT_APP_API_URL;
    const navigate = useNavigate();

    const [searchParam, setSearchParam] = useSearchParams();
    const searchQuary = searchParam.get('qury') || "";

    // ADDED: "POP" means the user came back with the back/forward button
    const navigationType = useNavigationType();

    // ADDED: restore only on back navigation, not on a fresh visit
    const [saved] = useState(() =>
        navigationType === "POP" ? readSaved(searchQuary) : null
    );

    // =========================================================================
    // LOAD MORE PAGINATION STATES:
    // - productData: Stores the accumulated array of loaded products
    // - page: Tracks the current page index for fetching the next batch
    // - hasMore: Flag indicating if more products exist in the database
    // - isLoadingMore: Spinner state specifically for the "Load More" button
    // =========================================================================
    const [productData, setProductData] = useState(saved?.productData || []);
    const [recommandedPrd, setRecommandedPrd] = useState(saved?.recommandedPrd || []);
    const [loading, setLoading] = useState(!saved); // Initial full-page loading indicator (no spinner when restoring)
    const [isLoadingMore, setIsLoadingMore] = useState(false); // Button spinner indicator
    const [page, setPage] = useState(saved?.page || 1);
    const [hasMore, setHasMore] = useState(saved?.hasMore || false);
    const [lenth, setLenth] = useState(saved?.lenth || 0); // Total products count matching current query

    // ADDED: remembers which query was restored so the first fetch can be skipped
    const restoredQuery = useRef(saved ? searchQuary : null);

    // =========================================================================
    // FETCH PRODUCTS FUNCTION:
    // Handles initial fetch (targetPage = 1, append = false) and
    // progressive incremental loading (targetPage > 1, append = true)
    // =========================================================================
    const fetchProducts = useCallback((targetPage = 1, append = false) => {
        if (append) {
            setIsLoadingMore(true); // Only show spinner on "Load More" button, don't flash whole screen
        } else {
            setLoading(true); // Full page spinner on initial load / filter change
        }

        fetch(`${apiUrl}/products/customer?p=${targetPage}&qury=${encodeURIComponent(searchQuary)}`)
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
                        // LOAD MORE: Append new batch to existing product list
                        setProductData((prev) => [...prev, ...newProducts]);
                    } else {
                        // INITIAL / FILTER CHANGE: Replace product list with first batch
                        setProductData(newProducts);
                        setRecommandedPrd(res.recomandation || []);
                    }

                    setLenth(totalCount);
                    setPage(targetPage);
                    // Determine if more items remain to be fetched (limit is 10 per page)
                    setHasMore((targetPage * 10) < totalCount);
                } else {
                    if (!append) setProductData([]);
                    setHasMore(false);
                }
            })
            .catch((err) => {
                console.error("Error fetching products:", err);
                if (!append) setProductData([]);
                setHasMore(false);
            })
            .finally(() => {
                setLoading(false);
                setIsLoadingMore(false);
            });
    }, [apiUrl, searchQuary]);

    useEffect(() => {
        // ADDED: skip the fetch if this exact query was just restored from storage
        if (restoredQuery.current === searchQuary) return;
        restoredQuery.current = null;

        setPage(1);
        fetchProducts(1, false);
    }, [fetchProducts, searchQuary]);

    // ADDED: restore scroll position after the restored list has rendered
    useEffect(() => {
        if (saved) {
            window.scrollTo({
                top: saved.scrollY,
                left: 0,
                behavior: "instant",
            });
        }
        // eslint-disable-next-line
    }, []);

    // ADDED: save list state + scroll position right before leaving the page
    const saveState = () => {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
                query: searchQuary,
                productData,
                recommandedPrd,
                page,
                hasMore,
                lenth,
                scrollY: window.scrollY,
                savedAt: Date.now(),
            }));
        } catch (e) {
            // storage full or unavailable, ignore
        }
    };

    // =========================================================================
    // LOAD MORE HANDLER:
    // Triggered when user clicks "Load More Products" button in ProductCard
    // =========================================================================
    const handleLoadMore = () => {
        if (isLoadingMore || !hasMore) return;
        fetchProducts(page + 1, true);
    };

    // Updates the search query in URL params; automatically resets search to page 1
    const searchedProduct = (e) => {
        if (e === "") {
            setSearchParam({});
        } else {
            setSearchParam({ qury: e });
        }
    };

    const clickPlaceOrder = (e) => {
        saveState(); // ADDED
        navigate('/place-order/' + e);
    };

    const selectedProductID = (e) => {
        saveState(); // ADDED
        navigate('/product/' + e);
    };

    return (
        <div>
            <CustomerNavbar />
            <CustomerProductCard
                productData={productData}
                recommandedPrd={recommandedPrd}
                loading={loading}
                clickPlaceOrder={clickPlaceOrder}
                selectedProductID={selectedProductID}
                searchedProduct={searchedProduct}
                searchQuery={searchQuary}
                // LOAD MORE PROPS FOR PRODUCTCARD
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                onLoadMore={handleLoadMore}
                totalProducts={lenth}
            />

        </div>
    );
}