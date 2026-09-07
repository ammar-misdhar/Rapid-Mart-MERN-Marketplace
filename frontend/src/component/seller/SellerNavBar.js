import { useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../../context/UserContext";
import { useContext } from "react";

export default function SellerNavBar() {

    // const apiUrl = 'http://localhost:8000';
    // const [sellerData, setSellerData] = useState({});

    const { userData, signOut } = useContext(UserContext);
    const location = useLocation();
    const activeTab = location.pathname.split('/')[1]

    const navigate = useNavigate();
    const role = localStorage.getItem("userRole");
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
    const shopNow = () => {
        navigate('/customer-login');
    }
    const signOutSeller = () => {
        signOut();
        navigate('/');
    }

    return (
        <>
            {/* Top Navbar */}
            <nav className="navbar navbar-light bg-white px-3 py-2 border-bottom sticky-top shadow-sm">
                <div className="container-fluid d-flex align-items-center justify-content-between">
                    {/* Left Side: Logo & Brand Titles */}
                    <div className="d-flex align-items-center">
                        <img
                            src="../../logo.ico"
                            width="36px"
                            height="36px"
                            alt="Rapid Mart"
                            style={{ cursor: 'pointer' }}
                            onClick={goToHome}
                        />
                        <span
                            className="navbar-brand mb-0 fs-4 d-none d-md-block text-secondary ms-2 user-select-none"
                            style={{
                                cursor: 'pointer',
                                fontFamily: "'Pacifico', cursive"
                            }}
                            onClick={goToHome}
                        >
                            Rapid Mart Marketplace
                        </span>
                        <span className="mb-0 fs-5 ps-2 border-start ms-2 text-secondary d-none d-md-block user-select-none">
                            Seller Center
                        </span>
                    </div>

                    {/* Right Side Desktop Actions (Hidden on Mobile) */}
                    <div className="d-flex align-items-center gap-2">
                        {/* Action Buttons (Desktop Only) */}
                        <button className={`d-none d-md-block ${activeTab === "view-order" ? "btn btn-primary" : "btn btn-outline-primary"}`} onClick={trckOrder}>
                            Manage Orders
                        </button>
                        <button className={`d-none d-md-block ${location.pathname.split('/')[2] === "add-prd" ? "btn btn-primary" : "btn btn-outline-primary"}`} onClick={manageProduct}>
                            + Add Product
                        </button>

                        {userData != null && role === "seller" ? (
                            <div className="dropdown d-flex align-items-center ms-2">
                                {/* Desktop Welcome Text & Avatar Trigger */}
                                <button
                                    className="btn p-0 border-0 bg-transparent d-flex align-items-center shadow-none"
                                    type="button"
                                    id="profileDropdown"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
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

                                {/* Dropdown Menu */}
                                <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2" aria-labelledby="profileDropdown">
                                    <li className="px-3 py-2 d-lg-none border-bottom bg-light">
                                        <small className="text-muted d-block">Welcome back,</small>
                                        <span className="fw-bold text-dark">
                                            {userData?.firstName} {userData?.lastName}
                                        </span>
                                    </li>
                                    <li>
                                        <button className="dropdown-item py-2" onClick={sellerProfile}>
                                            Profile Settings
                                        </button>
                                    </li>
                                    <li>
                                        <button className="dropdown-item py-2" onClick={shopNow}>
                                            Shop Now
                                        </button>
                                    </li>
                                    <li><hr className="dropdown-divider my-1" /></li>
                                    <li>
                                        <button className="dropdown-item py-2 text-danger fw-semibold" onClick={signOutSeller}>
                                            Sign out
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <button className='btn btn-outline-danger ms-2' onClick={sellerLogin}>
                                Sign in
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile Bottom Navigation Bar */}
            <div className="d-md-none fixed-bottom bg-white border-top shadow-lg py-2 px-3 z-3">
                <div className="d-flex justify-content-around align-items-center">
                    <button className={`btn btn-link text-decoration-none p-0 d-flex flex-column align-items-center ${activeTab === "dashboard" ? "text-danger" : "text-dark"}`} onClick={goToHome}>
                        <i className="fi fi-rr-dashboard fs-5 mb-0"></i>
                        <small className=" fw-semibold">Dashboard</small>
                    </button>

                    <button className={`btn btn-link text-decoration-none p-0 d-flex flex-column align-items-center ${activeTab === "view-order" ? "text-danger" : "text-dark"}`} onClick={trckOrder}>
                        <i className="fi fi-rr-truck-side fs-5 mb-0"></i>
                        <small className="fw-semibold">My Orders</small>
                    </button>

                    <button className={`btn btn-link text-decoration-none p-0 d-flex flex-column align-items-center ${location.pathname.split('/')[2] === "add-prd" ? "text-danger" : "text-dark"}`} onClick={manageProduct}>
                        <i className="fi fi-rr-boxes fs-5 mb-0"></i>
                        <small className="fw-semibold">Add Product</small>
                    </button>
                </div>
            </div>
        </>
    );
}