import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { apiFetch } from "../../utils/api";

const MAX_HISTORY_ITEMS = 6;

/**
 * Isolated SearchBar component placed inside CustomerNavBar and SellerNavBar.
 * Keeping search state here prevents ProductCard from re-rendering on every keystroke.
 * Supports:
 * - Debounced live search suggestions from backend
 * - Persistent search history stored in localStorage per role
 * - Works from any page (navigates to /shop or /dashboard with ?qury=...)
 */
export default function SearchBar({ role = "customer", placeholder = "Search products..." }) {
    const apiUrl = process.env.REACT_APP_API_URL;
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const historyKey = `rapidmart_search_history_${role}`;
    const targetPath = role === "seller" ? "/dashboard" : "/shop";

    // Sync input value with URL search query (ignore category- filters so input stays clean)
    const urlQuery = searchParams.get("qury") || "";
    const activeTextQuery = urlQuery.startsWith("category-") ? "" : urlQuery;

    const [inputValue, setInputValue] = useState(activeTextQuery);
    const [suggestions, setSuggestions] = useState([]);
    const [history, setHistory] = useState(() => {
        try {
            const raw = localStorage.getItem(historyKey);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });
    const [isOpen, setIsOpen] = useState(false);

    const wrapperRef = useRef(null);
    const debounceRef = useRef(null);

    // Keep input synced when URL changes (e.g. Back button or Clear)
    useEffect(() => {
        setInputValue(activeTextQuery);
    }, [activeTextQuery]);

    // Close dropdown when clicking outside the search box
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Clean up debounce timer on unmount
    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    // Persist search history safely to localStorage
    const saveToHistory = (term) => {
        const cleanTerm = term.trim();
        if (!cleanTerm) return;

        setHistory((prev) => {
            const filtered = prev.filter((item) => item.toLowerCase() !== cleanTerm.toLowerCase());
            const updated = [cleanTerm, ...filtered].slice(0, MAX_HISTORY_ITEMS);
            try {
                localStorage.setItem(historyKey, JSON.stringify(updated));
            } catch {
                // Ignore storage quota errors
            }
            return updated;
        });
    };

    const removeHistoryItem = (e, termToRemove) => {
        e.stopPropagation();
        setHistory((prev) => {
            const updated = prev.filter((item) => item !== termToRemove);
            try {
                localStorage.setItem(historyKey, JSON.stringify(updated));
            } catch {
                // Ignore storage errors
            }
            return updated;
        });
    };

    const clearAllHistory = () => {
        setHistory([]);
        try {
            localStorage.removeItem(historyKey);
        } catch {
            // Ignore storage errors
        }
    };

    // Execute search and navigate to /shop or /dashboard
    const executeSearch = (term) => {
        const cleanTerm = (term || "").trim();
        setIsOpen(false);
        setSuggestions([]);

        if (!cleanTerm) {
            setInputValue("");
            navigate(targetPath);
            return;
        }

        saveToHistory(cleanTerm);
        setInputValue(cleanTerm);
        navigate(`${targetPath}?qury=${encodeURIComponent(cleanTerm)}`);
    };

    // Debounced live suggestion fetch (300ms)
    const handleInputChange = (value) => {
        setInputValue(value);
        setIsOpen(true);

        if (debounceRef.current) clearTimeout(debounceRef.current);

        const trimmed = value.trim();
        if (!trimmed) {
            setSuggestions([]);
            return;
        }

        debounceRef.current = setTimeout(async () => {
            try {
                let res;
                if (role === "seller") {
                    res = await apiFetch(`/products/seller/searchsuggestion?q=${encodeURIComponent(trimmed)}`);
                } else {
                    res = await fetch(`${apiUrl}/products/customer/searchsuggestion?q=${encodeURIComponent(trimmed)}`);
                }
                if (res && res.ok) {
                    const data = await res.json();
                    setSuggestions(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error("Error fetching search suggestions:", err);
            }
        }, 300);
    };

    const handleClearClick = () => {
        setInputValue("");
        setSuggestions([]);
        setIsOpen(false);
        // If already on shop/dashboard with an active query, reset to all products
        if (location.pathname === targetPath && urlQuery) {
            navigate(targetPath);
        }
    };

    const showSuggestions = isOpen && inputValue.trim().length > 0 && suggestions.length > 0;
    const showHistory = isOpen && inputValue.trim().length === 0 && history.length > 0;

    return (
        <div ref={wrapperRef} className="position-relative w-100">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    executeSearch(inputValue);
                }}
                className="d-flex align-items-center bg-white border rounded-pill px-3 py-1 shadow-xs"
            >
                <i className="fi fi-rr-search text-muted me-2 d-flex align-items-center"></i>
                <input
                    type="text"
                    className="form-control form-control-sm border-0 bg-transparent shadow-none px-1"
                    placeholder={placeholder}
                    value={inputValue}
                    onFocus={() => setIsOpen(true)}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Escape") setIsOpen(false);
                    }}
                    aria-label={placeholder}
                />

                {inputValue && (
                    <button
                        type="button"
                        className="btn btn-sm p-0 px-1 text-muted border-0 bg-transparent"
                        onClick={handleClearClick}
                        title="Clear search"
                        aria-label="Clear search"
                    >
                        <i className="fi fi-rr-cross-small fs-5 d-flex"></i>
                    </button>
                )}

                <button
                    type="submit"
                    className="btn btn-dark btn-sm rounded-pill px-3 ms-1 fw-semibold flex-shrink-0"
                    style={{ fontSize: "12px" }}
                >
                    Search
                </button>
            </form>

            {/* Dropdown: Live Suggestions OR Recent Search History */}
            {(showSuggestions || showHistory) && (
                <div
                    className="position-absolute start-0 end-0 bg-white border rounded-4 shadow-lg mt-1 overflow-hidden"
                    style={{ zIndex: 1050 }}
                >
                    {showSuggestions && (
                        <ul className="list-unstyled mb-0 py-1">
                            {suggestions.map((item) => (
                                <li key={item._id}>
                                    <button
                                        type="button"
                                        className="dropdown-item d-flex align-items-center gap-2 py-2 px-3 text-truncate"
                                        onClick={() => executeSearch(item.productName)}
                                    >
                                        <i className="fi fi-rr-search text-muted small"></i>
                                        <span className="text-truncate">{item.productName}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {showHistory && (
                        <div className="py-1">
                            <div className="d-flex justify-content-between align-items-center px-3 py-1 border-bottom bg-light">
                                <small className="text-muted fw-semibold text-uppercase" style={{ fontSize: "11px" }}>
                                    Recent Searches
                                </small>
                                <button
                                    type="button"
                                    className="btn btn-link btn-sm text-decoration-none text-danger p-0"
                                    style={{ fontSize: "11px" }}
                                    onClick={clearAllHistory}
                                >
                                    Clear all
                                </button>
                            </div>
                            <ul className="list-unstyled mb-0">
                                {history.map((term) => (
                                    <li
                                        key={term}
                                        className="d-flex align-items-center justify-content-between px-3 py-2 dropdown-item"
                                        style={{ cursor: "pointer" }}
                                        onClick={() => executeSearch(term)}
                                    >
                                        <div className="d-flex align-items-center gap-2 text-truncate min-w-0">
                                            <i className="fi fi-rr-time-past text-muted small"></i>
                                            <span className="text-truncate">{term}</span>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-sm p-0 text-muted border-0 bg-transparent ms-2 flex-shrink-0"
                                            onClick={(e) => removeHistoryItem(e, term)}
                                            title="Remove from history"
                                            aria-label={`Remove ${term}`}
                                        >
                                            <i className="fi fi-rr-cross-small d-flex"></i>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
