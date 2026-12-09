// Static promo banners & categories live outside the component for optimal performance
const heroBanners = [
    {
        id: 1,
        badge: "Special Offer",
        title: "Mega Electronics Sale",
        subtitle: "Up to 50% OFF on flagship smartphones & accessories",
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&q=80",
        ctaText: "Shop Electronics",
        categoryValue: "category-electronics"
    },
    {
        id: 2,
        badge: "New Season",
        title: "Fresh Style & Home Picks",
        subtitle: "Upgrade your everyday setup with curated collections",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1200&q=80",
        ctaText: "Explore Fashion",
        categoryValue: "category-fashion-apparel"
    }
];

export const STORE_CATEGORIES = [
    { name: "All Products", value: "all-Product", icon: "fi-rr-apps" },
    { name: "Electronics", value: "electronics", icon: "fi-rr-laptop" },
    { name: "Fashion & Apparel", value: "fashion-apparel", icon: "fi-rr-tshirt" },
    { name: "Home & Living", value: "home-living", icon: "fi-rr-home" },
    { name: "Beauty & Care", value: "beauty-personal-care", icon: "fi-rr-sparkles" },
    { name: "Sports & Fitness", value: "sports-fitness", icon: "fi-rr-gym" },
    { name: "Books & Stationery", value: "books-stationery", icon: "fi-rr-book" },
    { name: "Groceries", value: "groceries", icon: "fi-rr-shopping-basket" }
];

/**
 * Standard E-Commerce Storefront Header:
 * 1. Trust/promo announcement strip
 * 2. Scrollable category navigation pills
 * 3. Hero banner slider + quick highlight cards (hidden when searching/filtering)
 */
export default function StoreHeader({ searchQuery = "", onSelectCategory }) {
    const hasActiveSearch = !!searchQuery;

    // Match URL ?qury=category-... to active category pill
    const activeCatIndex = Math.max(
        0,
        STORE_CATEGORIES.findIndex((c) => `category-${c.value}` === searchQuery)
    );

    return (
        <header className="mb-3">         

            {/* 2. Scrollable Category Navigation Bar */}
            <div className="bg-white border-bottom shadow-xs">
                <div className="container py-2">
                    <div className="d-flex align-items-center gap-2 overflow-x-auto flex-nowrap text-nowrap py-1">
                        {STORE_CATEGORIES.map((cat, idx) => {
                            const isActive = idx === activeCatIndex && (!searchQuery || searchQuery.startsWith("category-"));
                            return (
                                <button
                                    key={cat.value}
                                    type="button"
                                    onClick={() =>
                                        onSelectCategory(cat.value === "all-Product" ? "" : `category-${cat.value}`)
                                    }
                                    className={`btn btn-sm rounded-pill px-3 py-1 d-inline-flex align-items-center gap-2 flex-shrink-0 ${isActive
                                        ? "btn-dark fw-semibold shadow-sm"
                                        : "btn-light border text-secondary"
                                        }`}
                                >
                                    <i className={`fi ${cat.icon} small`}></i>
                                    <span>{cat.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* 3. Standard E-Commerce Hero Showcase (shown on main shop landing view) */}
            {!hasActiveSearch && (
                <div className="container my-3">
                    <div id="heroCarousel" className="carousel slide shadow-sm rounded-4 overflow-hidden" data-bs-ride="carousel">
                        <div className="carousel-indicators">
                            {heroBanners.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    data-bs-target="#heroCarousel"
                                    data-bs-slide-to={index}
                                    className={index === 0 ? "active" : ""}
                                    aria-current={index === 0 ? "true" : "false"}
                                    aria-label={`Slide ${index + 1}`}
                                ></button>
                            ))}
                        </div>

                        <div className="carousel-inner">
                            {heroBanners.map((banner, index) => (
                                <div key={banner.id} className={`carousel-item ${index === 0 ? "active" : ""}`}>
                                    <div className="position-relative bg-dark text-white" style={{ height: "300px" }}>
                                        <img
                                            src={banner.image}
                                            className="d-block w-100 h-100 object-fit-cover opacity-50"
                                            alt={banner.title}
                                        />
                                        <div className="carousel-caption d-flex flex-column align-items-start justify-content-center h-100 text-start top-0 bottom-0 start-0 px-4 px-md-5">
                                            <span className="badge bg-danger mb-2 px-3 py-2 text-uppercase">Special Offer</span>
                                            <h2 className="fw-bold display-6 mb-1">{banner.title}</h2>
                                            <p className="lead fs-6 text-light mb-3">{banner.subtitle}</p>
                                            <a href={banner.link} className="btn btn-primary rounded-pill px-4 py-2">
                                                Shop Collection
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
