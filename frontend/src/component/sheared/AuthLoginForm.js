import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

export default function AuthLoginForm({ role, loginData, signUp, isSigningIn = false }) {
    const apiUrl = process.env.REACT_APP_API_URL;
    const [searchParams] = useSearchParams();
    const redirectTo = searchParams.get("redirectTo") || "";
    const oauthError = searchParams.get("oauthError") || "";

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);

    // Redirect browser to backend Google OAuth 2.0 flow
    const handleGoogleLogin = () => {
        const redirectQuery = redirectTo ? `&redirectTo=${encodeURIComponent(redirectTo)}` : "";
        window.location.href = `${apiUrl}/api/auth/google?role=${role}${redirectQuery}`;
    };

    const eventChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const eventSubmit = (e) => {
        e.preventDefault();
        if (isSigningIn) return;
        loginData(formData);
    };

    const isCustomer = role === "customer";

    return (
        <div
            className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-4 py-md-5 px-3"
            style={{
                background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
                fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            }}
        >
            <div className="container" style={{ maxWidth: role === "seller" ? "1050px" : "500px" }}>
                <div className="row g-4 align-items-center justify-content-center">

                    {/* Left Column: Seller Value Proposition (Desktop Only for Seller) */}
                    {role === "seller" && (
                        <div className="col-lg-6 d-none d-lg-flex flex-column pe-lg-4">
                            <div className="mb-4">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <img
                                        src="/logo.ico"
                                        alt="Rapid Mart"
                                        width="40"
                                        height="40"
                                    />
                                    <span
                                        className="fs-4 text-dark user-select-none"
                                        style={{ fontFamily: "'Pacifico', cursive" }}
                                    >
                                        Rapid Mart Marketplace
                                    </span>
                                </div>

                                <span className="badge bg-dark rounded-pill px-3 py-2 text-uppercase mb-3 fw-normal" style={{ fontSize: "0.75rem" }}>
                                    Seller Central
                                </span>

                                <h1 className="fw-bold text-dark display-6 mb-3">
                                    Scale your retail business with ease.
                                </h1>
                                <p className="text-secondary lead fs-6">
                                    Manage catalog items, process customer Cash on Delivery orders, and monitor your daily revenue all in one place.
                                </p>
                            </div>

                            <div className="row g-3">
                                <div className="col-6">
                                    <div className="p-3 bg-white rounded-4 border shadow-sm h-100">
                                        <div className="d-flex align-items-center gap-2 mb-2 text-dark">
                                            <i className="fi fi-rr-box-open fs-5"></i>
                                            <h6 className="fw-bold mb-0">Product Catalog</h6>
                                        </div>
                                        <p className="text-secondary small mb-0">List products with AI-assisted copywriting.</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="p-3 bg-white rounded-4 border shadow-sm h-100">
                                        <div className="d-flex align-items-center gap-2 mb-2 text-dark">
                                            <i className="fi fi-rr-money-bill-wave fs-5 text-success"></i>
                                            <h6 className="fw-bold mb-0">COD Orders</h6>
                                        </div>
                                        <p className="text-secondary small mb-0">Built-in SL Post COD delivery calculator.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Main Login Card */}
                    <div className={role === "seller" ? "col-12 col-lg-6" : "col-12"}>
                        <div
                            className="card border-0 rounded-4 shadow-lg overflow-hidden bg-white"
                            style={{
                                boxShadow: "0 15px 35px rgba(0,0,0,0.06), 0 5px 15px rgba(0,0,0,0.04)"
                            }}
                        >
                            {/* Card Top Brand Accent */}
                            <div className="p-4 p-md-5 pb-3 pb-md-4 text-center">
                                {/* Brand Logo & Name (Shown for customer or on small screens) */}
                                {(isCustomer || role === "seller") && (
                                    <div className="d-flex align-items-center justify-content-center gap-2 mb-3">
                                        <img
                                            src="/logo.ico"
                                            alt="Rapid Mart"
                                            width="36"
                                            height="36"
                                        />
                                        <span
                                            className="fs-4 text-dark user-select-none"
                                            style={{ fontFamily: "'Pacifico', cursive" }}
                                        >
                                            Rapid Mart
                                        </span>
                                    </div>
                                )}

                                <span className={`badge rounded-pill px-3 py-2 small fw-semibold mb-2 ${
                                    isCustomer ? "bg-light text-dark border" : "bg-dark text-white"
                                }`}>
                                    <i className={`fi ${isCustomer ? "fi-rr-shopping-bag" : "fi-rr-briefcase"} me-1`}></i>
                                    {isCustomer ? "Customer Login" : "Seller Portal"}
                                </span>

                                <h3 className="fw-bold text-dark mb-1">Welcome Back</h3>
                                <p className="text-secondary small mb-0">
                                    {isCustomer
                                        ? "Sign in to track orders, browse products, and write reviews."
                                        : "Enter your credentials to manage your store and orders."}
                                </p>
                            </div>

                            {/* Form Body */}
                            <div className="card-body p-4 p-md-5 pt-0">
                                {oauthError && (
                                    <div className="alert alert-danger py-2 small text-center mb-3" role="alert">
                                        {oauthError === "not_configured"
                                            ? "Google sign-in is not configured yet on the server."
                                            : "Google sign-in could not be completed. Please try again."}
                                    </div>
                                )}
                                <form onSubmit={eventSubmit}>

                                    {/* Email Field */}
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-dark">
                                            Email Address
                                        </label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0 text-secondary">
                                                <i className="fi fi-rr-envelope"></i>
                                            </span>
                                            <input
                                                type="email"
                                                name="email"
                                                className="form-control bg-light border-start-0 py-2"
                                                placeholder="name@example.com"
                                                value={formData.email}
                                                onChange={eventChange}
                                                required
                                                autoComplete="email"
                                                style={{ fontSize: "0.95rem" }}
                                            />
                                        </div>
                                    </div>

                                    {/* Password Field */}
                                    <div className="mb-4">
                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                            <label className="form-label small fw-semibold text-dark mb-0">
                                                Password
                                            </label>
                                        </div>

                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0 text-secondary">
                                                <i className="fi fi-rr-lock"></i>
                                            </span>
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                className="form-control bg-light border-start-0 border-end-0 py-2"
                                                placeholder="••••••••"
                                                value={formData.password}
                                                onChange={eventChange}
                                                required
                                                autoComplete="current-password"
                                                style={{ fontSize: "0.95rem" }}
                                            />
                                            <button
                                                type="button"
                                                className="input-group-text bg-light border-start-0 text-secondary"
                                                onClick={() => setShowPassword(!showPassword)}
                                                tabIndex="-1"
                                                aria-label="Toggle password visibility"
                                            >
                                                <i className={`fi ${showPassword ? "fi-rr-eye-crossed" : "fi-rr-eye"}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        className="btn btn-dark btn-lg w-100 rounded-3 py-3 fw-bold shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
                                        disabled={isSigningIn}
                                    >
                                        {isSigningIn ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                <span>Signing In...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Sign In</span>
                                                <i className="fi fi-rr-arrow-right"></i>
                                            </>
                                        )}
                                    </button>

                                    {/* Divider */}
                                    <div className="d-flex align-items-center my-3">
                                        <hr className="flex-grow-1 text-muted" />
                                        <span className="px-2 small text-muted">or</span>
                                        <hr className="flex-grow-1 text-muted" />
                                    </div>

                                    {/* Google OAuth 2.0 Button */}
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary w-100 rounded-3 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 bg-white text-dark"
                                        onClick={handleGoogleLogin}
                                        disabled={isSigningIn}
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                                            <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z" />
                                        </svg>
                                        <span>Continue with Google</span>
                                    </button>

                                    {/* Register Link */}
                                    <div className="text-center mt-4 pt-2 border-top">
                                        <p className="text-secondary small mb-2">
                                            Don't have an account yet?
                                        </p>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-dark rounded-pill px-4 fw-semibold"
                                            onClick={() => signUp(role)}
                                        >
                                            Register as a {role}
                                        </button>
                                    </div>

                                    {/* Switch between customer / seller */}
                                    <div className="text-center mt-3">
                                        {isCustomer ? (
                                            <Link
                                                to="/seller-login"
                                                className="text-decoration-none small text-secondary d-inline-flex align-items-center gap-1"
                                            >
                                                <span>Are you a seller?</span>
                                                <strong className="text-dark">Seller Portal &rarr;</strong>
                                            </Link>
                                        ) : (
                                            <Link
                                                to="/customer-login"
                                                className="text-decoration-none small text-secondary d-inline-flex align-items-center gap-1"
                                            >
                                                <span>Looking to buy?</span>
                                                <strong className="text-dark">Customer Login &rarr;</strong>
                                            </Link>
                                        )}
                                    </div>

                                </form>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
