import { useLocation, useNavigate } from "react-router-dom"
import { UserContext } from "../../context/UserContext";
import { useContext } from "react";


export default function CustomerNavbar() {

    // const apiUrl = 'http://localhost:8000';

    const { userData, signOut } = useContext(UserContext);
    const location = useLocation();
    const activeTab = location.pathname.split('/')[1];

    const navigate = useNavigate();
    const role = localStorage.getItem("userRole");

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
    const becomeSeller = () => {
        navigate('/seller-login')
    }
    const signOutUser = () => {
        signOut();
        navigate('/');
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
                        <button className={`px-3 d-none d-md-block ${activeTab === "treck-order" ? "btn btn-primary" : "btn btn-outline-primary"}`} onClick={trckOrder}>
                            Track my Orders
                        </button>

                        {userData != null && role === "customer" ? (
                            <div className="dropdown d-flex align-items-center">
                                {/* Desktop Welcome Text & Avatar Button Trigger */}
                                <button
                                    className="btn p-0 border-0 bg-transparent d-flex align-items-center shadow-none"
                                    type="button"
                                    id="customerProfileDropdown"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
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

                                {/* Dropdown Menu */}
                                <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2" aria-labelledby="customerProfileDropdown">
                                    <li className="px-3 py-2 d-lg-none border-bottom bg-light">
                                        <small className="text-muted d-block">Welcome back,</small>
                                        <span className="fw-bold text-dark">
                                            {userData?.firstName} {userData?.lastName}
                                        </span>
                                    </li>
                                    <li>
                                        <button className="dropdown-item py-2" onClick={customerProfile}>
                                            Profile Settings
                                        </button>
                                    </li>
                                    <li>
                                        <button className="dropdown-item py-2" onClick={becomeSeller}>
                                            Become a Seller
                                        </button>
                                    </li>
                                    <li><hr className="dropdown-divider my-1" /></li>
                                    <li>
                                        <button className="dropdown-item py-2 text-danger fw-semibold" onClick={signOutUser}>
                                            Sign out
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <button className='btn btn-outline-danger' onClick={cutomerLogin}>
                                Sign in
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile Bottom Navigation Bar (Visible only on small screens) */}
            {/* Mobile Bottom Navigation Bar (Visible only on small screens) */}
            <div className="d-md-none fixed-bottom bg-white border-top shadow-lg py-2 px-3 z-3">
                <div className="d-flex justify-content-around align-items-center">

                    {/* Discover Button */}
                    <button
                        className={`btn btn-link text-decoration-none p-0 d-flex flex-column align-items-center ${activeTab === "shop" ? "text-danger" : "text-dark"}`}
                        onClick={goToHome}
                    >
                        <i className="fi fi-rr-shop fs-5 mb-0"></i>
                        <small className="fw-semibold">Discover</small>
                    </button>

                    {/* Track Orders Button */}
                    <button
                        className={`btn btn-link text-decoration-none p-0 d-flex flex-column align-items-center ${activeTab === "treck-order" ? "text-danger" : "text-dark"}`}
                        onClick={trckOrder}
                    >
                        <i className="fi fi-rr-truck-side fs-5 mb-0"></i>
                        <small className="fw-semibold">Track Orders</small>
                    </button>

                </div>
            </div>  
        </>
    );
}