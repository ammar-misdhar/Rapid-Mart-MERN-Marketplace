import { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/UserContext";

export default function AddOrder({ productData, charges, chargeError, getCharges, placeOrder, goBack, isPlacingOrder = false }) {
    const { userData } = useContext(UserContext);

    const [address, setAddress] = useState("");
    const [recipientName, setRecipientName] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [secondaryMobileNumber, setSecondaryMobileNumber] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [qtyInput, setQtyInput] = useState("1");

    // values come from backend (via the page)
    const subTotal = charges?.subTotal ?? 0;
    const ttldeliveryCharge = charges ? charges.deliveryCharge : null;
    const total = charges?.total ?? 0;
    const stockAvailable = parseInt(productData?.productStock || 0);
    const isOutofStock = stockAvailable === 0 || quantity > stockAvailable;

    // fill user details from context
    useEffect(() => {
        if (userData) {
            const fullName = `${userData?.firstName || ""} ${userData?.lastName || ""}`.trim();
            if (fullName) setRecipientName(fullName);
            if (userData?.contact) setMobileNumber(userData.contact);
            if (userData?.address) setAddress(userData.address);
        }
    }, [userData]);

    // calculate delivery charges when quantity changes
    useEffect(() => {
        if (productData?.productWeight) {
            getCharges(quantity);
        }
    }, [quantity, getCharges, productData?.productWeight]);

    const quantityChange = (newQty) => {
        const validated = Math.max(1, Math.min(stockAvailable || 99, Number(newQty) || 1));
        setQuantity(validated);
        setQtyInput(String(validated));
    };

    const isFormComplete =
        Boolean(productData?._id) &&
        !isOutofStock &&
        recipientName.trim().length > 0 &&
        mobileNumber.trim().length >= 9 &&
        address.trim().length > 0 &&
        postalCode.trim().length > 0 &&
        (!productData.productWeight || charges) &&
        !chargeError;

    const handleConfirmOrder = (e) => {
        if (e) e.preventDefault();
        if (!isFormComplete || isPlacingOrder) return;

        placeOrder({
            quantity: quantity,
            address: address.trim(),
            recipientName: recipientName.trim(),
            mobileNumber: mobileNumber.trim(),
            secondaryMobileNumber: secondaryMobileNumber.trim(),
            postalCode: postalCode.trim()
        });
    };

    const displayTotalAmount = productData?.productWeight
        ? Number(total || 0)
        : Number(productData?.sellingPrice || 0) * quantity;

    return (
        <div
            className="container-fluid py-3 py-md-4 px-2 px-md-3"
            style={{ backgroundColor: "#f8f9fa", minHeight: "100vh", paddingBottom: "110px" }}
        >
            <div className="container-fluid" style={{ maxWidth: "1200px" }}>

                {/* Back Link & Header */}
                <div className="d-flex align-items-center justify-content-between mb-3 px-1">
                    <button
                        onClick={goBack}
                        type="button"
                        className="btn btn-sm btn-link text-decoration-none text-dark p-0 d-inline-flex align-items-center gap-1"
                    >
                        <i className="fi fi-rr-arrow-left"></i>
                        <span className="fw-semibold small">Back to shopping</span>
                    </button>
                    <span className="badge bg-white text-success border rounded-pill px-3 py-2 small shadow-sm">
                        <i className="fi fi-rr-shield-check me-1"></i>
                        100% Cash on Delivery
                    </span>
                </div>

                <div className="row g-3 g-lg-4 align-items-start">

                    {/* LEFT COLUMN: Order Details & Delivery Form */}
                    <div className="col-12 col-lg-7">
                        <div className="card border rounded-4 shadow-sm overflow-hidden bg-white mb-3">

                            {/* Header */}
                            <div className="p-3 p-md-4 border-bottom bg-white">
                                <h5 className="fw-bold text-dark mb-1">Review Your Order</h5>
                                <p className="text-secondary small mb-0">
                                    Confirm item quantity and provide your delivery address
                                </p>
                            </div>

                            <div className="card-body p-3 p-md-4">

                                {/* 1. Product Summary Card */}
                                <div className="border rounded-4 p-2 p-sm-3 mb-3 mb-sm-4 bg-light bg-opacity-50">
                                    <div className="d-flex align-items-start align-items-sm-center gap-2 gap-sm-3">
                                        <div
                                            className="rounded-3 border bg-white overflow-hidden flex-shrink-0 d-flex align-items-center justify-content-center"
                                            style={{ width: "clamp(64px, 20vw, 82px)", aspectRatio: "1 / 1" }}
                                        >
                                            <img
                                                src={productData?.image}
                                                alt={productData?.productName || "Product"}
                                                className="w-100 h-100 object-fit-cover"
                                            />
                                        </div>

                                        {/* minWidth: 0 lets flex children shrink so text can wrap/truncate (Bootstrap has no min-w-0 class) */}
                                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                            <h6
                                                className="fw-bold text-dark mb-1"
                                                title={productData?.productName}
                                                style={{
                                                    display: "-webkit-box",
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: "vertical",
                                                    overflow: "hidden",
                                                    wordBreak: "break-word",
                                                }}
                                            >
                                                {productData?.productName}
                                            </h6>

                                            <div className="text-dark fw-bold mb-2">
                                                LKR {Number(productData?.sellingPrice || 0).toLocaleString()}
                                                <span className="text-secondary fw-normal small"> / item</span>
                                            </div>

                                            {/* Quantity Adjuster */}
                                            <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-sm-between gap-1 gap-sm-2">
                                                <small className="text-secondary fw-semibold">Quantity:</small>

                                                <div className="input-group" style={{ width: "140px", maxWidth: "100%" }}>
                                                    <button
                                                        className="btn btn-outline-dark d-flex align-items-center justify-content-center px-2"
                                                        type="button"
                                                        onClick={() => quantityChange(quantity - 1)}
                                                        disabled={quantity <= 1 || isPlacingOrder}
                                                        aria-label="Decrease quantity"
                                                        style={{ minWidth: "40px", minHeight: "40px" }}
                                                    >
                                                        <i className="fi fi-rr-minus-small"></i>
                                                    </button>

                                                    <input
                                                        type="text"
                                                        inputMode="numeric"
                                                        className="form-control text-center fw-bold px-1"
                                                        value={qtyInput}
                                                        onFocus={() => setQtyInput("")}
                                                        onChange={(e) => {
                                                            if (/^\d*$/.test(e.target.value)) setQtyInput(e.target.value);
                                                        }}
                                                        onBlur={() => quantityChange(qtyInput)}
                                                        onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
                                                        disabled={isPlacingOrder}
                                                        aria-label="Quantity"
                                                    />

                                                    <button
                                                        className="btn btn-outline-dark d-flex align-items-center justify-content-center px-2"
                                                        type="button"
                                                        onClick={() => quantityChange(quantity + 1)}
                                                        disabled={quantity >= stockAvailable || isOutofStock || isPlacingOrder}
                                                        aria-label="Increase quantity"
                                                        style={{ minWidth: "40px", minHeight: "40px" }}
                                                    >
                                                        <i className="fi fi-rr-plus-small"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {isOutofStock && (
                                        <div className="alert alert-danger py-2 px-3 mt-3 mb-0 small rounded-3 d-flex align-items-start">
                                            <i className="fi fi-rr-info me-2 flex-shrink-0"></i>
                                            <span>Requested quantity exceeds available stock ({stockAvailable} left).</span>
                                        </div>
                                    )}
                                </div>

                                {/* 2. Delivery Information Form */}
                                <div className="mb-4">
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <div
                                            className="rounded-3 bg-dark text-white d-flex align-items-center justify-content-center flex-shrink-0"
                                            style={{ width: "36px", height: "36px" }}
                                        >
                                            <i className="fi fi-rr-marker"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold text-dark mb-0">Delivery Address</h6>
                                            <small className="text-secondary">Where should we deliver your parcel?</small>
                                        </div>
                                    </div>

                                    <div className="p-3 p-md-4 rounded-4 bg-light border">
                                        {/* Recipient Full Name */}
                                        <div className="mb-3">
                                            <label className="form-label small fw-semibold text-dark">
                                                Recipient Full Name <span className="text-danger">*</span>
                                            </label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-white border-end-0">
                                                    <i className="fi fi-rr-user text-secondary"></i>
                                                </span>
                                                <input
                                                    type="text"
                                                    className="form-control bg-white border-start-0 py-2"
                                                    placeholder="e.g. John Doe"
                                                    value={recipientName}
                                                    onChange={(e) => setRecipientName(e.target.value)}
                                                    autoComplete="name"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {/* Phone Numbers */}
                                        <div className="row g-3 mb-3">
                                            <div className="col-12 col-md-6">
                                                <label className="form-label small fw-semibold text-dark">
                                                    Mobile Number <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-white border-end-0">
                                                        <i className="fi fi-rr-phone-call text-secondary"></i>
                                                    </span>
                                                    <input
                                                        type="tel"
                                                        className="form-control bg-white border-start-0 py-2"
                                                        inputMode="numeric"
                                                        maxLength={10}
                                                        placeholder="07X XXX XXXX"
                                                        value={mobileNumber}
                                                        onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                                        autoComplete="tel"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="col-12 col-md-6">
                                                <label className="form-label small fw-semibold text-dark">
                                                    Secondary Phone <span className="text-secondary fw-normal">(Optional)</span>
                                                </label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-white border-end-0">
                                                        <i className="fi fi-rr-phone-call text-secondary"></i>
                                                    </span>
                                                    <input
                                                        type="tel"
                                                        className="form-control bg-white border-start-0 py-2"
                                                        inputMode="numeric"
                                                        maxLength={10}
                                                        placeholder="Alternative contact"
                                                        value={secondaryMobileNumber}
                                                        onChange={(e) => setSecondaryMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Delivery Address */}
                                        <div className="mb-3">
                                            <label className="form-label small fw-semibold text-dark">
                                                Delivery Street Address <span className="text-danger">*</span>
                                            </label>
                                            <textarea
                                                className="form-control bg-white py-2"
                                                rows="3"
                                                placeholder="House/Building number, Street, Area, City"
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                autoComplete="street-address"
                                                required
                                            ></textarea>
                                        </div>

                                        {/* Postal Code */}
                                        <div className="mb-0">
                                            <label className="form-label small fw-semibold text-dark">
                                                Postal Code <span className="text-danger">*</span>
                                            </label>
                                            <div className="input-group" style={{ maxWidth: "260px" }}>
                                                <span className="input-group-text bg-white border-end-0">
                                                    <i className="fi fi-rr-mailbox text-secondary"></i>
                                                </span>
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={10}
                                                    className="form-control bg-white border-start-0 py-2"
                                                    placeholder="e.g. 10100"
                                                    value={postalCode}
                                                    onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                                    autoComplete="postal-code"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Payment Method */}
                                <div className="border rounded-4 p-3 bg-white">
                                    <div className="d-flex align-items-center gap-3">
                                        <div
                                            className="bg-success-subtle text-success border border-success-subtle rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                            style={{ width: "42px", height: "42px" }}
                                        >
                                            <i className="fi fi-rr-money-bill-wave fs-5"></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="fw-bold text-dark mb-0">Cash on Delivery (COD)</h6>
                                            <small className="text-secondary">Inspect package and pay cash to courier upon arrival.</small>
                                        </div>
                                        <i className="fi fi-rr-check-circle text-success fs-4"></i>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Sticky Order Summary for Desktop */}
                    <div className="col-12 col-lg-5">
                        <div
                            className="card border rounded-4 shadow-sm overflow-hidden bg-white"
                            style={{ position: "sticky", top: "20px" }}
                        >
                            <div className="p-3 p-md-4 border-bottom bg-white">
                                <div className="d-flex align-items-center gap-2">
                                    <i className="fi fi-rr-receipt fs-5 text-dark"></i>
                                    <h5 className="fw-bold text-dark mb-0">Order Summary</h5>
                                </div>
                            </div>

                            <div className="card-body p-3 p-md-4">
                                {/* Total highlight box */}
                                <div
                                    className="rounded-4 p-3 p-md-4 mb-4 text-white shadow-sm"
                                    style={{ backgroundColor: "#171717" }}
                                >
                                    <div className="small fw-semibold text-white-50 mb-1 text-uppercase">
                                        Total Amount to Pay
                                    </div>
                                    <div className="fw-bold" style={{ fontSize: "2rem" }}>
                                        LKR {displayTotalAmount.toLocaleString()}
                                    </div>
                                    <small className="text-white-50 d-inline-flex align-items-center gap-1 mt-1">
                                        <i className="fi fi-rr-box-alt"></i>
                                        Cash on Delivery included
                                    </small>
                                </div>

                                {/* Breakdown */}
                                <div className="d-flex justify-content-between align-items-center mb-2 small">
                                    <span className="text-secondary">Subtotal ({quantity} {quantity === 1 ? 'item' : 'items'}):</span>
                                    <span className="fw-semibold text-dark">
                                        LKR {(productData?.productWeight
                                            ? Number(subTotal || 0)
                                            : Number(productData?.sellingPrice || 0) * quantity
                                        ).toLocaleString()}
                                    </span>
                                </div>

                                <div className="d-flex justify-content-between align-items-center mb-3 small">
                                    <span className="text-secondary">Delivery Fee:</span>
                                    <span className="fw-semibold text-dark">
                                        {!productData?._id
                                            ? "..."
                                            : !productData?.productWeight
                                                ? "Free Delivery"
                                                : chargeError
                                                    ? chargeError
                                                    : ttldeliveryCharge === null
                                                        ? "Calculating..."
                                                        : `LKR ${Number(ttldeliveryCharge).toLocaleString()}`}
                                    </span>
                                </div>

                                {ttldeliveryCharge > 0 && productData?.courierService && (
                                    <div className="p-2 px-3 bg-light rounded-3 border mb-3 small">
                                        <div className="d-flex align-items-center justify-content-between text-secondary">
                                            <span>Courier: <strong>{productData.courierService}</strong></span>
                                            {charges?.parcelWeight && <span>Weight: {charges.parcelWeight}g</span>}
                                        </div>
                                    </div>
                                )}


                                {/* Desktop Confirm Button */}
                                <div className="d-none d-lg-block">
                                    <hr className="my-3 text-secondary opacity-25" />
                                    <button
                                        type="button"
                                        className="btn btn-dark btn-lg w-100 rounded-3 py-3 fw-bold shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
                                        onClick={handleConfirmOrder}
                                        disabled={!isFormComplete || isPlacingOrder}
                                    >
                                        {isPlacingOrder ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                <span>Placing COD Order...</span>
                                            </>
                                        ) : (
                                            <>
                                                <i className="fi fi-rr-check-circle"></i>
                                                <span>Confirm COD Order</span>
                                            </>
                                        )}
                                    </button>

                                    {!isFormComplete && (
                                        <p className="text-secondary text-center small mt-2 mb-0" style={{ fontSize: "0.8rem" }}>
                                            Please provide your name, phone number, and delivery address.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* MOBILE FIXED BOTTOM CHECKOUT BAR */}
            <div className="d-block d-lg-none fixed-bottom bg-white border-top shadow-lg p-3 z-3">
                <div className="container-fluid p-0 d-flex align-items-center justify-content-between gap-3">
                    <div className="min-w-0">
                        <small className="text-secondary d-block text-uppercase" style={{ fontSize: "0.7rem", fontWeight: "600" }}>
                            Total COD Amount
                        </small>
                        <div className="fw-bold text-dark fs-5 text-truncate">
                            LKR {displayTotalAmount.toLocaleString()}
                        </div>
                    </div>

                    <button
                        type="button"
                        className="btn btn-dark rounded-3 px-4 py-2 fw-bold d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0 shadow-sm"
                        style={{ minHeight: "48px" }}
                        onClick={handleConfirmOrder}
                        disabled={!isFormComplete || isPlacingOrder}
                    >
                        {isPlacingOrder ? (
                            <>
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                <span>Placing...</span>
                            </>
                        ) : (
                            <>
                                <i className="fi fi-rr-check-circle"></i>
                                <span>Confirm COD Order</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
