import { useEffect, useState } from "react";

export default function Imagegallery({ selectedProduct, placeOrder }) {
    const isOutofStock = selectedProduct.productStock === 0;

    // Support both new images[] array and legacy single image string
    const galleryImages = Array.isArray(selectedProduct?.images) && selectedProduct.images.length > 0
        ? selectedProduct.images
        : (selectedProduct?.image ? [selectedProduct.image] : []);

    const [activeIndex, setActiveIndex] = useState(0);

    // Reset selected thumbnail when viewing a different product
    useEffect(() => {
        setActiveIndex(0);
    }, [selectedProduct?._id]);

    const currentImage = galleryImages[activeIndex] || galleryImages[0] || null;
    const hasMultipleImages = galleryImages.length > 1;

    const showPrev = () => {
        setActiveIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
    };

    const showNext = () => {
        setActiveIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
    };

    return (
        <div
            className="container py-3 py-md-5 px-3"
            style={{ maxWidth: "1200px" }}
        >
            <div className="row g-4 g-lg-5 align-items-start">

                {/* LEFT SIDE - PRODUCT IMAGE */}
                <div className="col-12 col-md-6">
                    <div
                        className="position-relative bg-white border rounded-4 overflow-hidden p-2 p-md-3"
                        style={{
                            maxWidth: "100%",
                            margin: "0 auto"
                        }}
                    >
                        {/* Square Image Container */}
                        <div
                            className="rounded-3 overflow-hidden"
                            style={{
                                width: "100%",
                                aspectRatio: "1 / 1",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            }}
                        >
                            <img
                                src={currentImage}
                                alt={selectedProduct?.productName || "Product display"}
                                className="w-100 h-100"
                                style={{
                                    aspectRatio: "1 / 1",
                                    objectFit: "contain",
                                    display: "block"
                                }}
                            />

                            {/* Prev / Next arrows shown only when product has multiple images */}
                            {hasMultipleImages && (
                                <>
                                    <button
                                        type="button"
                                        onClick={showPrev}
                                        aria-label="Previous image"
                                        className="btn btn-light border shadow-sm rounded-circle position-absolute start-0 top-50 translate-middle-y ms-2 d-flex align-items-center justify-content-center"
                                        style={{ width: "36px", height: "36px", zIndex: 2 }}
                                    >
                                        <i className="fi fi-rr-angle-small-left fs-5 d-flex"></i>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={showNext}
                                        aria-label="Next image"
                                        className="btn btn-light border shadow-sm rounded-circle position-absolute end-0 top-50 translate-middle-y me-2 d-flex align-items-center justify-content-center"
                                        style={{ width: "36px", height: "36px", zIndex: 2 }}
                                    >
                                        <i className="fi fi-rr-angle-small-right fs-5 d-flex"></i>
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Stock Label */}
                        <div
                            className="position-absolute top-0 start-0 m-3"
                            style={{ zIndex: 1 }}
                        >
                            {selectedProduct.productStock > 0 ? (
                                <span className="badge bg-white text-dark border shadow-sm rounded-pill px-3 py-2">
                                    <i className="fi fi-rr-check-circle me-1"></i>
                                    In Stock
                                </span>
                            ) : (
                                <span className="badge bg-dark text-white rounded-pill px-3 py-2">
                                    Out of Stock
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Clickable Thumbnail Strip */}
                    {hasMultipleImages && (
                        <div className="d-flex justify-content-center gap-2 mt-3">
                            {galleryImages.map((imgUrl, idx) => (
                                <button
                                    key={`${imgUrl}-${idx}`}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    aria-label={`View image ${idx + 1}`}
                                    className={`p-1 bg-white rounded-3 overflow-hidden ${idx === activeIndex ? "border border-2 border-dark shadow-sm" : "border opacity-75"}`}
                                    style={{ width: "76px", height: "76px", flexShrink: 0 }}
                                >
                                    <img
                                        src={imgUrl}
                                        alt={`${selectedProduct?.productName || "Product"} thumbnail ${idx + 1}`}
                                        className="w-100 h-100 rounded-2"
                                        style={{ objectFit: "cover", display: "block" }}
                                    />
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Image Caption */}
                    <div className="d-flex align-items-center justify-content-center gap-2 mt-3 text-secondary small">
                        <i className="fi fi-rr-shield-check"></i>
                        <span>Shop with confidence</span>
                    </div>
                </div>

                {/* RIGHT SIDE - PRODUCT INFORMATION */}
                <div className="col-12 col-md-6">
                    <div className="d-flex flex-column h-100">

                        {/* Breadcrumb */}
                        <nav aria-label="breadcrumb" className="mb-3">
                            <ol className="breadcrumb small mb-0">
                                <li
                                    className="breadcrumb-item"
                                    style={{
                                        cursor: "pointer",
                                        color: "blue"
                                    }}
                                    onClick={() => window.history.back()}
                                >
                                    Shop
                                </li>

                                <li
                                    className="breadcrumb-item active text-truncate"
                                    aria-current="page"
                                    style={{ maxWidth: "220px" }}
                                >
                                    {selectedProduct.productName}
                                </li>
                            </ol>
                        </nav>

                        {/* Product Name */}
                        <h1
                            className="fw-bold text-dark mb-3"
                            style={{
                                fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                                lineHeight: "1.25",
                                overflowWrap: "anywhere"
                            }}
                        >
                            {selectedProduct.productName}
                        </h1>

                        {/* Stock and Sold Information */}
                        <div className="d-flex align-items-center flex-wrap gap-2 mb-3">
                            {selectedProduct.productStock > 0 ? (
                                <span className="badge bg-light text-success border rounded-pill px-3 py-2">
                                    <i className="fi fi-rr-check me-1"></i>
                                    In Stock: {selectedProduct.productStock}
                                </span>
                            ) : (
                                <span className="badge bg-dark text-white rounded-pill px-3 py-2">
                                    Out of Stock
                                </span>
                            )}

                            <span className="text-secondary small">
                                <i className="fi fi-rr-shopping-bag me-1"></i>
                                {selectedProduct.soldCount} Sold
                            </span>
                        </div>

                        {/* Price */}
                        <div className="border rounded-4 p-3 p-md-4 mb-4">
                            <small className="text-secondary d-block mb-1">
                                Price
                            </small>

                            <div className="d-flex align-items-baseline flex-wrap gap-2">
                                <h2
                                    className="fw-bold text-dark mb-0"
                                    style={{
                                        fontSize: "clamp(1.8rem, 4vw, 2.4rem)",
                                        overflowWrap: "anywhere"
                                    }}
                                >
                                    LKR {selectedProduct.sellingPrice?.toLocaleString()}
                                </h2>
                            </div>

                            {selectedProduct.productWeight ? (
                                <small className="text-success">
                                    Final delivery charges are shown at checkout.
                                </small>
                            ) : (
                                <small className="text-success">
                                    Free Delivery
                                </small>
                            )}

                        </div>

                        {/* Product Description */}
                        <div className="mb-4">
                            <h6 className="fw-bold text-dark mb-3">
                                Product Overview
                            </h6>

                            <div
                                className="border-start border-3 ps-3"
                                style={{ borderColor: "#222 !important" }}
                            >
                                <p
                                    className="text-secondary mb-0"
                                    style={{
                                        whiteSpace: "pre-wrap",
                                        lineHeight: "1.8",
                                        overflowWrap: "anywhere"
                                    }}
                                >
                                    {selectedProduct.productDescription}
                                </p>
                            </div>
                        </div>

                        {/* Order Action */}
                        <div className="mt-auto pt-2">
                            {isOutofStock ? (
                                <button
                                    className="btn btn-secondary btn-lg w-100 rounded-3 py-3 fw-bold"
                                    disabled={true}
                                >
                                    <i className="fi fi-rr-cross-circle me-2"></i>
                                    Currently Unavailable
                                </button>
                            ) : (
                                <button
                                    className="btn btn-success btn-lg w-100 rounded-3 py-3 fw-bold shadow-sm"
                                    onClick={() => placeOrder()}
                                >
                                    <i className="fi fi-rr-shopping-cart me-2"></i>
                                    Place Order Now
                                    <i className="fi fi-rr-arrow-right ms-2"></i>
                                </button>
                            )}

                            {/* Trust Information */}
                            <div className="d-flex justify-content-center align-items-center flex-wrap gap-3 mt-3">
                                <span className="small text-secondary">
                                    <i className="fi fi-rr-shield-check me-1"></i>
                                    Secure Checkout
                                </span>

                                <span className="text-secondary">•</span>

                                <span className="small text-secondary">
                                    <i className="fi fi-rr-box-alt me-1"></i>
                                    Convenient Delivery
                                </span>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );


}