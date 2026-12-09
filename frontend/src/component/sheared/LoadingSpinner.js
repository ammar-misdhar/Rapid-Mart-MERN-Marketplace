import React from 'react';

export default function LoadingSpinner({ message = "Loading...", minHeight = "50vh", size = "normal" }) {
    const spinnerSize = size === "sm" ? "1.5rem" : size === "lg" ? "3rem" : "2.2rem";

    return (
        <div
            className="d-flex flex-column align-items-center justify-content-center p-4 w-100"
            style={{ minHeight }}
        >
            <div
                className="spinner-border text-dark mb-3"
                role="status"
                style={{ width: spinnerSize, height: spinnerSize, borderWidth: '3px' }}
            >
                <span className="visually-hidden">Loading...</span>
            </div>
            {message && (
                <p className="text-secondary small fw-medium mb-0 animate__animated animate__fadeIn">
                    {message}
                </p>
            )}
        </div>
    );
}
