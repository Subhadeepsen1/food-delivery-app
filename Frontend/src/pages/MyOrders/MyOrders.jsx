/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { StoreContext } from '../../Context/StoreContext.jsx';
import axios from 'axios';
import { assets } from '../../assets/assets';
import './MyOrders.css';
import { useNavigate } from 'react-router-dom';

const ORDER_STEPS = ["Food Processing", "Out for delivery", "Delivered"];

const MyOrders = ({ setShowLogin }) => {
    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const { url, token, showToast } = useContext(StoreContext);
    const navigate = useNavigate();

    const fetchOrders = useCallback(async (showNotification = false) => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await axios.post(
                `${url}/api/order/userorders`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success) {
                setData(response.data.data || []);
                if (showNotification) {
                    showToast("Order status refreshed", "info");
                }
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
            showToast("Could not load your orders", "error");
        } finally {
            setIsLoading(false);
        }
    }, [url, token, showToast]);

    useEffect(() => {
        if (token) {
            fetchOrders(false);
        }
    }, [token, fetchOrders]);

    if (!token) {
        return (
            <div className='my-orders-empty'>
                <h2>Sign in to view your orders</h2>
                <p>Track active deliveries and browse your past orders.</p>
                <button type="button" onClick={() => setShowLogin && setShowLogin(true)}>
                    Sign In
                </button>
            </div>
        );
    }

    return (
        <div className='my-orders'>
            <div className="my-orders-header">
                <h2>My Orders</h2>
                <button type="button" className="refresh-orders-btn" onClick={() => fetchOrders(true)} disabled={isLoading}>
                    {isLoading ? "Refreshing..." : "Refresh All"}
                </button>
            </div>

            {isLoading && data.length === 0 ? (
                <div className="my-orders-empty">
                    <p>Loading your orders...</p>
                </div>
            ) : data.length === 0 ? (
                <div className="my-orders-empty">
                    <h3>No orders yet</h3>
                    <p>When you place an order, you can track its status live right here.</p>
                    <button type="button" onClick={() => navigate('/')}>
                        Order Food Now
                    </button>
                </div>
            ) : (
                <div className="container">
                    {data.map((order) => {
                        const activeStep = ORDER_STEPS.indexOf(order.status);
                        const isCancelled = order.status === "Cancelled";
                        const formattedDate = order.date
                            ? new Date(order.date).toLocaleString(undefined, {
                                dateStyle: "medium",
                                timeStyle: "short",
                            })
                            : "";

                        return (
                            <div key={order._id} className='my-orders-card'>
                                <div className='my-orders-order'>
                                    <img src={assets.parcel_icon} alt="Order parcel" />
                                    <div className="order-items-col">
                                        <p className="order-items-summary">
                                            {order.items.map((item, idx) =>
                                                idx === order.items.length - 1
                                                    ? `${item.name} × ${item.quantity}`
                                                    : `${item.name} × ${item.quantity}, `
                                            )}
                                        </p>
                                        <span className="order-meta">
                                            {formattedDate}
                                            {order.address?.city ? ` • ${order.address.street}, ${order.address.city}` : ""}
                                        </span>
                                    </div>
                                    <p className="order-amount">${Number(order.amount).toFixed(2)}</p>
                                    <div className="order-payment-col">
                                        <p>Items: {order.items.length}</p>
                                        <span className={`payment-pill ${order.payment ? "paid" : "pending"}`}>
                                            {order.payment
                                                ? "Paid"
                                                : order.paymentMethod === "cod"
                                                    ? "Cash on Delivery"
                                                    : "Payment Pending"}
                                        </span>
                                    </div>
                                    <p className="order-status-text">
                                        <span className={isCancelled ? "cancelled-dot" : ""}>&#x25cf;</span>{" "}
                                        <b>{order.status}</b>
                                    </p>
                                    <button type="button" onClick={() => fetchOrders(true)}>
                                        Track Order
                                    </button>
                                </div>

                                {!isCancelled && (
                                    <div className="order-progress-bar">
                                        {ORDER_STEPS.map((step, idx) => {
                                            const completed = activeStep >= idx;
                                            return (
                                                <div key={step} className={`progress-step ${completed ? "completed" : ""}`}>
                                                    <div className="progress-dot" />
                                                    <span>{step}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
