import express from 'express'
import { activatePrd, custSearchSuggestion, deactivatePrd, getAllProduct, getProductByID, getSellerProduct, getSellerProductByID, getSellerStats, postNewProduct, sellSearchSuggestion, updateProduct, updateStock } from '../controllers/productController.js';
import protect from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const productRouter = express.Router();

//post new product seller (up to 3 images)
productRouter.post('/product', protect("seller"), upload.array('images', 3), postNewProduct);
//get all product customer
productRouter.get('/products/customer', getAllProduct);
// seller dashboard stats
productRouter.get('/seller/stats', protect('seller'), getSellerStats);
//get customer search suggustion 
productRouter.get('/products/customer/searchsuggestion', custSearchSuggestion);
//get seller search suggustion 
productRouter.get('/products/seller/searchsuggestion', protect("seller"), sellSearchSuggestion);
//get seller product
productRouter.get('/products/seller', protect("seller"), getSellerProduct);

productRouter.get('/seller/product/:prdId', protect("seller"), getSellerProductByID);
//get product by id for product detail and checkout edit product form
productRouter.get('/product/:prdId', getProductByID);
//update product details seller (up to 3 images total)
productRouter.put('/product/:prdId', protect("seller"), upload.array('images', 3), updateProduct);
//update product stock when customer by
productRouter.patch('/product/stock/:prdId', updateStock);
//deactivate product
productRouter.patch('/product/deactivate/:prdId', protect("seller"), deactivatePrd);
//activate product
productRouter.patch('/product/activate/:prdId', protect("seller"), activatePrd);

export default productRouter