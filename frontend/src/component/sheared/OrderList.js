import { useState } from "react";
import LoadingSpinner from "./LoadingSpinner";

export default function OrderList({
    OrderData,
    role,
    clickEdit,
    cancelOrder,
    filteredOrder,
    filter,
    delivaryCode,
    totalOrders = 0,
    hasMore = false,
    isLoadingMore = false,
    onLoadMore,
    loading
}) {
    //const imageUrl = process.env.REACT_APP_API_URL;

    // Local state to manage delivery code input
    const [deliveryCodes, setDeliveryCodes] = useState({});

    const onClickFilter = (e) => {
        filteredOrder(e.currentTarget.name);
    };

    const handleDeliverySubmit = (ordId) => {
        const code = deliveryCodes[ordId] || "";

        if (!/^\d{4}$/.test(code)) {
            alert("Please enter a valid 4-digit delivery code.");
            return;
        }

        delivaryCode({ ordId, code });

        // clear this order's input after submitting
        setDeliveryCodes((prev) => ({ ...prev, [ordId]: "" }));
    };

    const filters = [
        { label: "All Orders", key: "allOrders" },
        { label: "Pending", key: "Pending" },
        { label: "Shipped", key: "Shipped" },
        { label: "Cancelled", key: "Cancelled" },
        { label: "Delivered", key: "Delivered" },
    ];

    const steps = [
        { label: "Placed", step: 1 },
        { label: "Processing", step: 2 },
        { label: "Shipped", step: 3 },
        { label: "Delivered", step: 4 },
    ];

    const statusMap = {
        Pending: 1,
        panding: 1,
        Processing: 2,
        Shipped: 3,
        Delivered: 4,
    };

    const isCancelledOrder = (status) =>
        status === "Cancelled" || status === "Order Canceled";

    return (
        <div className="container py-3 py-md-4" style={{ maxWidth: "900px" }}>

            {/* Page Header */}
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                <div className="min-w-0">
                    <h2 className="fw-bold h5 mb-0 text-dark">
                        {role === "customer" ? "Track Your Orders" : "Order Management"}
                    </h2>
                    <p className="text-muted small mb-0">
                        {role === "customer"
                            ? "Manage your purchases and track shipments."
                            : "Customer orders and delivery updates."}
                    </p>
                </div>

                {OrderData.length > 0 && (
                    <span className="badge bg-dark rounded-pill fw-normal px-3 py-2 flex-shrink-0">
                        {totalOrders > 0 ? totalOrders : OrderData.length}{" "}
                        {(totalOrders > 0 ? totalOrders : OrderData.length) === 1 ? "Order" : "Orders"}
                    </span>
                )}
            </div>

            {/* Filter Pills */}
            <div className="d-flex align-items-center gap-1 p-1 mb-3 bg-light rounded-pill border overflow-x-auto text-nowrap">
                {filters.map((item) => (
                    <button
                        key={item.key}
                        type="button"
                        name={item.key}
                        onClick={onClickFilter}
                        className={`btn btn-sm rounded-pill px-3 flex-shrink-0 ${filter === item.key || (item.key === "allOrders" && !filter)
                            ? "btn-dark"
                            : "btn-light text-secondary border-0"
                            }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <LoadingSpinner message="Fetching your orders..." minHeight="65vh" />
            ) : (
                <>
                    {/* Empty State */}
                    {OrderData.length === 0 && (
                        <div className="text-center py-4 bg-light rounded-3 border my-3">
                            <i className="fi fi-rr-box-open fs-2 text-muted d-block mb-2"></i>
                            <h6 className="fw-bold text-dark mb-1">No Orders Found</h6>
                            <p className="text-secondary small mb-0">
                                No orders match your current filter.
                            </p>
                        </div>
                    )}

                    {/* Orders List */}
                    <div className="d-flex flex-column gap-3">
                        {OrderData.map((order) => (
                            <div key={order._id} className="card border shadow-sm rounded-3 overflow-hidden">

                                {/* Card Header: ID, date, status */}
                                <div className="card-header bg-white py-2 px-3 d-flex justify-content-between align-items-center gap-2">
                                    <div className="small min-w-0">
                                        <span className="fw-bold text-dark">
                                            #{order._id.slice(-8).toUpperCase()}
                                        </span>
                                        <span className="text-muted ms-2">
                                            {order.createdAt
                                                ? new Date(order.createdAt).toLocaleDateString()
                                                : "Recent"}
                                        </span>
                                    </div>

                                    {order.status === "Returned" ? (
                                        <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                                            Returned
                                        </span>
                                    ) : isCancelledOrder(order.status) ? (
                                        <span className="badge rounded-pill bg-danger-subtle text-danger border border-danger-subtle">
                                            {order.status === "Order Canceled"
                                                ? role === "seller"
                                                    ? "Customer Canceled"
                                                    : "You Canceled"
                                                : "Canceled"}
                                        </span>
                                    ) : order.status === "Delivered" ? (
                                        <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle">
                                            Delivered
                                        </span>
                                    ) : (
                                        <span className="badge rounded-pill bg-primary-subtle text-primary border border-primary-subtle">
                                            {order.status}
                                        </span>
                                    )}
                                </div>

                                <div className="card-body p-3">

                                    {/* Product + Actions */}
                                    <div className="d-flex flex-column flex-md-row gap-3 align-items-md-center">
                                        <div className="d-flex gap-3 flex-grow-1 min-w-0">
                                            <img
                                                src={order.productID?.image}
                                                alt={order.productID?.productName}
                                                loading="lazy"
                                                decoding="async"
                                                className="rounded border object-fit-cover flex-shrink-0"
                                                style={{ width: "68px", height: "68px" }}
                                            />

                                            <div className="min-w-0">
                                                <h6 className="fw-bold text-dark mb-1 text-truncate">
                                                    {order.productID?.productName}
                                                </h6>

                                                <div className="text-muted small">
                                                    {order.courierService
                                                        ? `${order.courierService} · Delivery LKR ${order?.deliveryCharge}`
                                                        : "Free Delivery"}
                                                </div>

                                                <div className="small">
                                                    <span className="text-muted">Qty: </span>
                                                    <span className="fw-medium text-dark">{order.quantity}</span>
                                                    <span className="text-muted mx-1">·</span>
                                                    <span className="text-primary fw-bold">
                                                        LKR {order.amount?.toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {role === "seller" && order.status !== "Order Canceled" && (
                                            <button
                                                className="btn btn-warning btn-sm fw-medium px-3 flex-shrink-0"
                                                onClick={() => clickEdit(order._id)}
                                            >
                                                Update Status
                                            </button>
                                        )}

                                        {role === "customer" &&
                                            ["panding", "Pending", "Processing"].includes(order.status) && (
                                                <button
                                                    className="btn btn-outline-danger btn-sm fw-medium px-3 flex-shrink-0"
                                                    onClick={() => cancelOrder(order._id)}
                                                >
                                                    Cancel Order
                                                </button>
                                            )}
                                    </div>

                                    {/* Step Tracker */}
                                    <div className="px-3 py-2 bg-light rounded-3 border mt-3">
                                        {order.status === "Returned" ? (
                                            <div className="text-center text-warning-emphasis small fw-medium">
                                                This order has been returned by the customer.
                                            </div>
                                        ) : isCancelledOrder(order.status) ? (
                                            <div className="text-center text-danger small fw-medium">
                                                <i className="fi fi-rr-cross-circle me-1"></i>
                                                This order has been canceled.
                                            </div>
                                        ) : (
                                            <div className="position-relative">
                                                <div
                                                    className="progress position-absolute start-0 w-100"
                                                    style={{ height: "3px", top: "10px", zIndex: 0 }}
                                                >
                                                    <div
                                                        className="progress-bar bg-primary"
                                                        style={{
                                                            width: `${(((statusMap[order.status] || 1) - 1) / 3) * 100}%`,
                                                        }}
                                                    ></div>
                                                </div>

                                                <div className="d-flex justify-content-between position-relative z-1">
                                                    {steps.map((step) => {
                                                        const done = (statusMap[order.status] || 1) >= step.step;
                                                        return (
                                                            <div key={step.step} className="text-center bg-light px-1">
                                                                <div
                                                                    className={`rounded-circle d-flex align-items-center justify-content-center mx-auto ${done
                                                                        ? "bg-primary text-white"
                                                                        : "bg-white border text-muted"
                                                                        }`}
                                                                    style={{ width: "22px", height: "22px", fontSize: "11px" }}
                                                                >
                                                                    {done ? "✓" : step.step}
                                                                </div>
                                                                <span
                                                                    className={`d-block ${done ? "fw-bold text-dark" : "text-muted"}`}
                                                                    style={{ fontSize: "10px" }}
                                                                >
                                                                    {step.label}
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Customer Delivery Confirmation */}
                                    {role === "customer" && order.status === "Shipped" && (
                                        <div className="p-3 mt-3 bg-primary-subtle border border-primary-subtle rounded-3">
                                            <div className="fw-bold text-primary small">
                                                <i className="fi fi-rr-box-check me-1"></i>
                                                Received your package?
                                            </div>
                                            <p className="text-muted small mb-2">
                                                Enter the 4-digit code found inside the package.
                                            </p>

                                            <div className="input-group input-group-sm">
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={4}
                                                    className="form-control text-center"
                                                    placeholder="4-Digit Code"
                                                    value={deliveryCodes[order._id] || ""}
                                                    onChange={(e) =>
                                                        setDeliveryCodes((prev) => ({
                                                            ...prev,
                                                            [order._id]: e.target.value.replace(/\D/g, "").slice(0, 4),
                                                        }))
                                                    }
                                                />
                                                <button
                                                    className="btn btn-primary fw-bold"
                                                    type="button"
                                                    onClick={() => handleDeliverySubmit(order._id)}
                                                >
                                                    Confirm Delivery
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Order Details (collapsed by default) */}
                                    <details className="mt-3">
                                        <summary className="small fw-semibold text-primary" style={{ cursor: "pointer" }}>
                                            {role === "seller" ? "Shipping details" : "Order & seller details"}
                                        </summary>

                                        {role === "seller" ? (
                                            <div className="row g-2 small mt-1">
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Recipient:</span>{" "}
                                                    <span className="fw-medium">{order?.recipientName || "N/A"}</span>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Contact:</span>{" "}
                                                    <span className="fw-medium">
                                                        {order?.mobileNumber || "N/A"}
                                                        {order?.secondaryMobileNumber ? ` / ${order.secondaryMobileNumber}` : ""}
                                                    </span>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Postal Code:</span>{" "}
                                                    <span className="fw-medium">{order?.postalCode || "N/A"}</span>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Tracking No:</span>{" "}
                                                    <span className="fw-medium">{order?.trackingNo || "N/A"}</span>
                                                </div>
                                                <div className="col-12">
                                                    <span className="text-muted">Address:</span>{" "}
                                                    <span className="fw-medium">{order.address}</span>
                                                </div>
                                                <div className="col-12">
                                                    <div className="p-2 rounded-3 bg-primary-subtle border border-primary-subtle">
                                                        <span className="text-primary">
                                                            Include inside package (Delivery Code):
                                                        </span>{" "}
                                                        <span className="badge bg-primary ms-1">
                                                            {order?.deliveryCode || "N/A"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="col-12 text-success">
                                                    <span className="fw-semibold">Internal Note:</span>{" "}
                                                    {order.sellerNote || "No notes"}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="row g-2 small mt-1">
                                                <div className="col-12">
                                                    <div className="fw-bold text-primary">
                                                        <i className="fi fi-rr-shop me-1"></i>Seller
                                                    </div>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Name:</span>{" "}
                                                    <span className="fw-medium">
                                                        {order.productID?.sellerID?.firstName || ""}{" "}
                                                        {order.productID?.sellerID?.lastName || "N/A"}
                                                    </span>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Contact:</span>{" "}
                                                    <span className="fw-medium">
                                                        {order.productID?.sellerID?.contact || "N/A"}
                                                    </span>
                                                </div>

                                                <div className="col-12 border-top pt-2">
                                                    <div className="fw-bold text-primary">
                                                        <i className="fi fi-rr-box me-1"></i>My Order
                                                    </div>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Recipient:</span>{" "}
                                                    <span className="fw-medium">{order.recipientName || "N/A"}</span>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Contact:</span>{" "}
                                                    <span className="fw-medium">
                                                        {order.mobileNumber || "N/A"}
                                                        {order.secondaryMobileNumber ? ` / ${order.secondaryMobileNumber}` : ""}
                                                    </span>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Postal Code:</span>{" "}
                                                    <span className="fw-medium">{order.postalCode || "N/A"}</span>
                                                </div>
                                                <div className="col-12 col-sm-6">
                                                    <span className="text-muted">Tracking No:</span>{" "}
                                                    <span className="fw-medium text-primary">
                                                        {order.trackingNo || "Pending shipment"}
                                                    </span>
                                                </div>
                                                <div className="col-12">
                                                    <span className="text-muted">Address:</span>{" "}
                                                    <span className="fw-medium">{order.address || "N/A"}</span>
                                                </div>
                                                <div className="col-12">
                                                    <span className="text-muted">Seller Note:</span>{" "}
                                                    <span>{order.sellerNote || "No notes"}</span>
                                                </div>
                                            </div>
                                        )}
                                    </details>
                                </div>
                            </div>
                        ))}

                        {/* View More Orders Button for Incremental / Load More Pagination */}
                        {hasMore && (
                            <div className="text-center my-4 pt-2">
                                <p className="text-secondary small mb-2">
                                    Showing {OrderData.length} of {totalOrders || OrderData.length} orders
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-outline-dark rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
                                    onClick={onLoadMore}
                                    disabled={isLoadingMore}
                                >
                                    {isLoadingMore ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                            <span>Loading more orders...</span>
                                        </>
                                    ) : (
                                        <>
                                            <i className="fi fi-rr-angle-small-down fs-5"></i>
                                            <span>View More Orders</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        )}

                        {!hasMore && OrderData.length > 10 && (
                            <div className="text-center my-4 py-2">
                                <span className="badge bg-light text-secondary border rounded-pill px-3 py-2 small fw-normal">
                                    <i className="fi fi-rr-check-circle me-1 text-success"></i>
                                    All {OrderData.length} orders loaded
                                </span>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );


}