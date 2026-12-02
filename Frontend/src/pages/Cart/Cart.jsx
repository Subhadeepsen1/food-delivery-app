/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useContext, useState } from 'react';
import './Cart.css';
import { StoreContext } from '../../Context/StoreContext';
import { useNavigate } from 'react-router-dom';

const Cart = ({ setShowLogin }) => {
  const {
    cartItems,
    food_list,
    addToCart,
    removeFromCart,
    deleteFromCart,
    getTotalCartAmount,
    getDeliveryFee,
    getDiscountAmount,
    getFinalTotal,
    promoCode,
    applyPromoCode,
    removePromoCode,
    token,
    url,
    showToast,
  } = useContext(StoreContext);

  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState("");
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  const cartFoodItems = food_list.filter((item) => cartItems[item._id] > 0);
  const subtotal = getTotalCartAmount();
  const deliveryFee = getDeliveryFee();
  const discount = getDiscountAmount();
  const finalTotal = getFinalTotal();

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    if (isApplyingPromo) return;
    setIsApplyingPromo(true);
    const ok = await applyPromoCode(promoInput);
    if (ok) {
      setPromoInput("");
    }
    setIsApplyingPromo(false);
  };

  const handleProceedToCheckout = () => {
    if (subtotal === 0) {
      showToast("Add items to your cart first", "info");
      return;
    }
    if (!token) {
      showToast("Please sign in to proceed to checkout", "info");
      if (setShowLogin) setShowLogin(true);
      return;
    }
    navigate('/order');
  };

  if (cartFoodItems.length === 0) {
    return (
      <div className="cart-empty">
        <h2>Your cart is empty</h2>
        <p>Looks like you haven&apos;t added any delicious dishes yet.</p>
        <button type="button" onClick={() => navigate('/')}>
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className='cart'>
      <div className="cart-items">
        <div className="cart-items-title">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <br />
        <hr />
        {cartFoodItems.map((item) => (
          <div key={item._id}>
            <div className="cart-items-title cart-items-item">
              <img src={`${url}/images/${item.image}`} alt={item.name} />
              <p>{item.name}</p>
              <p>${item.price}</p>
              <div className="cart-qty-stepper">
                <button type="button" onClick={() => removeFromCart(item._id)}>-</button>
                <span>{cartItems[item._id]}</span>
                <button type="button" onClick={() => addToCart(item._id)}>+</button>
              </div>
              <p>${(item.price * cartItems[item._id]).toFixed(2)}</p>
              <p onClick={() => deleteFromCart(item._id)} className='cross' title="Remove item">×</p>
            </div>
            <hr />
          </div>
        ))}
      </div>

      <div className="cart-bottom">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className='cart-total-details'>
              <p>Subtotal</p>
              <p>${subtotal.toFixed(2)}</p>
            </div>
            {discount > 0 && (
              <>
                <hr />
                <div className='cart-total-details promo-discount-line'>
                  <p>Promo Discount ({promoCode})</p>
                  <p>-${discount.toFixed(2)}</p>
                </div>
              </>
            )}
            <hr />
            <div className='cart-total-details'>
              <p>Delivery Fee</p>
              <p>{deliveryFee === 0 ? "Free" : `$${deliveryFee.toFixed(2)}`}</p>
            </div>
            <hr />
            <div className='cart-total-details'>
              <b>Total</b>
              <b>${finalTotal.toFixed(2)}</b>
            </div>
          </div>
          <button type="button" onClick={handleProceedToCheckout}>
            PROCEED TO CHECKOUT
          </button>
        </div>

        <div className='cart-promocode'>
          <div>
            <p>If you have a promo code, enter it here</p>
            <form onSubmit={handlePromoSubmit} className='cart-promocode-input'>
              <input
                type='text'
                placeholder='Enter promo code (e.g. FIRE10)'
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button type="submit" disabled={isApplyingPromo}>
                {isApplyingPromo ? "Checking..." : "Submit"}
              </button>
            </form>

            {promoCode ? (
              <div className="active-promo-pill">
                <span>Applied: <b>{promoCode}</b></span>
                <button type="button" onClick={removePromoCode}>Remove</button>
              </div>
            ) : (
              <div className="promo-hints">
                <span>Try:</span>
                <button type="button" onClick={() => setPromoInput("FIRE10")}>FIRE10</button>
                <button type="button" onClick={() => setPromoInput("WELCOME20")}>WELCOME20</button>
                <button type="button" onClick={() => setPromoInput("FREEDEL")}>FREEDEL</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
