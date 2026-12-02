// eslint-disable-next-line no-unused-vars
import React, { useState, useEffect, useContext } from 'react'
import './PlaceOrder.css'
import { StoreContext } from '../../Context/StoreContext'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const PlaceOrder = () => {
  const {
    getTotalCartAmount,
    getDeliveryFee,
    getDiscountAmount,
    getFinalTotal,
    promoCode,
    token,
    user,
    food_list,
    cartItems,
    clearCartState,
    url,
    showToast
  } = useContext(StoreContext);

  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: ""
  });

  useEffect(() => {
    if (user) {
      setData((prev) => ({
        ...prev,
        firstName: prev.firstName || user.name?.split(" ")[0] || "",
        lastName: prev.lastName || user.name?.split(" ").slice(1).join(" ") || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const orderItems = [];
    food_list.forEach((item) => {
      if (cartItems[item._id] > 0) {
        orderItems.push({
          ...item,
          quantity: cartItems[item._id],
        });
      }
    });

    if (orderItems.length === 0) {
      showToast("Your cart is empty", "error");
      navigate('/cart');
      return;
    }

    const orderData = {
      address: data,
      items: orderItems,
      amount: getFinalTotal(),
      promoCode,
      paymentMethod,
    };

    setIsSubmitting(true);
    try {
      const response = await axios.post(`${url}/api/order/place`, orderData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        if (response.data.cod) {
          clearCartState();
          showToast("Order placed with Cash on Delivery!", "success");
          navigate("/myorders");
          return;
        }
        const { session_url } = response.data;
        window.location.replace(session_url);
      } else {
        showToast(response.data.message || "Could not place order", "error");
      }
    } catch (error) {
      const message = error.response?.data?.message || "Failed to place order. Please try again.";
      showToast(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!token) {
      showToast("Please sign in to place an order", "error");
      navigate('/cart');
    } else if (getTotalCartAmount() === 0) {
      navigate('/cart');
    }
  }, [token, navigate, getTotalCartAmount, showToast]);

  return (
    <form onSubmit={placeOrder} className='place-order'>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input required name='firstName' onChange={onChangeHandler} value={data.firstName} type="text" placeholder='First Name' />
          <input required name='lastName' onChange={onChangeHandler} value={data.lastName} type="text" placeholder='Last Name' />
        </div>
        <input required name='email' onChange={onChangeHandler} value={data.email} type="email" placeholder='Email Address' />
        <input required name='street' onChange={onChangeHandler} value={data.street} type="text" placeholder='Street' />
        <div className="multi-fields">
          <input required name='city' onChange={onChangeHandler} value={data.city} type="text" placeholder='City' />
          <input required name='state' onChange={onChangeHandler} value={data.state} type="text" placeholder='State' />
        </div>
        <div className="multi-fields">
          <input required name='zipcode' onChange={onChangeHandler} value={data.zipcode} type="text" placeholder='Zip code' />
          <input required name='country' onChange={onChangeHandler} value={data.country} type="text" placeholder='Country' />
        </div>
        <input required name='phone' onChange={onChangeHandler} value={data.phone} type="tel" placeholder='Phone' />
      </div>

      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className='cart-total-details'>
              <p>Subtotal</p>
              <p>${getTotalCartAmount().toFixed(2)}</p>
            </div>
            {getDiscountAmount() > 0 && (
              <>
                <hr />
                <div className='cart-total-details discount-row'>
                  <p>Promo ({promoCode})</p>
                  <p>-${getDiscountAmount().toFixed(2)}</p>
                </div>
              </>
            )}
            <hr />
            <div className='cart-total-details'>
              <p>Delivery Fee</p>
              <p>{getDeliveryFee() === 0 && getTotalCartAmount() > 0 ? "Free" : `$${getDeliveryFee().toFixed(2)}`}</p>
            </div>
            <hr />
            <div className='cart-total-details'>
              <b>Total</b>
              <b>${getFinalTotal().toFixed(2)}</b>
            </div>
          </div>

          <div className="payment-method-box">
            <h3>Payment Method</h3>
            <label className={`payment-option ${paymentMethod === "stripe" ? "selected" : ""}`}>
              <input
                type="radio"
                name="paymentMethod"
                value="stripe"
                checked={paymentMethod === "stripe"}
                onChange={() => setPaymentMethod("stripe")}
              />
              <div>
                <strong>Pay Online (Stripe)</strong>
                <span>Credit / Debit Card checkout</span>
              </div>
            </label>
            <label className={`payment-option ${paymentMethod === "cod" ? "selected" : ""}`}>
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
              />
              <div>
                <strong>Cash on Delivery (COD)</strong>
                <span>Pay when your food arrives</span>
              </div>
            </label>
          </div>

          <button type='submit' disabled={isSubmitting}>
            {isSubmitting
              ? "PROCESSING ORDER..."
              : paymentMethod === "cod"
                ? "PLACE COD ORDER"
                : "PROCEED TO PAYMENT"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
