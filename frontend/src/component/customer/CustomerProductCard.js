import StoreHeader, { STORE_CATEGORIES } from "./StoreHeader";
import LoadingSpinner from "../sheared/LoadingSpinner";
import { useEffect, useState } from "react";
import SearchBar from "../sheared/SearchBar";

/**
 * Dedicated Customer Storefront Product Grid component.
 * Displays the StoreHeader, Recommended carousel, Product grid, and Load More pagination.
 */
export default function CustomerProductCard({
    productData = [],
    recommandedPrd = [],
    selectedProductID,
    clickPlaceOrder,
    searchedProduct,
    searchQuery = "",
    loading = false,
    // Load More Pagination props
    hasMore,
    isLoadingMore,
    onLoadMore,
    totalProducts
}) {
    const hasActiveSearch = !!searchQuery;
    const [showSearch, setShowSearch] = useState(true);

    useEffect(() => {
        let lastY = window.scrollY;

        const onScroll = () => {
            const y = window.scrollY;
            if (Math.abs(y - lastY) < 8) return; // ignore tiny scrolls
            setShowSearch(y < lastY || y < 60);  // up or near top = show
            lastY = y;
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Human-readable label when filtering by a category or searching by text
    const activeCategory = STORE_CATEGORIES.find((c) => `category-${c.value}` === searchQuery);
    const displayLabel = activeCategory ? activeCategory.name : searchQuery;

    return (
        <>

            {/* Search Bar (full width, shows at top and when scrolling up) */}
            <div
                className="py-3 bg-light border-bottom sticky-top"
                style={{
                    top: "53px",
                    zIndex: 1010,
                    transform: showSearch ? "translateY(0)" : "translateY(-100%)",
                    transition: "transform 0.25s ease",
                }}
            >
                <div className="container d-flex justify-content-center">
                    <div className="w-100" style={{ maxWidth: "520px" }}>
                        <SearchBar role="customer" placeholder="Search your products..." />
                    </div>
                </div>
            </div>

            {/* Standard E-Commerce Header (Announcement strip + Categories + Hero) */}
            <StoreHeader searchQuery={searchQuery} onSelectCategory={searchedProduct} />

            {loading ? (
                <LoadingSpinner message="Discovering products for you..." minHeight="40vh" />
            ) : (
                <div className="container">
                    {/* RECOMMENDED FOR YOU SECTION (hidden during search/category filter) */}
                    {!hasActiveSearch && recommandedPrd?.length > 0 && (
                        <div className="my-4">
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div>
                                    <h4 className="fw-bold mb-0">Recommended for You</h4>
                                    <p className="text-muted small mb-0">Handpicked items based on your interest</p>
                                </div>
                            </div>

                            <div className="d-flex gap-3 overflow-x-auto pb-3 flex-nowrap align-items-stretch">
                                {recommandedPrd.map((item) => (
                                    <div
                                        key={`rec-${item._id}`}
                                        className="card border-0 shadow-sm rounded-4 flex-shrink-0 overflow-hidden"
                                        style={{ width: "210px", cursor: "pointer" }}
                                        onClick={() => selectedProductID(item._id)}
                                    >
                                        <div className="position-relative bg-light">
                                            <img
                                                src={item.image}
                                                className="card-img-top"
                                                alt={item.productName}
                                                loading="lazy"
                                                decoding="async"
                                                style={{ aspectRatio: "1/1", objectFit: "cover", width: "100%" }}
                                            />
                                            <span className="badge bg-warning text-dark position-absolute top-0 start-0 m-2 rounded-pill shadow-sm">
                                                ★ Top Pick
                                            </span>
                                        </div>

                                        <div className="card-body p-2 d-flex flex-column justify-content-between">
                                            <div>
                                                <h6 className="card-title fw-bold mb-1 text-truncate" title={item.productName}>
                                                    {item.productName}
                                                </h6>
                                                <p className="card-text text-muted small text-truncate mb-2" style={{ fontSize: "0.75rem" }}>
                                                    {item.productDescription}
                                                </p>
                                            </div>

                                            <div>
                                                <div className="mb-2">
                                                    <span className="text-primary fw-bold">
                                                        LKR {Number(item.sellingPrice || 0).toLocaleString()}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary w-100 rounded-pill py-1 fw-semibold"
                                                    style={{ fontSize: "0.75rem" }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        clickPlaceOrder(item._id);
                                                    }}
                                                >
                                                    Quick Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Section Header & Active Search / Filter Indicator */}
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 my-3">
                        <div>
                            <h4 className="fw-bold mb-0 text-dark">
                                {hasActiveSearch ? `Results for "${displayLabel}"` : "Explore All Products"}
                            </h4>
                            <p className="text-muted small mb-0">
                                {hasActiveSearch
                                    ? `${totalProducts || productData.length} matching products found`
                                    : "Fresh finds from verified sellers"}
                            </p>
                        </div>

                        {searchQuery.startsWith("category") && (
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                                onClick={() => searchedProduct("")}
                            >
                                <i className="fi fi-rr-cross-small me-1"></i>
                                Clear filter
                            </button>
                        )}
                    </div>

                    {/* Empty States */}
                    {productData.length === 0 && (
                        <div className="text-center py-5 bg-white rounded-4 border shadow-sm my-3">
                            <i className={`fi ${hasActiveSearch ? "fi-rr-search" : "fi-rr-box-open"} fs-1 text-muted d-block mb-3`}></i>
                            <h5 className="fw-bold text-dark">
                                {hasActiveSearch ? `No matches for "${displayLabel}"` : "No Products Found"}
                            </h5>
                            <p className="text-secondary small mb-3">
                                {hasActiveSearch
                                    ? "Try a different keyword or browse all categories."
                                    : "It looks like there's nothing listed yet."}
                            </p>
                            {hasActiveSearch && (
                                <button
                                    type="button"
                                    className="btn btn-dark btn-sm rounded-pill px-4"
                                    onClick={() => searchedProduct("")}
                                >
                                    View All Products
                                </button>
                            )}
                        </div>
                    )}

                    {/* Product Grid: 2 columns on mobile, 3 on tablet, 4 on desktop */}
                    <div className="row g-3">
                        {productData.map((item) => (
                            <div key={item._id} className="col-6 col-md-4 col-lg-3">
                                <div
                                    className="card h-100 shadow-sm border rounded-4 overflow-hidden bg-white"
                                    onClick={() => selectedProductID(item._id)}
                                    style={{ cursor: "pointer" }}
                                >
                                    {/* Top Square Product Image */}
                                    <div className="position-relative bg-light">
                                        <img
                                            src={item.image}
                                            className="card-img-top"
                                            alt={item.productName}
                                            loading="lazy"
                                            decoding="async"
                                            style={{
                                                aspectRatio: "1/1",
                                                objectFit: "cover",
                                                width: "100%",
                                                display: "block",
                                                opacity: item.status === 0 ? 0.4 : 1
                                            }}
                                        />
                                        <span
                                            className="badge bg-white text-dark border position-absolute top-0 start-0 m-2 small rounded-pill shadow-sm"
                                            style={{ opacity: 0.92 }}
                                        >
                                            New
                                        </span>
                                    </div>

                                    {/* Card Details */}
                                    <div className="card-body d-flex flex-column p-2 p-sm-3">
                                        <h6 className="card-title fw-bold mb-1 text-truncate" title={item.productName}>
                                            {item.productName}
                                        </h6>

                                        <p
                                            className="card-text text-muted small mb-2"
                                            style={{
                                                fontSize: "0.78rem",
                                                height: "2.3rem",
                                                overflow: "hidden",
                                                lineHeight: "1.45"
                                            }}
                                        >
                                            {item.productDescription}
                                        </p>

                                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 small mb-2">
                                            <span className="text-muted">{item?.soldCount ?? 0} Sold</span>
                                            <span className="text-primary fw-medium text-truncate">
                                                {item?.courierService || "Free Delivery"}
                                            </span>
                                        </div>

                                        <div className="mt-auto">
                                            <div className="text-primary fw-bold fs-6 mb-2">
                                                LKR {Number(item.sellingPrice || 0).toLocaleString()}
                                            </div>

                                            {item.productStock !== 0 ? (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-success w-100 rounded-pill fw-semibold"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        clickPlaceOrder(item._id);
                                                    }}
                                                >
                                                    Quick Add
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm bg-light text-danger w-100 rounded-pill border disabled"
                                                    style={{ fontSize: "0.8rem" }}
                                                >
                                                    Out of stock
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Load More Pagination */}
                    {productData.length > 0 && (
                        <div className="text-center my-4 py-3">
                            <p className="text-secondary small mb-2">
                                Showing <strong>{productData.length}</strong> of <strong>{totalProducts || productData.length}</strong> products
                            </p>

                            {hasMore && (
                                <button
                                    type="button"
                                    className="btn btn-outline-dark rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
                                    onClick={onLoadMore}
                                    disabled={isLoadingMore}
                                >
                                    {isLoadingMore ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                            <span>Loading more products...</span>
                                        </>
                                    ) : (
                                        <>
                                            <i className="fi fi-rr-angle-small-down fs-5"></i>
                                            <span>Load More Products</span>
                                        </>
                                    )}
                                </button>
                            )}

                            {!hasMore && productData.length >= 10 && (
                                <div className="mt-2">
                                    <span className="badge bg-light text-secondary border rounded-pill px-3 py-2 small fw-normal">
                                        <i className="fi fi-rr-check-circle me-1 text-success"></i>
                                        You've viewed all {productData.length} products
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </>
    );
}
