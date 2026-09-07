import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../context/UserContext";

export default function UserProfileForm({ userData, formValue, error }) {
    const { signOut } = useContext(UserContext);
    const role = localStorage.getItem("userRole");
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('general');
    const [formData, setFormData] = useState({
        userName: '',
        firstName: '',
        lastName: '',
        email: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        contact: '',
        address: ''
    });

    useEffect(() => {
        if (userData) {
            setFormData(prev => ({
                ...prev,
                userName: userData.userName || '',
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                email: userData.email || '',
                contact: userData.contact || '',
                address: userData.address || ''
            }));
        }
    }, [userData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (activeTab === "general") {
            formValue({
                userName: formData.userName,
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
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
        formData?.newPassword === formData.confirmPassword

    const isEditedValid =
        formData.userName !== userData?.userName ||
        formData.firstName !== userData?.firstName ||
        formData.lastName !== userData?.lastName ||
        formData.email !== userData?.email ||
        formData.contact !== userData?.contact ||
        (role === "customer" && formData.address !== userData?.address);

    return (
        <div className="container py-5">
            <div className="row">
                {/* Left Sidebar Navigation */}
                <div className="col-md-3 mb-4">
                    <div className="card shadow-sm border">
                        <div className="card-body text-center">
                            <div className="position-relative d-inline-block mb-3">
                                <div
                                    className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm flex-shrink-0"
                                    style={{
                                        width: '80px',
                                        height: '80px',
                                        fontWeight: 'bold',
                                        fontSize: '2rem',
                                        backgroundColor: '#83a2be'
                                    }}
                                >
                                    {userData?.firstName?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            </div>
                            <h5 className="mb-0">{`${userData.firstName} ${userData.lastName}`.trim() || formData.userName}</h5>
                            <p className="text-muted small">Rapid Mart {role}</p>
                        </div>
                        <div className="list-group list-group-flush">
                            <button
                                type="button"
                                className={`list-group-item list-group-item-action border-0 ${activeTab === 'general' ? 'active fw-bold' : ''}`}
                                onClick={() => setActiveTab('general')}
                            >
                                Personal Details
                            </button>
                            <button
                                type="button"
                                className={`list-group-item list-group-item-action border-0 ${activeTab === 'security' ? 'active fw-bold' : ''}`}
                                onClick={() => setActiveTab('security')}
                            >
                                Security & Password
                            </button>
                            <button
                                type="button"
                                className="list-group-item list-group-item-action border-0 text-danger fw-bold"
                                onClick={() => { signOut(); navigate('/'); }}
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Content Area */}
                <div className="col-md-9">
                    <div className="card shadow-sm border">
                        <div className="card-body p-4">
                            <form onSubmit={handleSubmit}>

                                {/* Tab 1: General Profile Details */}
                                {activeTab === 'general' && (
                                    <div>
                                        <h4 className="mb-4">Personal Details</h4>
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">User Name</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="userName"
                                                    value={formData.userName}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Phone Number</label>
                                                <input
                                                    type="tel"
                                                    className="form-control"
                                                    name="contact"
                                                    value={formData.contact}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">First Name</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="firstName"
                                                    value={formData.firstName}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Last Name</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="lastName"
                                                    value={formData.lastName}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label fw-semibold">Email Address</label>
                                                <input
                                                    type="email"
                                                    className={`form-control ${error.errEmail ? 'is-invalid' : ''}`}
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                            {role === "customer" && (
                                                <div className="col-12">
                                                    <label className="form-label fw-semibold">Delivery Address</label>
                                                    <textarea
                                                        className="form-control"
                                                        name="address"
                                                        rows="2"
                                                        value={formData.address}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Tab 2: Security */}
                                {activeTab === 'security' && (
                                    <div>
                                        <h4 className="mb-4">Change Password</h4>
                                        <div className="row g-3">
                                            <div className="col-md-12">
                                                <label className="form-label fw-semibold">Current Password</label>
                                                <input
                                                    type="password"
                                                    className={`form-control ${error.errPass ? 'is-invalid' : ''}`}
                                                    name="currentPassword"
                                                    value={formData.currentPassword}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">New Password</label>
                                                <input
                                                    type="password"
                                                    className="form-control"
                                                    name="newPassword"
                                                    value={formData.newPassword}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Confirm New Password</label>
                                                <input
                                                    type="password"
                                                    className="form-control"
                                                    name="confirmPassword"
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => navigate(-1)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={activeTab === "security" ? !isPasswordValid : !isEditedValid}
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}