import { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/UserContext";

export default function AddOrder({ productData, prdQuantity, goBack }) {
    //const ImageUrl = process.env.REACT_APP_API_URL;
    //get customer address for default value
    const { userData } = useContext(UserContext);

    const [address, setAddress] = useState("");
    const [quantity, setQuantity] = useState(1);

    const total = parseInt(productData.sellingPrice) * parseInt(quantity);
    const isOutofStock = quantity > parseInt(productData.productStock);
    const isAdress = address !== "";

    useEffect(() => {
        if (userData?.address) {
            setAddress(userData?.address || "");
        }
    }, [userData])


    const quantityChange = (e) => {
        const value = e.target.value
        setQuantity(value)
    }

    const sendQuantity = (e) => {
        e.preventDefault();
        prdQuantity({ quantity: quantity, address: address });
        setQuantity(1);
    }

    return (
        <div className="card shadow border-0 rounded-4 overflow-hidden">
            {/* Header */}
            <div className="bg-white p-3 p-md-4 border-bottom d-flex justify-content-between align-items-center">
                <div>
                    <h5 className="mb-0 fw-bold text-dark">Review Order</h5>
                    <small className="text-muted">Double-check your item details</small>
                </div>
                <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-semibold">
                    <i className="fi fi-rr-money-bill-wave me-1"></i> Cash on Delivery
                </span>
            </div>

            <div className="card-body p-3 p-md-4">
                {/* 1. Product Summary Card */}
                <div className="p-3 bg-light rounded-3 mb-4">
                    <div className="d-flex flex-row align-items-center gap-3">
                        {productData.image && (
                            <div className="flex-shrink-0">
                                <img
                                    src={productData.image}
                                    alt={productData.productName}
                                    className="rounded-3 border bg-white object-fit-cover"
                                    style={{ width: "72px", height: "72px" }}
                                />
                            </div>
                        )}
                        <div className="flex-grow-1 min-w-0">
                            <h6
                                className="mb-1 fw-bold text-dark text-break line-clamp-2"
                                style={{
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                }}
                            >
                                {productData.productName}
                            </h6>
                            <p className="mb-2 text-muted small">
                                Unit Price: <span className="fw-semibold text-dark">LKR {productData.sellingPrice?.toLocaleString()}</span>
                            </p>

                            {/* Quantity Controls */}
                            <div className="d-flex align-items-center gap-2">
                                <span className="small text-muted me-1">Qty:</span>
                                <div className="input-group input-group-sm" style={{ width: "110px" }}>
                                    <button
                                        className="btn btn-outline-secondary px-2"
                                        type="button"
                                        onClick={() => quantityChange({ target: { value: Math.max(1, quantity - 1) } })}
                                        disabled={quantity <= 1}
                                    >
                                        -
                                    </button>
                                    <input
                                        type="number"
                                        value={quantity}
                                        className="form-control text-center fw-bold bg-white"
                                        min="1"
                                        onChange={quantityChange}
                                    />
                                    <button
                                        className="btn btn-outline-secondary px-2"
                                        type="button"
                                        onClick={() => quantityChange({ target: { value: quantity + 1 } })}
                                        disabled={isOutofStock}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Shipping Address Section */}
                <div className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="form-label fw-bold small text-uppercase text-secondary mb-0">
                            <i className="fi fi-rr-marker me-1"></i> Delivery Address
                        </label>
                        {!isAdress && <span className="text-danger small fw-semibold">Required *</span>}
                    </div>
                    <textarea
                        className={`form-control p-3 rounded-3 ${!isAdress ? 'border-danger' : ''}`}
                        rows="3"
                        placeholder="Enter complete house number, street name, and city..."
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        style={{ fontSize: '0.9rem', resize: 'none' }}
                    ></textarea>
                </div>

                {/* 3. Payment Method Badge */}
                <div className="border rounded-3 p-3 mb-4 d-flex align-items-center justify-content-between bg-white">
                    <div className="d-flex align-items-center gap-3">
                        <div className="bg-success-subtle text-success p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px" }}>
                            <i className="fi fi-rr-box-alt fs-5"></i>
                        </div>
                        <div>
                            <span className="fw-bold d-block text-dark small">Payment Method</span>
                            <span className="text-muted small">Pay with Cash upon Delivery</span>
                        </div>
                    </div>
                    <i className="fi fi-rr-check-circle text-success fs-5"></i>
                </div>

                {/* 4. Payment Breakdown */}
                <div className="bg-light p-3 rounded-3 mb-4">
                    <div className="d-flex justify-content-between mb-2 small">
                        <span className="text-muted">Subtotal ({quantity} {quantity > 1 ? 'items' : 'item'})</span>
                        <span className="fw-semibold text-dark">LKR {Number(total || 0).toLocaleString()}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-3 small">
                        <span className="text-muted">Delivery Fee</span>
                        <span className="text-success fw-bold">FREE</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                        <div>
                            <span className="fw-bold d-block">Total Amount</span>
                            <small className="text-muted" style={{ fontSize: '0.75rem' }}>Inclusive of all taxes</small>
                        </div>
                        <span className="fw-bold fs-4 text-primary">LKR {Number(total || 0).toLocaleString()}</span>
                    </div>
                </div>

                {/* 5. Action Buttons */}
                <div className="d-grid gap-2">
                    {isOutofStock ? (
                        <button className="btn btn-secondary btn-lg py-3 fw-bold rounded-3" disabled={true}>
                            Out of Stock (Max Available: {productData.productStock})
                        </button>
                    ) : (
                        <button
                            className="btn btn-primary btn-lg py-3 fw-bold rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                            onClick={sendQuantity}
                            disabled={!isAdress}
                        >
                            <span>Confirm Cash on Delivery Order</span>
                        </button>
                    )}

                    <button
                        className="btn btn-link text-muted text-decoration-none mt-1 py-2 fw-semibold small"
                        onClick={() => goBack()}
                    >
                        Cancel and return to shop
                    </button>
                </div>
            </div>
        </div>
    );
}