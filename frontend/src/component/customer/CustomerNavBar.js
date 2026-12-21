import { useLocation, useNavigate } from "react-router-dom"
import { UserContext } from "../../context/UserContext";
import { useContext } from "react";


export default function CustomerNavbar() {

    // const apiUrl = 'http://localhost:8000';

    // Read user and role from UserContext (populated via HttpOnly cookie session)
    const { userData, userRole: role } = useContext(UserContext);
    const location = useLocation();
    const activeTab = location.pathname.split('/')[1];

    const navigate = useNavigate();

    // const [customerData, setCustomerData] = useState({});
    // const [loading, setloading] = useState(true);

    // useEffect(() => {
    //     //get customer data to set nav bar
    //     const getCustomerByID = () => {
    //         fetch(apiUrl + '/customer/' + cusId)
    //             .then((res) => res.json())
    //             .then((res) => {
    //                 setCustomerData(res)
    //                 setloading(false)
    //             })
    //     }
    //     getCustomerByID()
    // }, [])


    const goToHome = () => {
        if (localStorage.getItem('search')) {
            localStorage.removeItem('search');
        }
        navigate('/shop')
    }

    const trckOrder = () => {
        if (userData != null && role === "customer") {
            navigate('/treck-order');
        } else {
            navigate('/customer-login?redirectTo=treck-order')
        }
    }

    const customerProfile = () => {
        navigate('/customer-profile')
    }
    const cutomerLogin = () => {
        navigate('/customer-login')
    }

    return (
        <>
            <nav className="navbar navbar-light bg-white px-3 py-2 border-bottom sticky-top shadow-sm">
                <div className="container-fluid d-flex align-items-center justify-content-between">
                    {/* Left Side: Logo & Brand Title */}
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
                    </div>

                    {/* Right Side Desktop Actions (Hidden on Mobile) */}
                    <div className="d-flex align-items-center gap-3">
                        {/* Track My Orders Button (Desktop Only) */}
                        <button
                            className={`btn btn-sm d-none d-md-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 fw-semibold ${activeTab === "treck-order"
                                ? "btn-dark shadow-sm"
                                : "btn-outline-dark"
                                }`}
                            onClick={trckOrder}
                            style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                        >
                            <i className="fi fi-rr-box-alt"></i>
                            Track Orders
                        </button>


                        {userData != null && role === "customer" ? (
                            <button
                                className="btn p-0 border-0 bg-transparent d-flex align-items-center shadow-none"
                                type="button"
                                onClick={customerProfile}
                                aria-label="Open profile"
                            >
                                {/* Welcome Text (Desktop Only) */}
                                <div className="d-none d-lg-flex flex-column justify-content-center text-end me-2 lh-1">
                                    <small className="text-muted mb-1" style={{ fontSize: '0.75rem', lineHeight: '1' }}>
                                        Welcome back,
                                    </small>
                                    <span className="fw-bold text-dark fs-6" style={{ lineHeight: '1' }}>
                                        {userData?.firstName} {userData?.lastName}
                                    </span>
                                </div>

                                {/* Profile Circle */}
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
                                onClick={cutomerLogin}
                                style={{ fontSize: "13px", whiteSpace: "nowrap" }}
                            >
                                <i className="fi fi-rr-user"></i>
                                Sign in
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile Bottom Navigation Bar (Visible only on small screens) */}
            <div className="d-md-none fixed-bottom d-flex justify-content-center pb-3 z-3 pe-none">
                <nav className="d-flex gap-1 p-1 bg-white border rounded-pill shadow pe-auto">

                    {/* Discover Button */}
                    <button
                        type="button"
                        className={`btn btn-sm rounded-pill border-0 px-4 py-1 d-flex flex-column align-items-center ${activeTab === "shop" ? "btn-dark" : "btn-light bg-white"}`}
                        onClick={goToHome}
                    >
                        <i className="fi fi-rr-home fs-6"></i>
                        <small className="fw-semibold lh-sm">Discover</small>
                    </button>

                    {/* Track Orders Button */}
                    <button
                        type="button"
                        className={`btn btn-sm rounded-pill border-0 px-4 py-1 d-flex flex-column align-items-center ${activeTab === "treck-order" ? "btn-dark" : "btn-light bg-white"}`}
                        onClick={trckOrder}
                    >
                        <i className="fi fi-rr-box-alt fs-6"></i>
                        <small className="fw-semibold lh-sm">Track Orders</small>
                    </button>

                </nav>
            </div>

            {/* 1. Slim E-Commerce Announcement Strip */}
            <div className="bg-dark text-white py-1 px-3 small">
                <div className="container d-flex flex-wrap justify-content-center justify-content-md-between align-items-center gap-2 text-center" style={{ fontSize: "12px" }}>
                    <span>
                        <i className="fi fi-rr-truck-side me-1"></i>
                        Cash on Delivery &amp; Islandwide Shipping Available
                    </span>
                    <span className="d-none d-md-inline text-white-50">
                        Verified Sellers • Easy Order Tracking
                    </span>
                </div>
            </div>
        </>
    );
}