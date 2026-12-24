import { randomInt } from 'crypto';
import mongoose from "mongoose";
import orderModel from "../model/orderModel.js";
import productModel from "../model/productMoodel.js";
import customerModel from "../model/customerModel.js";
import { calculateTotals } from "../utils/deliveryCharge.js";


//post order
const postOrder = async (req, res) => {
    const { productID, address, recipientName, mobileNumber, secondaryMobileNumber, postalCode } = req.body;
    const customerID = req.user.id;

    try {
        // validate quantity
        const quantity = parseInt(req.body.quantity, 10);
        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Invalid quantity" });
        }

        // get product from DB (price AND weight are needed for the calculation)
        const verifyProduct = await productModel.findOne({ _id: productID, status: 1 })
            .select('sellingPrice productWeight courierService');
        if (!verifyProduct) return res.status(404).json({ message: "Product not found" });

        // server-side calculation
        const totals = calculateTotals(verifyProduct, quantity);

        const deliveryCode = randomInt(0, 10000)
            .toString()
            .padStart(4, '0');

        const newOrder = new orderModel({
            customerID: new mongoose.Types.ObjectId(customerID),
            productID: new mongoose.Types.ObjectId(productID),
            quantity,
            status: "Pending",                    // set by server, not the frontend
            subTotal: totals.subTotal,
            deliveryCharge: totals.deliveryCharge,
            courierService: verifyProduct.courierService || "",
            amount: totals.total,                 // amount = total
            address,
            recipientName,
            mobileNumber,
            secondaryMobileNumber,
            postalCode,
            deliveryCode
        });

        await newOrder.save();

        // Save customer phone & address into profile only if those fields are currently empty
        // (avoids overwriting a saved home address when shipping a gift elsewhere)
        const customer = await customerModel.findById(customerID).select('contact address').lean();
        if (customer) {
            const profileUpdates = {};
            if ((!customer.contact || !String(customer.contact).trim()) && mobileNumber) {
                profileUpdates.contact = String(mobileNumber).trim();
            }
            if ((!customer.address || !String(customer.address).trim()) && address) {
                profileUpdates.address = String(address).trim();
            }
            if (Object.keys(profileUpdates).length > 0) {
                await customerModel.findByIdAndUpdate(customerID, { $set: profileUpdates });
            }
        }

        await productModel.findByIdAndUpdate(productID, {
            $inc: { soldCount: quantity },
        });

        res.status(200).json(newOrder);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

//get customer order by id token
const getCustomerOrder = async (req, res) => {
    const filter = req.query.filter;
    const page = parseInt(req.query.page || req.query.p || 1, 10);
    const limit = parseInt(req.query.limit || 5, 10);

    try {
        const query = { customerID: req.user.id };
        if (filter && filter !== "" && filter !== "allOrders") {
            query.status = filter;
        }

        const total = await orderModel.countDocuments(query);
        const orders = await orderModel.find(query)
            .select('status quantity amount recipientName postalCode address trackingNo sellerNote mobileNumber secondaryMobileNumber createdAt productID deliveryCharge courierService')
            .populate({
                path: 'productID',
                select: 'productName sellerID image',
                populate: {
                    path: 'sellerID',
                    select: 'contact firstName lastName'
                }
            })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            orders,
            total,
            page,
            limit,
            hasMore: (page * limit) < total
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }

}

//get seller order by Id 
const getSellerOrder = async (req, res) => {
    const selId = req.user.id;
    const filter = req.query.filter;
    const page = parseInt(req.query.page || req.query.p || 1, 10);
    const limit = parseInt(req.query.limit || 5, 10);

    try {
        const sellerProducts = await productModel.find({ sellerID: selId }).select('_id');
        const sellerProductIds = sellerProducts.map(p => p._id);

        const query = { productID: { $in: sellerProductIds } };
        if (filter && filter !== "" && filter !== "allOrders") {
            query.status = filter;
        }

        const total = await orderModel.countDocuments(query);
        const orders = await orderModel.find(query)
            .populate({
                path: 'productID',
                select: 'productName sellerID image'
            })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            orders,
            total,
            page,
            limit,
            hasMore: (page * limit) < total
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }

}

//get order by ID for patch some details form
const getOrderByID = async (req, res) => {
    const id = req.params.ordId;
    try {
        const order = await orderModel.findById(id)
            .select('status trackingNo sellerNote quantity')
        if (!order) return res.status(404).json("Order not found");
        res.status(200).json(order);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

//patch order details if order status Cancelled increase quantity
const updateSomeOrderData = async (req, res) => {
    const { ordId } = req.params;
    const { status, trackingNo, sellerNote, delivaryCode } = req.body;
    try {
        if (delivaryCode) {
            const verifyOrder = await orderModel.findOne({ _id: ordId, deliveryCode: delivaryCode })
            if (!verifyOrder) return res.status(404).json({ message: "Order not found or invalid delivery code" });
            const updateStatus = await orderModel.findByIdAndUpdate(ordId, { $set: { status: "Delivered" } }, { new: true });
            return res.status(200).json(updateStatus);
        }
        const order = await orderModel.findById(ordId)
        if (!order) return res.status(404).json({ message: "Order not found" });

        if (status === "Cancelled" && order.status !== "Cancelled" ||
            status === "Returned" && order.status !== "Returned" ||
            status === "Order Canceled" && order.status !== "Order Canceled") {
            //increase the stock when status cancelled or returend
            await productModel.findByIdAndUpdate(order.productID,
                {
                    $inc: { productStock: order.quantity, soldCount: -order.quantity }
                });
        }
        if (status !== "Cancelled" && order.status === "Cancelled" ||
            status !== "Returned" && order.status === "Returned") {
            //reduce the stock when status cancelled to not cancelles or returend to not redurend
            await productModel.findByIdAndUpdate(order.productID,
                {
                    $inc: { productStock: -order.quantity, soldCount: order.quantity }
                });
        }

        //patch data to order collection 
        const updateData = await orderModel.findByIdAndUpdate(ordId, { $set: { status, trackingNo, sellerNote } }, { new: true });
        res.status(200).json(updateData)

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }

}

const calculateOrder = async (req, res) => {
    try {
        const quantity = parseInt(req.body.quantity, 10);
        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Invalid quantity" });
        }

        const product = await productModel.findById(req.body.productID);
        if (!product) return res.status(404).json({ message: "Product not found" });

        res.status(200).json(calculateTotals(product, quantity));
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export { postOrder, updateSomeOrderData, getOrderByID, getCustomerOrder, getSellerOrder, calculateOrder }