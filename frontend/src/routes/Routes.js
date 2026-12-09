import { BrowserRouter, Route, Routes } from "react-router"

import BrowsProduct from "../page/customer/BrowsProduct";
import ProductDetails from "../page/customer/ProductDetails";
import PlaceOrder from "../page/customer/PlaceOrder";
import MyOrders from "../page/customer/MyOrders";
import ViewOrders from "../page/seller/ViewOrder";
import ViewProduct from "../page/seller/ViewProducts";
import ManageOrder from "../page/seller/ManageOrder";
import ManageProduct from "../page/seller/ManageProduct";
import HomePage from "../page/sheared/HomePage";
import CustomerLogin from "../page/customer/CustomerLogin";
import SellerLogin from "../page/seller/SellerLogin";
import ManageReview from "../page/seller/ManageReview";
import CustomerRegister from "../page/customer/CustomerRegister";
import SellerRegister from "../page/seller/SellerRegister";
import SellerProfile from "../page/seller/SellerProfile";
import CustomerProfile from "../page/customer/CustomerProfile";
import ProtectedRoute from "../component/sheared/ProtectedRoute";

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/customer-login" element={<CustomerLogin />} />
                <Route path="/customer-register" element={<CustomerRegister />} />
                <Route path="/seller-login" element={<SellerLogin />} />
                <Route path="/seller-register" element={<SellerRegister />} />
                <Route path="/shop" element={<BrowsProduct />} />
                <Route path="/product/:prdId" element={<ProductDetails />} />

                {/* Protected Customer Routes (require active customer cookie session) */}
                <Route path="/place-order/:prdId" element={
                    <ProtectedRoute allowedRole="customer"><PlaceOrder /></ProtectedRoute>
                } />
                <Route path="/treck-order" element={
                    <ProtectedRoute allowedRole="customer"><MyOrders /></ProtectedRoute>
                } />
                <Route path="/customer-profile" element={
                    <ProtectedRoute allowedRole="customer"><CustomerProfile /></ProtectedRoute>
                } />

                {/* Protected Seller Routes (require active seller cookie session) */}
                <Route path="/dashboard" element={
                    <ProtectedRoute allowedRole="seller"><ViewProduct /></ProtectedRoute>
                } />
                <Route path="/view-order" element={
                    <ProtectedRoute allowedRole="seller"><ViewOrders /></ProtectedRoute>
                } />
                <Route path="/manage-product/:oparator" element={
                    <ProtectedRoute allowedRole="seller"><ManageProduct /></ProtectedRoute>
                } />
                <Route path="/manage-order/:ordId" element={
                    <ProtectedRoute allowedRole="seller"><ManageOrder /></ProtectedRoute>
                } />
                <Route path="/manage-review/:prdId" element={
                    <ProtectedRoute allowedRole="seller"><ManageReview /></ProtectedRoute>
                } />
                <Route path="/seller-profile" element={
                    <ProtectedRoute allowedRole="seller"><SellerProfile /></ProtectedRoute>
                } />
            </Routes>
        </BrowserRouter>
    );
}
