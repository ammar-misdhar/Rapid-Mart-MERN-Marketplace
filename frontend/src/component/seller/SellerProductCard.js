import LoadingSpinner from "../sheared/LoadingSpinner";
import SearchBar from "../sheared/SearchBar";
import SellerDashboardStats from "./SellerDashboardStats";
import { useEffect, useState } from "react";


/**
 * Dedicated Seller Inventory & Dashboard Product List component.
 * Displays SellerDashboardStats, Low Stock alert strip, horizontal inventory rows, and Load More pagination.
 */
export default function SellerProductCard({
    productData = [],
    lowStockPrd = [],
    searchedProduct,
    handleEdit,
    clickManageReview,
    handleDeactivate,
    handleActivate,
    sellerStats,
    statsLoading,
    loading = false,
    searchQuery = "",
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

    if (loading) {
        return <LoadingSpinner message="Loading your seller dashboard and products..." minHeight="50vh" />;
    }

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
                        <SearchBar role="seller" placeholder="Search your products..." />
                    </div>
                </div>
            </div>

            <div className="container py-3">
                {/* Seller Dashboard Summary Stats (hidden during search) */}
                {!hasActiveSearch && (
                    <SellerDashboardStats stats={sellerStats} loading={statsLoading} />
                )}

                {/* Low Stock Alert Strip */}
                {!hasActiveSearch && lowStockPrd?.length > 0 && (
                    <div className="my-4">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <div>
                                <h4 className="fw-bold mb-0">Low Stock Products</h4>
                                <p className="text-muted small mb-0">Restock soon to avoid missing orders</p>
                            </div>
                        </div>

                        <div className="d-flex gap-3 overflow-x-auto pb-3 flex-nowrap align-items-stretch">
                            {lowStockPrd.map((item) => (
                                <div
                                    key={item._id}
                                    className="card border shadow-sm rounded-4 flex-shrink-0 overflow-hidden"
                                    style={{ width: "215px", cursor: "pointer" }}
                                    onClick={() => handleEdit(item._id)}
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
                                        <span className="badge bg-danger text-white position-absolute top-0 start-0 m-2 rounded-pill shadow-sm">
                                            Low Stock
                                        </span>
                                    </div>

                                    <div className="card-body p-2 d-flex flex-column justify-content-between">
                                        <div>
                                            <h6 className="card-title fw-bold mb-1 text-truncate" title={item.productName}>
                                                {item.productName}
                                            </h6>
                                            <p className="card-text text-muted small text-truncate mb-1" style={{ fontSize: "0.75rem" }}>
                                                {item.productDescription}
                                            </p>
                                        </div>

                                        <div>
                                            <div className="mb-2">
                                                <span className="text-danger fw-semibold small">
                                                    Stock: {item.productStock?.toLocaleString() ?? 0}
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger w-100 rounded-pill py-1 fw-semibold"
                                                style={{ fontSize: "0.75rem" }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEdit(item._id);
                                                }}
                                            >
                                                Restock Item
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Seller Inventory Header */}
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 my-4 px-1">
                    <div>
                        <h4 className="fw-bold mb-1 text-dark">
                            {hasActiveSearch ? `Search Results for "${searchQuery}"` : "My Products"}
                        </h4>
                        <p className="text-secondary small mb-0">
                            Manage listings, stock levels, reviews, and product visibility
                        </p>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        {productData.length > 0 && (
                            <span className="badge bg-dark rounded-pill px-3 py-2 fw-semibold">
                                {hasActiveSearch ? (totalProducts ?? productData.length) : (sellerStats?.totalProducts ?? productData.length)}{" "}
                                {(hasActiveSearch ? (totalProducts ?? productData.length) : (sellerStats?.totalProducts ?? productData.length)) === 1
                                    ? "Product"
                                    : "Products"}
                            </span>
                        )}
                    </div>
                </div>

                {/* Empty States */}
                {productData.length === 0 && (
                    <div className="text-center py-5 bg-white rounded-4 border shadow-sm my-3">
                        <i className={`fi ${hasActiveSearch ? "fi-rr-search" : "fi-rr-boxes"} fs-1 text-muted d-block mb-3`}></i>
                        <h5 className="fw-bold text-dark">
                            {hasActiveSearch ? "No Matches Found" : "No Products Found"}
                        </h5>
                        <p className="text-secondary small mb-3">
                            {hasActiveSearch
                                ? `No products match your search "${searchQuery}".`
                                : "You haven't listed any products yet."}
                        </p>
                        {hasActiveSearch && (
                            <button
                                type="button"
                                className="btn btn-dark btn-sm rounded-pill px-4"
                                onClick={() => searchedProduct("")}
                            >
                                Show All My Products
                            </button>
                        )}
                    </div>
                )}

                {/* Seller Horizontal Inventory Cards */}
                <div className="d-flex flex-column gap-3 mb-4">
                    {productData.map((item) => (
                        <div
                            key={item._id}
                            className="card border rounded-4 shadow-sm overflow-hidden bg-white"
                            style={{
                                opacity: item.status === 0 ? 0.8 : 1,
                                transition: "all 0.2s ease-in-out"
                            }}
                        >
                            <div className="card-body p-3 p-md-4">
                                <div className="row g-3 align-items-center">
                                    {/* Left: Thumbnail with Active/Inactive badge */}
                                    <div className="col-auto">
                                        <div
                                            className="position-relative rounded-3 overflow-hidden border bg-light d-flex align-items-center justify-content-center"
                                            style={{ width: "105px", height: "105px", flexShrink: 0 }}
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.productName}
                                                loading="lazy"
                                                decoding="async"
                                                className="w-100 h-100"
                                                style={{
                                                    objectFit: "cover",
                                                    opacity: item.status === 0 ? 0.45 : 1
                                                }}
                                            />
                                            {item.status === 0 ? (
                                                <span className="badge bg-secondary position-absolute top-0 start-0 m-1 px-2 py-1 small rounded-pill">
                                                    Inactive
                                                </span>
                                            ) : (
                                                <span className="badge bg-success position-absolute top-0 start-0 m-1 px-2 py-1 small rounded-pill">
                                                    Active
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Middle: Details & Metric Pills */}
                                    <div className="col min-w-0">
                                        <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                                            <h6 className="fw-bold text-dark mb-0 fs-5 text-truncate" title={item.productName}>
                                                {item.productName}
                                            </h6>
                                            {item.category && (
                                                <span className="badge bg-light text-secondary border rounded-pill px-2 py-1 small text-capitalize">
                                                    {item.category.replace("-", " & ")}
                                                </span>
                                            )}
                                        </div>

                                        <p
                                            className="text-secondary small mb-2"
                                            style={{
                                                maxHeight: "2.6rem",
                                                overflow: "hidden",
                                                fontSize: "0.85rem",
                                                lineHeight: "1.3"
                                            }}
                                        >
                                            {item.productDescription}
                                        </p>

                                        <div className="d-flex align-items-center flex-wrap gap-2 gap-md-3">
                                            <div className="fw-bold text-dark fs-5 me-1">
                                                LKR {Number(item.sellingPrice || 0).toLocaleString()}
                                            </div>

                                            <span className={`badge rounded-pill px-3 py-1 border ${item.productStock === 0
                                                ? "bg-danger text-white"
                                                : item.productStock <= 5
                                                    ? "bg-warning text-dark"
                                                    : "bg-light text-dark"
                                                }`}>
                                                <i className="fi fi-rr-box me-1"></i>
                                                Stock: <strong>{item.productStock ?? 0}</strong>
                                            </span>

                                            <span className="badge bg-light text-secondary border rounded-pill px-3 py-1">
                                                <i className="fi fi-rr-shopping-bag me-1 text-success"></i>
                                                Sold: <strong>{item.soldCount ?? 0}</strong>
                                            </span>

                                            <span className="badge bg-light text-secondary border rounded-pill px-3 py-1 d-none d-sm-inline-flex">
                                                <i className="fi fi-rr-truck-side me-1"></i>
                                                {item.courierService || "Free Delivery"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Right: Action Buttons */}
                                    <div className="col-12 col-lg-auto pt-2 pt-lg-0 border-top border-lg-0">
                                        <div className="d-flex flex-wrap flex-lg-column gap-2 justify-content-end">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-dark rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 flex-grow-1 flex-lg-grow-0"
                                                disabled={item.status === 0}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    clickManageReview(item._id);
                                                }}
                                                title="Manage Customer Reviews"
                                            >
                                                <i className="fi fi-rr-star text-dark"></i>
                                                <span>Reviews</span>
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-dark rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 flex-grow-1 flex-lg-grow-0 shadow-sm"
                                                disabled={item.status === 0}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEdit(item._id);
                                                }}
                                                title="Edit Product Details"
                                            >
                                                <i className="fi fi-rr-edit"></i>
                                                <span>Edit</span>
                                            </button>

                                            {item.status === 1 ? (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 flex-grow-1 flex-lg-grow-0"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeactivate(item._id);
                                                    }}
                                                    title="Deactivate this product"
                                                >
                                                    <i className="fi fi-rr-eye-crossed"></i>
                                                    <span>Deactivate</span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-success rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 flex-grow-1 flex-lg-grow-0"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleActivate(item._id);
                                                    }}
                                                    title="Activate this product"
                                                >
                                                    <i className="fi fi-rr-check"></i>
                                                    <span>Activate</span>
                                                </button>
                                            )}
                                        </div>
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
        </>
    );

}
