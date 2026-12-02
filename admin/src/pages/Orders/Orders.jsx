/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./Orders.css";
import axios from "axios";
import { toast } from "react-toastify";
import { assets } from "../../assets/assets";

const STATUS_OPTIONS = [
  "Food Processing",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

const Orders = ({ url, token, onAuthError }) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchAllOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${url}/api/order/list`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 25000,
      });
      if (response.data.success) {
        setOrders(response.data.data || []);
      } else {
        toast.error(response.data.message || "Error loading orders");
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        onAuthError?.();
      } else {
        toast.error("Failed to fetch orders");
      }
    } finally {
      setIsLoading(false);
    }
  }, [url, token, onAuthError]);

  const statusHandler = async (event, orderId) => {
    const newStatus = event.target.value;
    try {
      const response = await axios.post(
        `${url}/api/order/status`,
        { orderId, status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setOrders((prev) =>
          prev.map((order) =>
            order._id === orderId ? { ...order, status: newStatus } : order
          )
        );
        toast.success(`Order marked as "${newStatus}"`);
      } else {
        toast.error(response.data.message || "Could not update status");
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        onAuthError?.();
      } else {
        toast.error("Failed to update order status");
      }
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [fetchAllOrders]);

  const stats = useMemo(() => {
    const total = orders.length;
    const active = orders.filter(
      (o) => o.status === "Food Processing" || o.status === "Out for delivery"
    ).length;
    const delivered = orders.filter((o) => o.status === "Delivered").length;
    const revenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.amount || 0), 0);

    return { total, active, delivered, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "All") return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <div className="order add">
      <div className="orders-header-bar">
        <div>
          <h2>Orders Dashboard</h2>
          <p className="orders-subtitle">Monitor incoming orders and update delivery statuses</p>
        </div>
        <button type="button" className="orders-refresh-btn" onClick={fetchAllOrders}>
          Refresh Orders
        </button>
      </div>

      <div className="orders-kpi-grid">
        <div className="orders-kpi-card">
          <span>Total Orders</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="orders-kpi-card">
          <span>Active Deliveries</span>
          <strong>{stats.active}</strong>
        </div>
        <div className="orders-kpi-card">
          <span>Delivered</span>
          <strong>{stats.delivered}</strong>
        </div>
        <div className="orders-kpi-card">
          <span>Revenue</span>
          <strong>${stats.revenue.toFixed(2)}</strong>
        </div>
      </div>

      <div className="orders-filter-tabs">
        {["All", ...STATUS_OPTIONS].map((tab) => (
          <button
            key={tab}
            type="button"
            className={`filter-tab-btn ${statusFilter === tab ? "active" : ""}`}
            onClick={() => setStatusFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="order-list">
        {isLoading ? (
          <div className="orders-empty-state">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-empty-state">
            No orders found{statusFilter !== "All" ? ` with status "${statusFilter}"` : ""}.
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div key={order._id} className="order-item">
              <img src={assets.parcel_icon} alt="Parcel" />
              <div>
                <p className="order-item-food">
                  {order.items.map((item, index) =>
                    index === order.items.length - 1
                      ? `${item.name} × ${item.quantity}`
                      : `${item.name} × ${item.quantity}, `
                  )}
                </p>
                <p className="order-item-name">
                  {order.address?.firstName} {order.address?.lastName}
                </p>
                <div className="order-item-address">
                  <p>{order.address?.street},</p>
                  <p>
                    {order.address?.city}, {order.address?.state}, {order.address?.country},{" "}
                    {order.address?.zipcode}
                  </p>
                </div>
                <p className="order-item-phone">{order.address?.phone}</p>
              </div>
              <div className="order-meta-col">
                <p>Items: {order.items.length}</p>
                <span className={`admin-pay-badge ${order.payment ? "paid" : "cod"}`}>
                  {order.payment
                    ? "Paid Online"
                    : order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : "Unpaid"}
                </span>
                {order.date && (
                  <p className="order-date-text">
                    {new Date(order.date).toLocaleString(undefined, {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </p>
                )}
              </div>
              <p className="order-price-col">${Number(order.amount).toFixed(2)}</p>
              <select
                onChange={(event) => statusHandler(event, order._id)}
                value={order.status}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Orders;
