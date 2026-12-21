import { useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../../context/UserContext";
import { useContext } from "react";

export default function SellerNavBar() {

    // const apiUrl = 'http://localhost:8000';
    // const [sellerData, setSellerData] = useState({});

    // Read user and role from UserContext (populated via HttpOnly cookie session)
    const { userData, userRole: role } = useContext(UserContext);
    const location = useLocation();
    const activeTab = location.pathname.split('/')[1]

    const navigate = useNavigate();
    // useEffect(() => {
    //     getSellerByID();
    // }, [])

    // const getSellerByID = () => {
    //     fetch(apiUrl + '/seller/' + selId)
    //         .then((res) => res.json())
    //         .then((res) => {
    //             setSellerData(res);
    //         })
    // }

    const goToHome = () => {
        if (localStorage.getItem('search')) {
            localStorage.removeItem('search');
        }
        navigate('/dashboard');
    }
    const trckOrder = () => {
        if (userData != null && role === "seller") {
            navigate('/view-order');
        } else {
            navigate('/seller-login?redirectTo=view-order')
        }
    }
    const manageProduct = () => {
        if (userData != null && role === "seller") {
            navigate('/manage-product/add-prd');
        } else {
            navigate('/seller-login?redirectTo=manage-product/add-prd')
        }
    }
    const sellerProfile = () => {
        navigate('/seller-profile')
    }
    const sellerLogin = () => {
        navigate('/seller-login');
    }
    return (
        <>
            {/* Top Navbar */}
            <nav className="navbar navbar-light bg-white px-2 px-md-3 py-2 border-bottom sticky-top shadow-sm">
                <div className="container-fluid d-flex flex-nowrap align-items-center justify-content-between gap-2">
                    {/* Left Side: Logo & Brand Titles */}
                    <div className="d-flex align-items-center overflow-hidden">
                        <img
                            src="../../logo.ico"
                            width="36px"
                            height="36px"
                            alt="Rapid Mart"
                            className="flex-shrink-0"
                            style={{ cursor: 'pointer' }}
                            onClick={goToHome}
                        />
                        <span
                            className="navbar-brand mb-0 fs-4 d-none d-lg-block text-secondary ms-2 user-select-none"
                            style={{
                                cursor: 'pointer',
                                fontFamily: "'Pacifico', cursive"
                            }}
                            onClick={goToHome}
                        >
                            Rapid Mart Marketplace
                        </span>
                        <span
                            className="mb-0 ps-2 border-start ms-2 text-secondary text-truncate user-select-none"
                            style={{ fontSize: "clamp(1rem, 2.6vw, 1.25rem)" }}
                        >
                            Seller Center
                        </span>
                    </div>

                    {/* Right Side Desktop Actions (Hidden on Mobile) */}
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        {/* Action Buttons (Desktop Only) */}
                        <button
                            className={`btn btn-sm d-none d-md-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 fw-semibold ${activeTab === "view-order"
                                ? "btn-dark shadow-sm"
                                : "btn-outline-dark"
                                }`}
                            onClick={trckOrder}
                            style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                        >
                            <i className="fi fi-rr-shopping-bag"></i>
                            Manage Orders
                        </button>

                        <button
                            className={`btn btn-sm d-none d-md-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 fw-semibold ${location.pathname.split('/')[2] === "add-prd"
                                ? "btn-dark shadow-sm"
                                : "btn-outline-dark"
                                }`}
                            onClick={manageProduct}
                            style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                        >
                            <i className="fi fi-rr-plus"></i>
                            Add Product
                        </button>

                        {userData != null && role === "seller" ? (
                            <button
                                className="btn p-0 border-0 bg-transparent d-flex align-items-center shadow-none ms-md-2"
                                type="button"
                                onClick={sellerProfile}
                                aria-label="Open profile"
                            >
                                <div className="d-none d-lg-flex flex-column justify-content-center text-end me-2 lh-1">
                                    <small className="text-muted mb-1" style={{ fontSize: '0.75rem', lineHeight: '1' }}>
                                        Welcome back,
                                    </small>
                                    <span className="fw-bold text-dark fs-6" style={{ lineHeight: '1' }}>
                                        {userData?.firstName} {userData?.lastName}
                                    </span>
                                </div>

                                <div
                                    className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm flex-shrink-0"
                                    style={{
                                        width: '35px',
                                        height: '35px',
                                        fontWeight: 'bold',
                                        fontSize: '1.1rem',
                                        backgroundColor: '#83a2be'
                                    }}
                                >
                                    {userData?.firstName?.charAt(0).toUpperCase()}
                                </div>
                            </button>
                        ) : (
                            <button
                                className="btn btn-sm d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 fw-semibold btn-outline-dark"
                                onClick={sellerLogin}
                                style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                            >
                                <i className="fi fi-rr-user"></i>
                                Sign in
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile Bottom Navigation Bar */}
            <div className="d-md-none fixed-bottom d-flex justify-content-center pb-3 z-3 pe-none">
                <nav className="d-flex gap-1 p-1 bg-white border rounded-pill shadow pe-auto">

                    {/* Dashboard Button */}
                    <button
                        type="button"
                        className={`btn btn-sm rounded-pill border-0 px-3 py-1 d-flex flex-column align-items-center ${activeTab === "dashboard" ? "btn-dark" : "btn-light bg-white"}`}
                        onClick={goToHome}
                    >
                        <i className="fi fi-rr-home fs-6"></i>
                        <small className="fw-semibold lh-sm">Dashboard</small>
                    </button>

                    {/* My Orders Button */}
                    <button
                        type="button"
                        className={`btn btn-sm rounded-pill border-0 px-3 py-1 d-flex flex-column align-items-center ${activeTab === "view-order" ? "btn-dark" : "btn-light bg-white"}`}
                        onClick={trckOrder}
                    >
                        <i className="fi fi-rr-shopping-bag fs-6"></i>
                        <small className="fw-semibold lh-sm">My Orders</small>
                    </button>

                    {/* Add Product Button */}
                    <button
                        type="button"
                        className={`btn btn-sm rounded-pill border-0 px-3 py-1 d-flex flex-column align-items-center ${location.pathname.split('/')[2] === "add-prd" ? "btn-dark" : "btn-light bg-white"}`}
                        onClick={manageProduct}
                    >
                        <i className="fi fi-rr-plus fs-6"></i>
                        <small className="fw-semibold lh-sm">Add Product</small>
                    </button>

                </nav>
            </div>
        </>
    );
}