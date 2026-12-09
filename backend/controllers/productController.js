import mongoose from "mongoose";
import productModel from "../model/productMoodel.js";
import { v2 as cloudinary } from "cloudinary";
import { Readable } from 'stream';
import { request } from "http";

// Calling config() with no arguments forces Cloudinary to read process.env.CLOUDINARY_URL
cloudinary.config();

const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder: 'marketplace_products' },
            (error, result) => {
                if (result) resolve(result);
                else reject(error);
            }
        );

        Readable.from(fileBuffer).pipe(uploadStream);
    });
};

//post new product seller
const postNewProduct = async (req, res) => {
    const sellerID = req.user.id;
    const { productName, productDescription, productStock, costPrice, sellingPrice, category, courierService, productWeight } = req.body;
    try {
        //const image = req.file.filename;//product image
        if (!req.file) {
            return res.status(400).json({ message: 'Product image is required.' });
        }

        const cloudinaryResult = await uploadToCloudinary(req.file.buffer);

        const newProduct = new productModel({
            productName,
            productDescription,
            productStock,
            costPrice,
            sellingPrice,
            category,
            status: 1,
            courierService: courierService,
            productWeight: productWeight ? Number(productWeight) : null,
            //image,
            image: cloudinaryResult.secure_url,
            sellerID: new mongoose.Types.ObjectId(sellerID)
        });

        await newProduct.save()
        res.status(200).json(newProduct);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

// Escape special regex characters so user input can't break or slow down the search
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

//with Pagination
//get product for brows product customer
const getAllProduct = async (req, res) => {

    const qury = req.query.qury || "";
    //for Pagination
    // FIX: page was undefined when not sent, which made (page - 1) * limit = NaN
    const page = Math.max(parseInt(req.query.p, 10) || 1, 1);//current page
    const limit = 10;//item per page

    // RANKING: best products first (most sold), newest as tie-breaker,
    // _id last so the order is always stable between pages (no duplicates/missing items)
    const rankSort = { soldCount: -1, createdAt: -1, _id: -1 };

    try {
        if (qury !== "") {
            if (qury.startsWith("category")) {
                const filterValue = qury.slice(9);
                const filterProduct = await productModel.find({ category: filterValue, status: 1 })
                    .select('productName productDescription productStock sellingPrice image soldCount status courierService')
                    .sort(rankSort) // FIX: added sort (needed for consistent pagination)
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .lean(); // faster, returns plain objects

                // 2. Get the TOTAL number of items that match this search
                // FIX: added status: 1 so the total matches the products shown
                const searchedLen = await productModel.countDocuments({ category: filterValue, status: 1 });
                res.status(200).json({ products: filterProduct, lenth: searchedLen })
            } else {
                // Create the search filter once so it's identical for both calls
                // FIX: escapeRegex added to protect against regex injection
                const searchFilter = { productName: { $regex: escapeRegex(qury), $options: 'i' }, status: 1 };

                const searchedProduct = await productModel.find(searchFilter)
                    .select('productName productDescription productStock sellingPrice image soldCount status courierService')
                    .sort(rankSort) // FIX: added sort
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .lean();

                // 2. Get the TOTAL number of items that match this search
                const searchedLen = await productModel.countDocuments(searchFilter);

                res.status(200).json({ products: searchedProduct, lenth: searchedLen })
            }

        } else {
            const product = await productModel.find({ status: 1 })
                .select('productName productDescription productStock sellingPrice image soldCount status courierService')
                .sort(rankSort) // FIX: best selling first, then newest
                .skip((page - 1) * limit)//start
                .limit(limit)//start + limit
                .lean();

            // Product recommandation
            // FIX: only run on page 1, no need to repeat it on every page
            let recommandedPrds = [];
            if (page === 1) {
                recommandedPrds = await productModel.find({ status: 1, soldCount: { $gt: 0 } })
                    .select('productName productDescription productStock sellingPrice image soldCount status courierService')
                    .sort({ soldCount: -1 }) // Sorts by soldCount from highest to lowest
                    .limit(5)
                    .lean();
            }

            const len = await productModel.countDocuments({ status: 1 });//for total page
            res.status(200).json({ products: product, lenth: len, recomandation: recommandedPrds });
        }
    } catch (error) {
        console.log(error);
        // FIX: don't leak internal error details to the client
        res.status(500).json({ message: "Failed to fetch products" })
    }
}

const custSearchSuggestion = async (req, res) => {
    const q = req.query.q;
    if (!q) return res.json([]);
    try {
        const searchSuggestion = await productModel.find({ productName: { $regex: q, $options: 'i' }, status: 1 })
            .select('productName')
            .limit(5)
            .lean();
        res.status(200).json(searchSuggestion);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
}


//with Pagination
//getSellerProduct
const getSellerProduct = async (req, res) => {
    const selId = req.user.id;
    //for search
    // FIX: qury was undefined when not sent, so (undefined !== "") was true and the regex search ran with "undefined"
    const qury = (req.query.qury || "").trim();
    //for Pagination
    // FIX: page was undefined when not sent, which made (page - 1) * limit = NaN
    const page = Math.max(parseInt(req.query.p, 10) || 1, 1);
    // CHANGED: limit now comes from the query (default 10, min 1, max 100)
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    // SELLER RANKING: newest first, so a product the seller just added shows on top
    // _id last so the order is stable between pages
    const sellerSort = { createdAt: -1, _id: -1 };

    try {
        if (qury !== "") {

            // Create the search filter once so it's identical for both calls
            // FIX: escapeRegex added to protect against regex injection
            const searchFilter = { sellerID: selId, productName: { $regex: escapeRegex(qury), $options: 'i' } };

            const searchedProduct = await productModel.find(searchFilter)
                .select('productName productDescription productStock sellingPrice image soldCount status courierService')
                .sort(sellerSort) // FIX: added sort for consistent pagination
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(); // faster, returns plain objects

            // 2. Get the TOTAL number of items that match this search
            const searchedLen = await productModel.countDocuments(searchFilter);

            res.status(200).json({ products: searchedProduct, lenth: searchedLen });

        } else {
            const sellerProduct = await productModel.find({ sellerID: selId })
                .select('productName productDescription productStock sellingPrice image soldCount status courierService')
                .sort(sellerSort) // FIX: added sort
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            //get low stock product for sellers
            // FIX: filter in the database instead of loading ALL products and filtering in JS
            // productStock is a Number, so parseInt is not needed
            // Lowest stock first so the most urgent items show on top (includes 0 = out of stock)
            const lowStock = await productModel.find({ sellerID: selId, status: 1, productStock: { $lt: 5 } })
                .select('productName productDescription productStock sellingPrice image soldCount status')
                .sort({ productStock: 1 })
                .limit(20) // safety limit
                .lean();

            const len = await productModel.countDocuments({ sellerID: selId });//for total page
            res.status(200).json({ products: sellerProduct, lenth: len, lowStockPrd: lowStock });
        }
    } catch (error) {
        console.log(error);
        // FIX: don't leak internal error details to the client
        res.status(500).json({ message: "Failed to fetch seller products" });
    }
}

const sellSearchSuggestion = async (req, res) => {
    const selId = req.user.id;
    const q = req.query.q;
    if (!q) return res.json([]);
    try {
        const searchSuggestion = await productModel.find({ sellerID: selId, productName: { $regex: q, $options: 'i' } })
            .select('productName')
            .limit(5)
            .lean()
        res.status(200).json(searchSuggestion);

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
}

// Stock level at or below this (but above 0) counts as "low stock"
const LOW_STOCK_LIMIT = 5;

//get seller dashboard stats
const getSellerStats = async (req, res) => {
    try {
        // aggregate() does NOT auto-cast strings to ObjectId like find() does, so we cast manually
        const sellerId = new mongoose.Types.ObjectId(req.user.id);

        // $facet runs two pipelines in ONE database round trip:
        //  - summary: totals for the whole shop
        //  - topProducts: best 5 selling products
        const [result] = await productModel.aggregate([
            { $match: { sellerID: sellerId } },
            {
                $facet: {
                    summary: [
                        {
                            $group: {
                                _id: null,
                                totalProducts: { $sum: 1 },
                                activeProducts: { $sum: { $cond: [{ $eq: ['$status', 1] }, 1, 0] } },
                                inactiveProducts: { $sum: { $cond: [{ $eq: ['$status', 0] }, 1, 0] } },
                                totalSold: { $sum: '$soldCount' },
                                // Estimated revenue = sold count x current selling price
                                revenue: { $sum: { $multiply: ['$soldCount', '$sellingPrice'] } },
                                // Out of stock = 0 (or less) items left
                                outOfStock: { $sum: { $cond: [{ $lte: ['$productStock', 0] }, 1, 0] } },
                                // Low stock = between 1 and LOW_STOCK_LIMIT - 1
                                lowStock: {
                                    $sum: {
                                        $cond: [
                                            { $and: [{ $gt: ['$productStock', 0] }, { $lt: ['$productStock', LOW_STOCK_LIMIT] }] },
                                            1, 0
                                        ]
                                    }
                                },
                                // Value of the stock still on the shelf (active products only)
                                inventoryValue: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ['$status', 1] },
                                            { $multiply: ['$productStock', '$sellingPrice'] },
                                            0
                                        ]
                                    }
                                }
                            }
                        }
                    ],
                    topProducts: [
                        { $match: { soldCount: { $gt: 0 } } },
                        { $sort: { soldCount: -1, _id: -1 } },
                        { $limit: 5 },
                        {
                            $project: {
                                productName: 1,
                                image: 1,
                                soldCount: 1,
                                sellingPrice: 1,
                                revenue: { $multiply: ['$soldCount', '$sellingPrice'] }
                            }
                        }
                    ]
                }
            }
        ]);

        // If the seller has no products, summary is an empty array, so fall back to zeros
        const s = result.summary[0] || {};

        res.status(200).json({
            totalProducts: s.totalProducts || 0,
            activeProducts: s.activeProducts || 0,
            inactiveProducts: s.inactiveProducts || 0,
            totalSold: s.totalSold || 0,
            revenue: s.revenue || 0,
            outOfStock: s.outOfStock || 0,
            lowStock: s.lowStock || 0,
            inventoryValue: s.inventoryValue || 0,
            topProducts: result.topProducts
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to fetch seller stats" });
    }
};

//get product by token id for product detail and checkout edit product form
const getProductByID = async (req, res) => {
    const prdId = req.params.prdId;
    try {
        const product = await productModel.findById(prdId)
            .select('productName productDescription productStock costPrice sellingPrice image category soldCount courierService productWeight')
        if (!product) return res.status(404).json("Product not found !");
        res.status(200).json(product)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

// returns the product only if it belongs to the logged-in seller
const getSellerProductByID = async (req, res) => {
    try {
        const product = await productModel.findOne({
            _id: req.params.prdId,
            sellerID: req.user.id,
            status: 1
        }).select('productName productDescription productStock costPrice sellingPrice image category soldCount courierService productWeight');

        if (!product) return res.status(404).json({ message: "Product not found" });
        res.status(200).json(product);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

//update product details seller
const updateProduct = async (req, res) => {
    const prdId = req.params.prdId;
    const sellerID = req.user.id;

    const { productName, productDescription, productStock, costPrice, sellingPrice, category, courierService, productWeight } = req.body;

    const updateData = {
        productName,
        productDescription,
        productStock,
        costPrice,
        category,
        sellingPrice,
        courierService: courierService,
        productWeight: productWeight ? Number(productWeight) : null,
        sellerID: new mongoose.Types.ObjectId(sellerID)
    };

    // If the user uploaded a new image, send memory buffer to Cloudinary
    if (req.file) {
        const cloudinaryResult = await uploadToCloudinary(req.file.buffer);
        updateData.image = cloudinaryResult.secure_url;
    }

    try {
        const updateProduct = await productModel.findByIdAndUpdate(prdId, updateData, { new: true })

        if (!updateProduct) return res.status(404).json("unable to update product");
        res.status(200).json(updateProduct);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message })
    }
}

//update product stock when customer by
const updateStock = async (req, res) => {
    const prdId = req.params.prdId
    const { productStock } = req.body;
    try {
        const updateData = await productModel.findByIdAndUpdate(prdId, { $set: { productStock } }, { new: true })
        if (!updateData) return res.status(401).json({ message: "can't reduce stock" });
        res.status(200).json("Stock Updated !")
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

const deactivatePrd = async (req, res) => {
    const prdId = req.params.prdId

    try {
        const deactivate = await productModel.findByIdAndUpdate(prdId, { $set: { status: 0 } })
        if (!deactivate) return res.status(401).json({ message: "can't deactivate product" });
        res.status(200).json("product deactivated !")
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

const activatePrd = async (req, res) => {
    const prdId = req.params.prdId

    try {
        const deactivate = await productModel.findByIdAndUpdate(prdId, { $set: { status: 1 } })
        if (!deactivate) return res.status(401).json({ message: "can't activate product" });
        res.status(200).json("product deactivated !")
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

export { postNewProduct, getAllProduct, updateProduct, getProductByID, updateStock, getSellerProduct, deactivatePrd, activatePrd, custSearchSuggestion, sellSearchSuggestion, getSellerStats,getSellerProductByID }