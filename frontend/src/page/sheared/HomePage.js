import { useNavigate } from "react-router-dom"
import { useContext } from "react";
import { UserContext } from "../../context/UserContext";
import { useEffect } from "react";

export default function HomePage() {

    const navigate = useNavigate();

    // Read active role from UserContext (hydrated via HttpOnly cookie session)
    const { userData, userRole: role } = useContext(UserContext);

    useEffect(() => {
        if (userData != null && role === "customer") {
            navigate('/shop')
        } else if (userData != null && role === "seller") {
            navigate('/dashboard')
        }
    }, [navigate, role, userData])

    const cutomerLogin = () => {
        navigate('/customer-login')
    }
    const sellerLogin = () => {
        navigate('/seller-login')
    }
    const goToShop = () => {
        navigate('/shop')
    }
    return (
        <div className="bg-light min-vh-100 d-flex flex-column font-family-inter">
            {/* Fully Responsive Navigation Bar */}
            <nav className="navbar navbar-expand-md navbar-light bg-white border-bottom px-3 px-md-4 py-3">
                <div className="container-fluid p-0">

                    {/* Brand/Logo */}
                    <img
                        src="../../logo.ico"
                        width="35px"
                        height="35px"
                        alt="Rapid Mart"
                    />

                    {/* Brand Title */}
                    <p
                        className="navbar-brand mb-0 fs-4 d-none d-md-block text-secondary ms-2 user-select-none"
                        style={{
                            cursor: 'pointer',
                            fontFamily: "'Pacifico', cursive"
                        }}
                    >
                        Rapid Mart Marketplace
                    </p>

                    {/* Mobile Hamburger Toggle Button */}
                    <button
                        className="navbar-toggler border-0 p-1"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarContent"
                        aria-controls="navbarContent"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    {/* Collapsible Content */}
                    <div className="collapse navbar-collapse justify-content-end mt-3 mt-md-0" id="navbarContent">
                        <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-2">
                            <button
                                className="btn btn-primary fw-bold px-3 py-2"
                                onClick={cutomerLogin}
                            >
                                Sign In
                            </button>
                            <button
                                className="btn btn-outline-primary fw-bold px-3 py-2"
                                onClick={sellerLogin}
                            >
                                Become a Seller
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-fill">
                {/* Hero Section */}
                <section className="container my-4 my-lg-5 px-3 px-sm-4">
                    <div className="row align-items-center gy-4 gy-lg-5">
                        {/* Text Content */}
                        <div className="col-lg-7 text-center text-lg-start">
                            <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary mb-3 px-3 py-2">
                                NEW ARRIVAL 2026
                            </span>
                            <h1 className="display-5 display-md-4 display-lg-3 fw-black mb-3 mb-md-4">
                                Your One-Stop Shop for <span className="text-primary">Everything</span>
                            </h1>
                            <p className="lead text-muted mb-4 mb-md-5 fs-6 fs-md-5">
                                Discover the best eco-friendly products across electronics, fashion, and home decor.
                                Sustainable living made easy for a greener future.
                            </p>
                            <div className="d-flex flex-column flex-sm-row justify-content-center justify-content-lg-start gap-3">
                                <button
                                    className="btn btn-primary btn-lg px-4 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow"
                                    onClick={goToShop}
                                >
                                    Shop Now
                                </button>
                                <button className="btn btn-outline-secondary btn-lg px-4 py-3 fw-bold"
                                    onClick={sellerLogin}
                                >
                                    Start Selling
                                </button>
                            </div>
                        </div>

                        {/* Hero Image Block */}
                        <div className="col-lg-5">
                            <div className="position-relative mt-2 mt-lg-0">
                                <img
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAw1XaRYytmekxBOCiXQ_WPF_pLWo5QYrm9mfXPIDyQGHnpu3zRBDBlIzjQjUsQ1tCKBSU4x9UyrbPrEq7A83mKb_EDgiViui5lZqpp0q3EJ2K7AhnqHrCUkF-1oG07G9P8pOov2B_GP4uhS_aaeP4TqUvPk3Uh4zporoA3xNr0v-Pf5cT2AEXoxeu1b2at1ZgbMK2FpO5kNyb-gJBHw48Jd6yLPR2hyyAQNc6UpnK81jUvfL8zzfztdEJ317_AlJY98wl-gSTTIB6y"
                                    alt="Sustainable Lifestyle"
                                    className="img-fluid rounded-4 shadow-lg w-100"
                                />
                                <div className="position-absolute bottom-0 end-0 m-2 m-sm-4 p-2 p-sm-3 bg-white rounded-3 shadow d-flex align-items-center gap-2 gap-sm-3">
                                    <div className="bg-success bg-opacity-10 p-2 rounded-circle text-success d-flex">
                                        <span className="material-symbols-outlined fs-6 fs-sm-5">eco</span>
                                    </div>
                                    <div>
                                        <small className="d-block text-muted fw-bold text-uppercase" style={{ fontSize: '9px' }}>Carbon Neutral</small>
                                        <span className="fw-bold small fs-sm-6">100% Verified</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}