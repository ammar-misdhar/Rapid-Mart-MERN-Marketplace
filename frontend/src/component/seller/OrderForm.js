import { useEffect, useState } from "react"

export default function OrderForm({ orderData, UpdateOrder, closeCliked, isSubmitting = false }) {

    const [formData, setFormData] = useState({
        status: "",
        trackingNo: "",
        sellerNote: ""
    });

    useEffect(() => {
        if (orderData) {
            setFormData({
                status: orderData.status || "Pending",
                trackingNo: orderData.trackingNo || "",
                sellerNote: orderData.sellerNote || ""
            });
        }
    }, [orderData]);

    return (
        <div className="container py-4 py-md-5">
            <div className="row justify-content-center">
                <div className="col-12 col-lg-8 col-xl-7">

                    <div className="card border-0 shadow rounded-4 overflow-hidden">

                        {/* Header */}
                        <div className="card-header bg-dark text-white p-4 border-0">
                            <div className="d-flex align-items-center gap-3">
                                <div
                                    className="d-flex align-items-center justify-content-center rounded-3 bg-secondary bg-opacity-25"
                                    style={{ width: "48px", height: "48px" }}
                                >
                                    <i className="fi fi-rr-edit fs-4"></i>
                                </div>

                                <div className="flex-grow-1">
                                    <h4 className="fw-bold mb-1">
                                        Edit Order
                                    </h4>
                                    <p className="text-white-50 small mb-0">
                                        Order ID: {orderData._id}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Form Body */}
                        <div className="card-body p-3 p-md-4 p-lg-5">
                            <form>

                                {/* Section Heading */}
                                <div className="mb-4">
                                    <h6 className="fw-bold text-dark mb-1">
                                        <i className="fi fi-rr-settings-sliders text-primary me-2"></i>
                                        Order Information
                                    </h6>
                                    <p className="text-muted small mb-0">
                                        Update the order status and shipment details below.
                                    </p>
                                </div>

                                {/* Order Status */}
                                <div className="mb-4">
                                    <label className="form-label fw-semibold small">
                                        Order Status
                                    </label>

                                    <div className="input-group">
                                        <span className="input-group-text bg-light">
                                            <i className="fi fi-rr-box text-muted"></i>
                                        </span>

                                        <select
                                            name="status"
                                            className="form-select py-2"
                                            value={formData.status}
                                            onChange={(e) => {
                                                const newState = e.target.value;
                                                setFormData({
                                                    ...formData,
                                                    status: newState
                                                });
                                            }}
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Processing">Processing</option>

                                            {(orderData.status !== "Shipped" &&
                                                orderData.status !== "Delivered" &&
                                                orderData.status !== "Returned") && (
                                                    <option value="Cancelled">Cancelled</option>
                                                )}

                                            <option value="Shipped">Shipped</option>
                                            <option value="Delivered">Delivered</option>

                                            {(orderData.status === "Shipped" ||
                                                orderData.status === "Delivered" ||
                                                orderData.status === "Returned") && (
                                                    <option value="Returned">Returned</option>
                                                )}
                                        </select>
                                    </div>

                                    <div className="form-text">
                                        Select the current stage of this order.
                                    </div>
                                </div>

                                {/* Tracking Number */}
                                <div className="mb-4">
                                    <label className="form-label fw-semibold small">
                                        Tracking Number
                                    </label>

                                    <div className="input-group">
                                        <span className="input-group-text bg-light">
                                            <i className="fi fi-rr-truck-side text-muted"></i>
                                        </span>

                                        <input
                                            type="text"
                                            name="trackingNumber"
                                            className="form-control py-2"
                                            placeholder="Enter tracking ID"
                                            value={formData.trackingNo}
                                            onChange={(e) => {
                                                const newTrackingNo = e.target.value;
                                                setFormData({
                                                    ...formData,
                                                    trackingNo: newTrackingNo
                                                });
                                            }}
                                        />
                                    </div>

                                    <div className="form-text">
                                        Add the courier tracking number for shipment updates.
                                    </div>
                                </div>

                                {/* Seller Notes */}
                                <div className="mb-4">
                                    <label className="form-label fw-semibold small">
                                        Internal Notes
                                        <span className="text-muted fw-normal ms-2">
                                            (Optional)
                                        </span>
                                    </label>

                                    <textarea
                                        name="notes"
                                        className="form-control"
                                        rows="3"
                                        placeholder="Add notes about this order..."
                                        value={formData.sellerNote}
                                        onChange={(e) => {
                                            const newSellerNote = e.target.value;
                                            setFormData({
                                                ...formData,
                                                sellerNote: newSellerNote
                                            });
                                        }}
                                    ></textarea>

                                    <div className="form-text">
                                        These notes are intended for internal order management.
                                    </div>
                                </div>

                                {/* Footer Actions */}
                                <div className="border-top pt-4 mt-4">
                                    <div className="d-flex flex-column-reverse flex-sm-row justify-content-between gap-2">

                                        <button
                                            type="button"
                                            className="btn btn-light border px-4 py-2"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                closeCliked();
                                            }}
                                        >
                                            <i className="fi fi-rr-cross-small me-2"></i>
                                            Close
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting || (formData.status === "Shipped" && formData.trackingNo === "")}
                                            className="btn btn-primary px-4 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                UpdateOrder(formData);
                                            }}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                    <span>Updating...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fi fi-rr-disk"></i>
                                                    <span>Update Order</span>
                                                </>
                                            )}
                                        </button>

                                    </div>
                                </div>

                            </form>
                        </div>
                    </div>

                    {/* Helper Text */}
                    <p className="text-muted text-center small mt-3 mb-0">
                        <i className="fi fi-rr-shield-check me-1"></i>
                        Review the order details before saving your changes.
                    </p>

                </div>
            </div>
        </div>


    )
}