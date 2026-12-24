import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../context/UserContext";
import ActiveSessions from "./ActiveSessions";

/**
- Mobile-responsive Profile & Account Hub for both Customers and Sellers.
- Displays Personal Details, Security & Password, Active Sessions, Quick Navigation Options, and Sign Out.
 */
export default function UserProfileForm({ userData, formValue, error, isSubmitting = false }) {
    const { signOut, userRole: role } = useContext(UserContext);
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("general");
    const [formData, setFormData] = useState({
        userName: "",
        firstName: "",
        lastName: "",
        email: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
        contact: "",
        address: ""
    });

    useEffect(() => {
        if (userData) {
            setFormData((prev) => ({
                ...prev,
                userName: userData.userName || "",
                firstName: userData.firstName || "",
                lastName: userData.lastName || "",
                email: userData.email || "",
                contact: userData.contact || "",
                address: userData.address || ""
            }));
        }
    }, [userData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "contact") {
            setFormData((prev) => ({ ...prev, [name]: value.replace(/\D/g, "").slice(0, 10) }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const isGeneralValid =
        formData.firstName.trim().length > 0 &&
        formData.lastName.trim().length > 0 &&
        formData.userName.trim().length > 0 &&
        formData.email.trim().length > 0;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (activeTab === "general") {
            if (!isGeneralValid) return;
            formValue({
                userName: formData.userName.trim(),
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim(),
                contact: formData.contact,
                address: formData.address
            });
        } else {
            formValue({
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword
            });
        }
    };

    // Password Validation logic
    const isPasswordValid =
        formData?.currentPassword?.length > 0 &&
        formData?.newPassword?.length > 0 &&
        formData?.newPassword === formData.confirmPassword;

    const isEditedValid =
        formData.userName !== userData?.userName ||
        formData.firstName !== userData?.firstName ||
        formData.lastName !== userData?.lastName ||
        formData.email !== userData?.email ||
        formData.contact !== userData?.contact ||
        (role === "customer" && formData.address !== userData?.address);

    // Quick account navigation links moved directly into Profile page
    const quickLinks = role === "seller"
        ? [
            { label: "Seller Dashboard", icon: "fi-rr-dashboard", path: "/dashboard" },
            { label: "Manage Orders", icon: "fi-rr-shopping-bag", path: "/view-order" },
            { label: "Add New Product", icon: "fi-rr-plus", path: "/manage-product/add-prd" },
            { label: "Shop as Customer", icon: "fi-rr-shop", path: "/customer-login" }
        ]
        : [
            { label: "Track My Orders", icon: "fi-rr-box-alt", path: "/treck-order" },
            { label: "Browse Products", icon: "fi-rr-shop", path: "/shop" },
            { label: "Become a Seller", icon: "fi-rr-store-alt", path: "/seller-login" }
        ];

    // Google-only accounts don't have a local password, so hide the password tab
    const isGoogleOnlyUser = userData?.authProvider === "google";

    const tabs = [
        { id: "general", label: "Personal Details", icon: "fi-rr-user" },
        ...(!isGoogleOnlyUser ? [{ id: "security", label: "Security", icon: "fi-rr-lock" }] : []),
        { id: "sessions", label: "Active Sessions", icon: "fi-rr-shield-check" }
    ];

    useEffect(() => {
        if (isGoogleOnlyUser && activeTab === "security") {
            setActiveTab("general");
        }
    }, [isGoogleOnlyUser, activeTab]);

    const handleSignOut = async () => {
        await signOut();
        navigate("/");
    };

    return (
        <div className="bg-body-tertiary min-vh-100 py-3 py-md-5">
            <div className="container" style={{ maxWidth: "1050px" }}>

                {/* Profile header (clean, no cover) */}
                <div className="card border-0 shadow-sm rounded-4 mb-4">
                    <div className="card-body p-3 p-md-4">
                        <div className="d-flex flex-column flex-sm-row align-items-center gap-3 text-center text-sm-start">
                            <div
                                className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                                style={{
                                    width: "80px",
                                    height: "80px",
                                    fontSize: "2rem",
                                    backgroundColor: "#83a2be",
                                }}
                            >
                                {userData?.firstName?.charAt(0).toUpperCase() || "U"}
                            </div>

                            <div className="flex-grow-1 w-100" style={{ minWidth: 0 }}>
                                <h4 className="fw-bold mb-1 text-truncate">
                                    {`${userData?.firstName || ""} ${userData?.lastName || ""}`.trim() || formData.userName}
                                </h4>
                                <div className="text-secondary small text-truncate mb-2">
                                    {userData?.email || formData.email}
                                </div>
                                <span className="badge bg-body-secondary text-dark border rounded-pill text-capitalize px-3 py-2 fw-semibold">
                                    Rapid Mart {role}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile scrollable tabs (below md) */}
                <div
                    className="d-flex d-md-none gap-2 flex-nowrap pb-2 mb-3"
                    style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}
                >
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            className={`btn btn-sm rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2 flex-shrink-0 text-nowrap ${activeTab === tab.id ? "btn-dark fw-semibold shadow-sm" : "btn-light border text-secondary"
                                }`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <i className={`fi ${tab.icon} d-flex`}></i>
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>

                <div className="row g-3 g-md-4">
                    {/* Sidebar */}
                    <aside className="col-12 col-md-4 col-lg-3 order-2 order-md-1">
                        <div className="sticky-md-top" style={{ top: "76px", zIndex: 1 }}>

                            {/* Account settings nav (desktop only) */}
                            <div className="card border-0 shadow-sm rounded-4 d-none d-md-block mb-3">
                                <div className="card-body p-2">
                                    <div
                                        className="text-uppercase text-secondary fw-semibold px-3 pt-2 pb-1"
                                        style={{ fontSize: "11px", letterSpacing: "0.06em" }}
                                    >
                                        Account Settings
                                    </div>
                                    <div className="nav nav-pills flex-column gap-1">
                                        {tabs.map((tab) => (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                className={`nav-link text-start d-flex align-items-center gap-2 rounded-3 px-3 py-2 ${activeTab === tab.id ? "active bg-dark fw-semibold" : "text-dark"
                                                    }`}
                                                onClick={() => setActiveTab(tab.id)}
                                            >
                                                <i className={`fi ${tab.icon} d-flex`}></i>
                                                <span>{tab.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Quick options: compact tile grid */}
                            <div className="card border-0 shadow-sm rounded-4">
                                <div className="card-body p-3">
                                    <div
                                        className="text-uppercase text-secondary fw-semibold mb-2 px-1"
                                        style={{ fontSize: "11px", letterSpacing: "0.06em" }}
                                    >
                                        Quick Options
                                    </div>

                                    <div className="row g-2">
                                        {quickLinks.map((item) => (
                                            <div className="col-6" key={item.path}>
                                                <button
                                                    type="button"
                                                    className="btn bg-body-tertiary border-0 rounded-4 w-100 h-100 py-3 px-2 d-flex flex-column align-items-center justify-content-center gap-2"
                                                    onClick={() => navigate(item.path)}
                                                >
                                                    <span
                                                        className="rounded-circle bg-white shadow-sm d-flex align-items-center justify-content-center text-dark"
                                                        style={{ width: "38px", height: "38px" }}
                                                    >
                                                        <i className={`fi ${item.icon} d-flex`}></i>
                                                    </span>
                                                    <span className="small fw-semibold text-dark lh-sm text-center">
                                                        {item.label}
                                                    </span>
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        className="btn btn-outline-danger rounded-pill w-100 mt-3 d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
                                        onClick={handleSignOut}
                                    >
                                        <i className="fi fi-rr-sign-out-alt d-flex"></i>
                                        <span>Sign out</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main content */}
                    <main className="col-12 col-md-8 col-lg-9 order-1 order-md-2">
                        <div className="card border-0 shadow-sm rounded-4">
                            <form onSubmit={handleSubmit}>
                                <div className="card-body p-3 p-md-4">

                                    {/* General */}
                                    {activeTab === "general" && (
                                        <div>
                                            <h5 className="fw-bold mb-1">Personal Details</h5>
                                            <p className="text-secondary small mb-4">
                                                Keep your account contact and delivery info up to date.
                                            </p>

                                            {isGoogleOnlyUser && (
                                                <div className="alert alert-light border small d-flex align-items-center gap-2 mb-4" role="alert">
                                                    <i className="fi fi-rr-shield-check d-flex text-success flex-shrink-0"></i>
                                                    <span>Signed in with Google. Your password and sign-in security are managed by your Google account.</span>
                                                </div>
                                            )}

                                            <div className="row g-3">
                                                <div className="col-12 col-md-6">
                                                    <label htmlFor="firstName" className="form-label small fw-semibold">
                                                        First Name <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        id="firstName"
                                                        type="text"
                                                        className="form-control"
                                                        name="firstName"
                                                        autoComplete="given-name"
                                                        value={formData.firstName}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <label htmlFor="lastName" className="form-label small fw-semibold">
                                                        Last Name <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        id="lastName"
                                                        type="text"
                                                        className="form-control"
                                                        name="lastName"
                                                        autoComplete="family-name"
                                                        value={formData.lastName}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </div>

                                                <div className="col-12 col-md-6">
                                                    <label htmlFor="userName" className="form-label small fw-semibold">
                                                        User Name <span className="text-danger">*</span>
                                                    </label>
                                                    <div className="input-group">
                                                        <span className="input-group-text bg-body-tertiary text-secondary">@</span>
                                                        <input
                                                            id="userName"
                                                            type="text"
                                                            className="form-control"
                                                            name="userName"
                                                            autoComplete="username"
                                                            value={formData.userName}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <label htmlFor="contact" className="form-label small fw-semibold">{role === "seller" ? "Phone Number (visible to customer)" : "Phone Number"}</label>
                                                    <div className="input-group">
                                                        <span className="input-group-text bg-body-tertiary text-secondary">
                                                            <i className="fi fi-rr-phone-call d-flex"></i>
                                                        </span>
                                                        <input
                                                            id="contact"
                                                            type="tel"
                                                            className="form-control"
                                                            inputMode="numeric"
                                                            maxLength={10}
                                                            name="contact"
                                                            autoComplete="tel"
                                                            value={formData.contact}
                                                            onChange={handleChange}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="col-12">
                                                    <label htmlFor="email" className="form-label small fw-semibold">
                                                        Email Address <span className="text-danger">*</span>
                                                    </label>
                                                    <div className="input-group has-validation">
                                                        <span className="input-group-text bg-body-tertiary text-secondary">
                                                            <i className="fi fi-rr-envelope d-flex"></i>
                                                        </span>
                                                        <input
                                                            id="email"
                                                            type="email"
                                                            className={`form-control ${error?.errEmail ? "is-invalid" : ""}`}
                                                            name="email"
                                                            autoComplete="email"
                                                            value={formData.email}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                        {error?.errEmail && (
                                                            <div className="invalid-feedback">
                                                                {typeof error.errEmail === "string" ? error.errEmail : "Please check this email address."}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {role === "customer" && (
                                                    <div className="col-12">
                                                        <label htmlFor="address" className="form-label small fw-semibold">Delivery Address</label>
                                                        <textarea
                                                            id="address"
                                                            className="form-control"
                                                            name="address"
                                                            rows="3"
                                                            autoComplete="street-address"
                                                            value={formData.address}
                                                            onChange={handleChange}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Security (hidden for Google-only accounts) */}
                                    {activeTab === "security" && !isGoogleOnlyUser && (
                                        <div>
                                            <h5 className="fw-bold mb-1">Change Password</h5>
                                            <div className="alert alert-light border small d-flex align-items-start gap-2 mb-4" role="alert">
                                                <i className="fi fi-rr-info d-flex mt-1 flex-shrink-0"></i>
                                                <span>Changing your password automatically signs out all other logged-in devices.</span>
                                            </div>

                                            <div className="row g-3">
                                                <div className="col-12">
                                                    <label htmlFor="currentPassword" className="form-label small fw-semibold">Current Password</label>
                                                    <div className="input-group has-validation">
                                                        <span className="input-group-text bg-body-tertiary text-secondary">
                                                            <i className="fi fi-rr-lock d-flex"></i>
                                                        </span>
                                                        <input
                                                            id="currentPassword"
                                                            type="password"
                                                            className={`form-control ${error?.errPass ? "is-invalid" : ""}`}
                                                            name="currentPassword"
                                                            autoComplete="current-password"
                                                            value={formData.currentPassword}
                                                            onChange={handleChange}
                                                        />
                                                        {error?.errPass && (
                                                            <div className="invalid-feedback">
                                                                {typeof error.errPass === "string" ? error.errPass : "Incorrect password."}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="col-12 col-md-6">
                                                    <label htmlFor="newPassword" className="form-label small fw-semibold">New Password</label>
                                                    <input
                                                        id="newPassword"
                                                        type="password"
                                                        className="form-control"
                                                        name="newPassword"
                                                        autoComplete="new-password"
                                                        value={formData.newPassword}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className="col-12 col-md-6">
                                                    <label htmlFor="confirmPassword" className="form-label small fw-semibold">Confirm New Password</label>
                                                    <input
                                                        id="confirmPassword"
                                                        type="password"
                                                        className="form-control"
                                                        name="confirmPassword"
                                                        autoComplete="new-password"
                                                        value={formData.confirmPassword}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Sessions */}
                                    {activeTab === "sessions" && <ActiveSessions />}
                                </div>

                                {/* Actions (hidden on sessions tab) */}
                                {activeTab !== "sessions" && (
                                    <div className="card-footer bg-white border-top-0 rounded-bottom-4 px-3 px-md-4 pb-3 pb-md-4 pt-0">
                                        <div className="border-top pt-3 d-flex flex-column-reverse flex-sm-row justify-content-end gap-2">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary rounded-pill px-4"
                                                onClick={() => navigate(-1)}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-dark rounded-pill px-4 d-inline-flex align-items-center justify-content-center gap-2"
                                                disabled={
                                                    isSubmitting ||
                                                    (activeTab === "security"
                                                        ? !isPasswordValid
                                                        : !(isEditedValid && isGeneralValid))
                                                }
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                        <span>Saving...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fi fi-rr-disk d-flex"></i>
                                                        <span>Save Changes</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}