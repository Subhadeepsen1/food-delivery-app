// eslint-disable-next-line no-unused-vars
import React, { useContext, useEffect, useState } from 'react';
import "./Verify.css";
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StoreContext } from '../../Context/StoreContext';
import axios from 'axios';

const Verify = () => {
    const [searchParams] = useSearchParams();
    const success = searchParams.get("success");
    const orderId = searchParams.get("orderId");

    const { url, clearCartState, showToast } = useContext(StoreContext);
    const navigate = useNavigate();
    const [statusMessage, setStatusMessage] = useState("Verifying your payment...");

    useEffect(() => {
        const verifyPayment = async () => {
            if (!orderId) {
                navigate("/");
                return;
            }
            try {
                const response = await axios.post(`${url}/api/order/verify`, { success, orderId });
                if (response.data.success) {
                    clearCartState();
                    showToast("Payment verified! Your order is confirmed.", "success");
                    navigate("/myorders");
                } else {
                    setStatusMessage("Payment was cancelled or could not be verified.");
                    showToast(response.data.message || "Payment cancelled", "error");
                    setTimeout(() => navigate("/cart"), 1600);
                }
            } catch (error) {
                console.error("Verification error:", error);
                setStatusMessage("Unable to verify payment right now.");
                setTimeout(() => navigate("/myorders"), 1800);
            }
        };

        verifyPayment();
    }, [url, success, orderId, navigate, clearCartState, showToast]);

    return (
        <div className='verify'>
            <div className="verify-box">
                <div className="spinner"></div>
                <p>{statusMessage}</p>
            </div>
        </div>
    );
};

export default Verify;
