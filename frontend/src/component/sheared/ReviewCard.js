import { useContext, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UserContext } from "../../context/UserContext";

export default function ReviewCard({ reviewData, postreview, postReplay, handleDeleteReview, handleDeleteReplay, reviewButtonFlag, loginCustomer, role, productData }) {
    // Check login status from UserContext instead of localStorage token
    const { userData } = useContext(UserContext);
    const isAuthenticated = userData != null;
    const navigate = useNavigate();
    const { prdId } = useParams();

    const [review, setReview] = useState("");//for customer
    const [replay, setReplay] = useState({});//for seller


    return (
        <>
            <div className="container mt-5">
                {role === "seller" && (
                    <div className="mb-4">
                        {/* Back option */}
                        <button
                            onClick={() => navigate(-1)}
                            type="button"
                            className="btn btn-sm btn-link text-decoration-none text-dark p-3 d-inline-flex align-items-center gap-1"
                        >
                            <i className="fi fi-rr-arrow-left"></i>
                            <span className="fw-semibold small">Back to dashboard</span>
                        </button>

                        {/* Product summary card */}
                        <div className="border rounded-4 p-3 bg-white shadow-sm">
                            <div className="d-flex align-items-center gap-3">
                                {productData.image && (
                                    <div
                                        className="rounded-3 border bg-light overflow-hidden flex-shrink-0"
                                        style={{ width: "clamp(72px, 22vw, 100px)", aspectRatio: "1 / 1" }}
                                    >
                                        <img
                                            src={productData.image}
                                            alt={productData.productName || "Product"}
                                            className="w-100 h-100 object-fit-cover"
                                        />
                                    </div>
                                )}

                                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                    <small className="text-secondary text-uppercase fw-semibold" style={{ letterSpacing: "0.05em" }}>
                                        Product
                                    </small>

                                    <h5
                                        className="fw-bold text-dark mb-1"
                                        title={productData.productName}
                                        style={{
                                            display: "-webkit-box",
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: "vertical",
                                            overflow: "hidden",
                                            wordBreak: "break-word",
                                        }}
                                    >
                                        {productData.productName}
                                    </h5>

                                    <span className="badge rounded-pill text-bg-dark px-3 py-2 fw-semibold">
                                        LKR {Number(productData.sellingPrice || 0).toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* customer section /////////////////////////////////// */}
                <h4 className="m-2 mb-3" >Customer Review</h4>
                {role === "customer" && (
                    <form className="mb-3 d-flex align-items-center">
                        <input
                            type="text"
                            className="form-control me-2"
                            placeholder="Write a review..."
                            value={review}
                            onChange={(e) => { setReview(e.target.value) }}
                        />
                        <button
                            type="submit"
                            className="btn btn-success text-nowrap"
                            disabled={reviewButtonFlag}
                            onClick={(e) => { e.preventDefault(); if (!review.trim()) return; postreview(review); setReview("") }}
                        >
                            Post Review
                        </button>
                    </form>

                )}

                {reviewData.length <= 0 && isAuthenticated && (
                    <div className="text-center py-5">
                        <h1 className="display-6 text-muted fw-light">No Reviews Found!</h1>
                        <p className="text-secondary">It looks like there's nothing here yet.</p>
                    </div>

                )}
                {!isAuthenticated && (
                    <div className="text-center py-5">
                        <h1 className="display-6 text-muted fw-light">Sign in to see reviews !</h1>
                        <button className="btn btn-primary" onClick={() => { navigate(`/customer-login?redirectTo=/product/${prdId}`) }}>Sign in</button>
                    </div>

                )}

                {reviewData.map((data) => (
                    <div className="card border-1 shadow-sm mb-2 bg-light" key={data._id}>
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                                <div className="d-flex align-items-center">
                                    {/* User Info */}
                                    <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                                        {data.customerID?.firstName?.charAt(0)}
                                    </div>
                                    <div>
                                        <h6 className="mb-0 fw-bold">{data.customerID?.firstName} {data.customerID?.lastName}</h6>
                                        <small className="text-muted">{data.createdAt.split("T")[0]}</small>
                                    </div>
                                </div>

                                {/* DELETE BUTTON: Only show if this is the customer's own review */}
                                {data.customerID?._id === loginCustomer && (
                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => { handleDeleteReview(data._id); setReview("") }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>

                            <p className="card-text text-secondary mt-3">
                                {data.customerReview}
                            </p>

                            {/* SELLER REPLAY SECTION ////////////////////////////////////////*/}
                            {data.sellerReplay !== "" ? (
                                <div className="mt-3 p-2 bg-white rounded border-start border-success border-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <p className="card-text text-success  mb-0">
                                            Seller Reply: {data.sellerReplay}
                                        </p>

                                        {/* SELLER ACTION: Delete Replay */}
                                        {role === "seller" && (
                                            <button
                                                className="btn btn-danger p-1 btn-sm p-0"
                                                onClick={() => handleDeleteReplay(data._id)}
                                            >
                                                Delete Reply
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                /* SELLER ACTION: Post Replay (Only if no replay exists) */
                                role === "seller" && (
                                    <form className="mt-3 d-flex" onSubmit={(e) => {
                                        e.preventDefault();
                                        const currentReply = replay[data._id];
                                        if (!currentReply.trim()) return;
                                        postReplay({ replay: currentReply, reviewId: data._id });
                                        setReplay("")
                                    }}>
                                        <input
                                            value={replay[data._id] || ""}
                                            type="text"
                                            className="form-control form-control-sm me-2"
                                            placeholder="Write a reply..."
                                            onChange={(e) => { setReplay({ ...replay, [data._id]: e.target.value }) }}
                                        />
                                        <button type="submit" className="btn btn-primary btn-sm">Reply</button>
                                    </form>
                                )
                            )}
                        </div>
                    </div>

                ))}
            </div >
        </>

    )
}