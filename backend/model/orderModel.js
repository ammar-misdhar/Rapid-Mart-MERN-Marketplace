import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    customerID: { type: mongoose.Schema.Types.ObjectId, ref: 'customer', required: true },
    productID: { type: mongoose.Schema.Types.ObjectId, ref: 'product', required: true },
    recipientName: { type: String, required: true },
    mobileNumber: { type: String, required: true },
    secondaryMobileNumber: { type: String },
    subTotal: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true },
    courierService: { type: String, default: "" },
    address: { type: String },
    postalCode: { type: String, required: true },
    quantity: { type: Number, required: true },
    status: { type: String, required: true },
    amount: { type: Number, required: true },
    deliveryCode: { type: String, required: true },
    trackingNo: { type: String },
    sellerNote: { type: String }
}, { timestamps: true });

const orderModel = mongoose.model('order', orderSchema);
export default orderModel;