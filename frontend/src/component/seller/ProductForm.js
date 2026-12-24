import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const MAX_IMAGES = 3;

export default function ProductForm({
    formData,
    oparator,
    selectedProduct,
    goBack,
    fetchAiDescription,
    aiDescriptionText,
    isSubmitting = false,
    missingPhone = false
}) {
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [formValue, setFormValue] = useState({
        productName: "",
        productDescription: "",
        productStock: 1,
        sellingPrice: "",
        category: "",
        courierService: "",
        productWeight: "",
        images: []
    });

    const EMPTY_FORM = {
        productName: "",
        productDescription: "",
        productStock: 1,
        sellingPrice: "",
        category: "",
        courierService: "",
        productWeight: "",
        images: []
    };

    const COURIER_OPTIONS = [
        { value: "SL Post Courier", label: "SL Post Courier (COD)" },
        // { value: "Pronto", label: "Pronto (COD)" },
    ];

    useEffect(() => {
        if (selectedProduct && Object.keys(selectedProduct).length > 0) {
            // Support both new images[] array and legacy single image string
            const initialImages = Array.isArray(selectedProduct.images) && selectedProduct.images.length > 0
                ? selectedProduct.images.slice(0, MAX_IMAGES)
                : (selectedProduct.image ? [selectedProduct.image] : []);

            setFormValue({
                productName: selectedProduct.productName || "",
                productDescription: selectedProduct.productDescription || "",
                productStock: selectedProduct.productStock ?? 1,
                sellingPrice: selectedProduct.sellingPrice || "",
                category: selectedProduct.category || "",
                courierService: selectedProduct.courierService || "",
                productWeight: selectedProduct.productWeight || "",
                images: initialImages
            });
        } else {
            setFormValue(EMPTY_FORM);
        }
    }, [selectedProduct]);

    // Build stable preview URLs for File objects and revoke them on cleanup
    const imagePreviews = useMemo(() => {
        return formValue.images.map((img) => ({
            isFile: img instanceof File,
            url: img instanceof File ? URL.createObjectURL(img) : img
        }));
    }, [formValue.images]);

    useEffect(() => {
        return () => {
            imagePreviews.forEach((p) => {
                if (p.isFile) URL.revokeObjectURL(p.url);
            });
        };
    }, [imagePreviews]);

    useEffect(() => {
        if (aiDescriptionText) {
            if (aiDescriptionText !== "error") {
                setFormValue(prev => ({ ...prev, productDescription: aiDescriptionText }));
            }
            setIsAiLoading(false);
        }
    }, [aiDescriptionText]);

    const handleImagesChange = (e) => {
        const picked = Array.from(e.target.files || []);
        if (picked.length === 0) return;
        setFormValue((prev) => {
            const remaining = MAX_IMAGES - prev.images.length;
            if (remaining <= 0) return prev;
            return {
                ...prev,
                images: [...prev.images, ...picked.slice(0, remaining)]
            };
        });
        // Reset file input so selecting the same file again triggers onChange
        e.target.value = "";
    };

    const handleRemoveImage = (index) => {
        setFormValue((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const handleSetCover = (index) => {
        if (index === 0) return;
        setFormValue((prev) => {
            const next = [...prev.images];
            const [picked] = next.splice(index, 1);
            next.unshift(picked);
            return { ...prev, images: next };
        });
    };

    const isFormValid =
        Boolean(formValue.productName?.trim()) &&
        Boolean(formValue.productDescription?.trim()) &&
        formValue.productStock !== "" &&
        Number(formValue.productStock) >= 0 &&
        Number(formValue.sellingPrice) > 0 &&
        formValue.images.length > 0 &&
        Boolean(formValue.category) &&
        (!formValue.courierService || (formValue.courierService !== "" && Number(formValue.productWeight) > 0));

    const eventChange = (e) => {
        const { name, value } = e.target;
        setFormValue(prev => ({ ...prev, [name]: value }));
    };

    const handleFreeDeliveryToggle = (e) => {
        if (e.target.checked) {
            setFormValue(prev => ({ ...prev, courierService: "", productWeight: "" }));
        } else {
            setFormValue(prev => ({ ...prev, courierService: COURIER_OPTIONS[0].value }));
        }
    };

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        if (!isFormValid || isSubmitting) return;

        formData(formValue);
    };

    const isEditMode = oparator === "edit-prd";

    return (
        <div
            className="container-fluid py-3 py-md-4 px-2 px-md-3"
            style={{ backgroundColor: "#f8f9fa", minHeight: "100vh", paddingBottom: "90px" }}
        >
            <div className="container" style={{ maxWidth: "900px" }}>

                {/* Back button & Page title */}
                <div className="d-flex align-items-center justify-content-between mb-3 px-1">
                    <button
                        onClick={goBack}
                        type="button"
                        className="btn btn-sm btn-link text-decoration-none text-dark p-0 d-inline-flex align-items-center gap-1"
                    >
                        <i className="fi fi-rr-arrow-left"></i>
                        <span className="fw-semibold small">Back to dashboard</span>
                    </button>

                    <span className="badge rounded-pill bg-dark text-white px-3 py-2 small fw-normal">
                        {isEditMode ? "Editing Product" : "New Listing"}
                    </span>
                </div>

                <div className="card border-0 rounded-4 shadow-sm overflow-hidden bg-white mb-4">
                    {/* Header */}
                    <div className="p-4 p-md-5 text-white" style={{ backgroundColor: "#171717" }}>
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center bg-white text-dark flex-shrink-0"
                                style={{ width: "48px", height: "48px" }}
                            >
                                <i className={`fi ${isEditMode ? "fi-rr-edit" : "fi-rr-box-open"} fs-4`}></i>
                            </div>
                            <div>
                                <h4 className="fw-bold mb-1">
                                    {isEditMode ? "Update Product Listing" : "Add New Product"}
                                </h4>
                                <p className="small text-white-50 mb-0">
                                    {isEditMode
                                        ? "Make changes to your item and keep your inventory up to date."
                                        : "Publish your product to thousands of shoppers on Rapid Mart."}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="card-body p-3 p-md-4 p-lg-5">
                        {missingPhone && (
                            <div className="alert alert-warning border-warning d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 rounded-3 mb-4" role="alert">
                                <div className="d-flex align-items-start gap-2 small">
                                    <i className="fi fi-rr-phone-call fs-5 mt-1 flex-shrink-0"></i>
                                    <div>
                                        <strong className="d-block">Phone number required before posting</strong>
                                        <span>Customers need your contact number for order support. Please add it in your profile first.</span>
                                    </div>
                                </div>
                                <Link
                                    to="/seller-profile"
                                    className="btn btn-dark btn-sm rounded-pill px-3 fw-semibold flex-shrink-0"
                                >
                                    Add Phone Number
                                </Link>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            {/* Section 1: Product Images (Up to 3) */}
                            <div className="mb-4 pb-4 border-bottom">
                                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <i className="fi fi-rr-picture text-dark fs-5"></i>
                                        <div>
                                            <h6 className="fw-bold text-dark mb-0">
                                                Product Images <span className="text-danger">*</span>
                                            </h6>
                                            <small className="text-secondary">
                                                Upload 1 to {MAX_IMAGES} clear square photos. The first image is used as the cover.
                                            </small>
                                        </div>
                                    </div>
                                    <span className="badge bg-light text-dark border rounded-pill px-3 py-1">
                                        {formValue.images.length} / {MAX_IMAGES}
                                    </span>
                                </div>

                                <div className="p-3 p-md-4 rounded-4 bg-light border">
                                    <div className="row g-3">
                                        {imagePreviews.map((preview, idx) => (
                                            <div key={`${preview.url}-${idx}`} className="col-6 col-sm-4">
                                                <div className="bg-white border rounded-3 overflow-hidden shadow-sm h-100 d-flex flex-column">
                                                    <div className="position-relative" style={{ aspectRatio: "1 / 1" }}>
                                                        <img
                                                            src={preview.url}
                                                            alt={`Product preview ${idx + 1}`}
                                                            className="w-100 h-100 object-fit-cover"
                                                        />
                                                        {idx === 0 && (
                                                            <span className="badge bg-dark text-white position-absolute top-0 start-0 m-2 rounded-pill px-2 py-1">
                                                                Cover
                                                            </span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-danger rounded-circle position-absolute top-0 end-0 m-2 p-0 d-flex align-items-center justify-content-center shadow-sm"
                                                            style={{ width: "26px", height: "26px" }}
                                                            onClick={() => handleRemoveImage(idx)}
                                                            title="Remove image"
                                                            aria-label={`Remove image ${idx + 1}`}
                                                        >
                                                            <i className="fi fi-rr-cross-small d-flex"></i>
                                                        </button>
                                                    </div>

                                                    {idx !== 0 && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-light border-0 border-top rounded-0 py-1 fw-semibold text-dark"
                                                            style={{ fontSize: "0.75rem" }}
                                                            onClick={() => handleSetCover(idx)}
                                                        >
                                                            Set as Cover
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}

                                        {formValue.images.length < MAX_IMAGES && (
                                            <div className="col-6 col-sm-4">
                                                <label
                                                    className="w-100 h-100 border border-2 rounded-3 bg-white d-flex flex-column align-items-center justify-content-center text-center p-3"
                                                    style={{
                                                        aspectRatio: "1 / 1",
                                                        borderStyle: "dashed",
                                                        cursor: "pointer"
                                                    }}
                                                >
                                                    <i className="fi fi-rr-cloud-upload fs-2 text-secondary mb-1"></i>
                                                    <span className="fw-semibold small text-dark">
                                                        Add Photo
                                                    </span>
                                                    <small className="text-muted" style={{ fontSize: "0.72rem" }}>
                                                        {MAX_IMAGES - formValue.images.length} remaining
                                                    </small>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        multiple
                                                        className="d-none"
                                                        onChange={handleImagesChange}
                                                    />
                                                </label>
                                            </div>
                                        )}
                                    </div>

                                    <small className="text-secondary d-block mt-3 mb-0">
                                        Tip: Recommended 800×800 px square JPG, PNG, or WebP images on a neutral background.
                                    </small>
                                </div>
                            </div>

                            {/* Section 2: Basic Information */}
                            <div className="mb-4 pb-4 border-bottom">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <i className="fi fi-rr-info text-dark fs-5"></i>
                                    <div>
                                        <h6 className="fw-bold text-dark mb-0">Product Details</h6>
                                        <small className="text-secondary">Name, category, and descriptive details</small>
                                    </div>
                                </div>

                                <div className="row g-3">
                                    {/* Product Name */}
                                    <div className="col-12 col-md-7">
                                        <label className="form-label small fw-semibold text-dark">
                                            Product Name <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="productName"
                                            className="form-control py-2"
                                            placeholder="e.g. Wireless Noise-Cancelling Headphones"
                                            value={formValue.productName}
                                            onChange={eventChange}
                                            required
                                        />
                                    </div>

                                    {/* Category */}
                                    <div className="col-12 col-md-5">
                                        <label className="form-label small fw-semibold text-dark">
                                            Category <span className="text-danger">*</span>
                                        </label>
                                        <select
                                            name="category"
                                            className="form-select py-2"
                                            value={formValue.category}
                                            onChange={eventChange}
                                            required
                                        >
                                            <option value="" disabled>-- Select Category --</option>
                                            <option value="electronics">Electronics</option>
                                            <option value="fashion-apparel">Fashion &amp; Apparel</option>
                                            <option value="home-living">Home &amp; Living</option>
                                            <option value="beauty-personal-care">Beauty &amp; Personal Care</option>
                                            <option value="sports-fitness">Sports &amp; Fitness</option>
                                            <option value="books-stationery">Books &amp; Stationery</option>
                                            <option value="groceries">Groceries</option>
                                        </select>
                                    </div>

                                    {/* Product Description & AI Generator */}
                                    <div className="col-12">
                                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-1">
                                            <label className="form-label small fw-semibold text-dark mb-0">
                                                Description <span className="text-danger">*</span>
                                            </label>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-dark rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1 shadow-sm"
                                                disabled={!formValue.productName.trim() || isAiLoading}
                                                onClick={() => {
                                                    setIsAiLoading(true);
                                                    fetchAiDescription(formValue.productName);
                                                }}
                                                title="Generate high-converting description using AI"
                                            >
                                                {isAiLoading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                        <span style={{ fontSize: "0.8rem" }}>Generating...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fi fi-rr-magic-wand" style={{ fontSize: "0.85rem" }}></i>
                                                        <span style={{ fontSize: "0.8rem" }}>Generate with AI</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        <textarea
                                            name="productDescription"
                                            className="form-control py-2"
                                            rows="4"
                                            placeholder="Highlight key features, material, technical specs, dimensions, or usage..."
                                            value={formValue.productDescription}
                                            onChange={eventChange}
                                            required
                                        ></textarea>
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Pricing and Inventory */}
                            <div className="mb-4 pb-4 border-bottom">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <i className="fi fi-rr-shopping-bag text-dark fs-5"></i>
                                    <div>
                                        <h6 className="fw-bold text-dark mb-0">Pricing &amp; Inventory</h6>
                                        <small className="text-secondary">Set retail selling price and inventory count</small>
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <div className="col-12 col-sm-6">
                                        <label className="form-label small fw-semibold text-dark">
                                            Selling Price (LKR) <span className="text-danger">*</span>
                                        </label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light fw-bold text-dark">LKR</span>
                                            <input
                                                type="number"
                                                name="sellingPrice"
                                                className="form-control py-2"
                                                min="1"
                                                step="any"
                                                placeholder="e.g. 2500"
                                                value={formValue.sellingPrice}
                                                onChange={eventChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="col-12 col-sm-6">
                                        <label className="form-label small fw-semibold text-dark">
                                            Available Stock <span className="text-danger">*</span>
                                        </label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light">
                                                <i className="fi fi-rr-box text-secondary"></i>
                                            </span>
                                            <input
                                                type="number"
                                                name="productStock"
                                                className="form-control py-2"
                                                min="0"
                                                placeholder="e.g. 25"
                                                value={formValue.productStock}
                                                onChange={eventChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 4: Shipping & Delivery */}
                            <div className="mb-4">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <i className="fi fi-rr-truck-side text-dark fs-5"></i>
                                    <div>
                                        <h6 className="fw-bold text-dark mb-0">Delivery Method</h6>
                                        <small className="text-secondary">Select free delivery or courier shipping option</small>
                                    </div>
                                </div>

                                <div className="p-3 p-md-4 rounded-4 bg-light border">
                                    <div className="form-check form-switch mb-3 ps-5">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            role="switch"
                                            id="freeDeliverySwitch"
                                            checked={formValue.courierService === ""}
                                            onChange={handleFreeDeliveryToggle}
                                        />
                                        <label className="form-check-label fw-semibold text-dark" htmlFor="freeDeliverySwitch">
                                            Offer Free Delivery to Customers
                                        </label>
                                        <small className="d-block text-secondary">
                                            Customer pays 0 for delivery. Recommended for higher conversion.
                                        </small>
                                    </div>

                                    {formValue.courierService !== "" && (
                                        <div className="row g-3 pt-3 border-top">
                                            <div className="col-12 col-md-6">
                                                <label className="form-label small fw-semibold text-dark">
                                                    Courier Service <span className="text-danger">*</span>
                                                </label>
                                                <select
                                                    name="courierService"
                                                    className="form-select py-2 bg-white"
                                                    value={formValue.courierService}
                                                    onChange={eventChange}
                                                >
                                                    {COURIER_OPTIONS.map(opt => (
                                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="col-12 col-md-6">
                                                <label className="form-label small fw-semibold text-dark">
                                                    Product Weight (grams) <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <input
                                                        type="number"
                                                        name="productWeight"
                                                        className="form-control py-2 bg-white"
                                                        min="1"
                                                        placeholder="e.g. 500"
                                                        value={formValue.productWeight}
                                                        onChange={eventChange}
                                                    />
                                                    <span className="input-group-text bg-white">g</span>
                                                </div>
                                                <small className="text-secondary d-block mt-1">
                                                    Package weight used to calculate courier COD rates.
                                                </small>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Submit & Actions */}
                            <div className="d-flex flex-column flex-sm-row align-items-stretch gap-2 pt-3 border-top">
                                <button
                                    type="submit"
                                    className="btn btn-dark btn-lg rounded-3 py-3 fw-bold flex-grow-1 shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
                                    disabled={!isFormValid || isSubmitting || missingPhone}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                            <span>{isEditMode ? "Updating Product..." : "Publishing Product..."}</span>
                                        </>
                                    ) : (
                                        <>
                                            <i className={`fi ${isEditMode ? "fi-rr-disk" : "fi-rr-plus"}`}></i>
                                            <span>{isEditMode ? "Update Product Details" : "Publish Product Listing"}</span>
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-outline-dark btn-lg rounded-3 px-4 py-3 fw-semibold"
                                    onClick={goBack}
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </button>
                            </div>

                            {!isFormValid && (
                                <p className="text-secondary text-center small mt-2 mb-0" style={{ fontSize: "0.8rem" }}>
                                    Fill all required fields (photo, name, category, description, price &amp; stock) to publish.
                                </p>
                            )}

                        </form>
                    </div>
                </div>

            </div>
        </div>
    );
}
