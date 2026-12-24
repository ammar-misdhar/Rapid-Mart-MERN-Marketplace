import { useState } from "react";

export default function AuthRegisterForm({ onSubmit, role, login, isRegistering = false }) {
    const [formValue, setFormValue] = useState({
        userName: "",
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        contact: "",
        address: ""
    });
    const [showPassword, setShowPassword] = useState(false);

    const eventChange = (e) => {
        const { name, value } = e.target;
        if (name === "contact") {
            setFormValue(prev => ({ ...prev, [name]: value.replace(/\D/g, "").slice(0, 10) }));
        } else {
            setFormValue(prev => ({ ...prev, [name]: value }));
        }
    };

    const isCustomer = role === "customer";

    const isFormValid =
        Boolean(formValue.userName.trim()) &&
        Boolean(formValue.firstName.trim()) &&
        Boolean(formValue.lastName.trim()) &&
        Boolean(formValue.email.trim()) &&
        Boolean(formValue.password.trim()) &&
        formValue.contact.trim().length >= 9 &&
        (!isCustomer || Boolean(formValue.address.trim()));

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isFormValid || isRegistering) return;
        onSubmit(formValue);
    };

    return (
        <div
            className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-4 py-md-5 px-3"
            style={{
                background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
                fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            }}
        >
            <div className="container" style={{ maxWidth: "800px" }}>
                <div
                    className="card border-0 rounded-4 shadow-lg overflow-hidden bg-white"
                    style={{
                        boxShadow: "0 20px 45px rgba(0,0,0,0.06), 0 5px 15px rgba(0,0,0,0.03)"
                    }}
                >
                    {/* Header */}
                    <div className="p-4 p-md-5 text-white" style={{ backgroundColor: "#171717" }}>
                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                            <div className="d-flex align-items-center gap-2">
                                <img
                                    src="/logo.ico"
                                    alt="Rapid Mart"
                                    width="36"
                                    height="36"
                                />
                                <div>
                                    <span
                                        className="fs-4 text-white user-select-none d-block"
                                        style={{ fontFamily: "'Pacifico', cursive", lineHeight: "1" }}
                                    >
                                        Rapid Mart
                                    </span>
                                    <small className="text-white-50">Marketplace</small>
                                </div>
                            </div>

                            <span className="badge rounded-pill bg-white text-dark px-3 py-2 small fw-semibold text-uppercase">
                                {isCustomer ? "Customer Sign Up" : "Seller Registration"}
                            </span>
                        </div>

                        <div className="mt-4">
                            <h3 className="fw-bold mb-1">Create Your Account</h3>
                            <p className="text-white-50 small mb-0">
                                {isCustomer
                                    ? "Join thousands of shoppers and discover great products with Cash on Delivery."
                                    : "Start selling your products across Sri Lanka with rapid order settlements."}
                            </p>
                        </div>
                    </div>

                    {/* Form Content */}
                    <div className="card-body p-4 p-md-5">
                        <form onSubmit={handleSubmit}>

                            <div className="row g-3">
                                {/* Section 1: Credentials */}
                                <div className="col-12">
                                    <div className="d-flex align-items-center gap-2 mb-2 pb-2 border-bottom">
                                        <i className="fi fi-rr-user text-dark"></i>
                                        <h6 className="fw-bold mb-0 text-dark">Account Details</h6>
                                    </div>
                                </div>

                                {/* Username */}
                                <div className="col-12 col-md-6">
                                    <label className="form-label small fw-semibold text-dark">
                                        Username <span className="text-danger">*</span>
                                    </label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-end-0 text-secondary">
                                            @
                                        </span>
                                        <input
                                            type="text"
                                            name="userName"
                                            className="form-control bg-light border-start-0 py-2"
                                            placeholder="john_doe"
                                            value={formValue.userName}
                                            onChange={eventChange}
                                            required
                                            autoComplete="username"
                                        />
                                    </div>
                                </div>

                                {/* Email Address */}
                                <div className="col-12 col-md-6">
                                    <label className="form-label small fw-semibold text-dark">
                                        Email Address <span className="text-danger">*</span>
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
                                            value={formValue.email}
                                            onChange={eventChange}
                                            required
                                            autoComplete="email"
                                        />
                                    </div>
                                </div>

                                {/* First Name */}
                                <div className="col-12 col-sm-6">
                                    <label className="form-label small fw-semibold text-dark">
                                        First Name <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        className="form-control bg-light py-2"
                                        placeholder="John"
                                        value={formValue.firstName}
                                        onChange={eventChange}
                                        required
                                        autoComplete="given-name"
                                    />
                                </div>

                                {/* Last Name */}
                                <div className="col-12 col-sm-6">
                                    <label className="form-label small fw-semibold text-dark">
                                        Last Name <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        className="form-control bg-light py-2"
                                        placeholder="Doe"
                                        value={formValue.lastName}
                                        onChange={eventChange}
                                        required
                                        autoComplete="family-name"
                                    />
                                </div>

                                {/* Password */}
                                <div className="col-12">
                                    <label className="form-label small fw-semibold text-dark">
                                        Password <span className="text-danger">*</span>
                                    </label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-end-0 text-secondary">
                                            <i className="fi fi-rr-lock"></i>
                                        </span>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            className="form-control bg-light border-start-0 border-end-0 py-2"
                                            placeholder="Minimum 6 characters"
                                            value={formValue.password}
                                            onChange={eventChange}
                                            required
                                            autoComplete="new-password"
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

                                {/* Section 2: Contact & Location */}
                                <div className="col-12 pt-3">
                                    <div className="d-flex align-items-center gap-2 mb-2 pb-2 border-bottom">
                                        <i className="fi fi-rr-marker text-dark"></i>
                                        <h6 className="fw-bold mb-0 text-dark">Contact Information</h6>
                                    </div>
                                </div>

                                {/* Contact Number */}
                                <div className="col-12">
                                    <label className="form-label small fw-semibold text-dark">
                                        {isCustomer?"Phone Number":"Phone Number (visible to customer)"} <span className="text-danger">*</span>
                                    </label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-end-0 text-secondary">
                                            <i className="fi fi-rr-phone-call"></i>
                                        </span>
                                        <input
                                            type="tel"
                                            name="contact"
                                            className="form-control bg-light border-start-0 py-2"
                                            inputMode="numeric"
                                            maxLength={10}
                                            placeholder="07X XXX XXXX"
                                            value={formValue.contact}
                                            onChange={eventChange}
                                            required
                                            autoComplete="tel"
                                        />
                                    </div>
                                </div>

                                {/* Address (for customer) */}
                                {isCustomer && (
                                    <div className="col-12">
                                        <label className="form-label small fw-semibold text-dark">
                                            Delivery Address <span className="text-danger">*</span>
                                        </label>
                                        <textarea
                                            name="address"
                                            className="form-control bg-light py-2"
                                            rows="2"
                                            placeholder="Street address, apartment/house number, city"
                                            value={formValue.address}
                                            onChange={eventChange}
                                            required
                                            autoComplete="street-address"
                                        ></textarea>
                                    </div>
                                )}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="btn btn-dark btn-lg w-100 rounded-3 py-3 fw-bold mt-4 shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
                                disabled={!isFormValid || isRegistering}
                            >
                                {isRegistering ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Create {isCustomer ? "Customer" : "Seller"} Account</span>
                                        <i className="fi fi-rr-arrow-right"></i>
                                    </>
                                )}
                            </button>

                            {/* Footer Link */}
                            <div className="text-center mt-4 pt-2 border-top">
                                <p className="small text-secondary mb-0">
                                    Already have an account?
                                    <button
                                        type="button"
                                        className="btn btn-link p-0 ms-1 text-dark fw-bold text-decoration-none small"
                                        onClick={() => login(role)}
                                    >
                                        Sign In &rarr;
                                    </button>
                                </p>
                            </div>

                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
