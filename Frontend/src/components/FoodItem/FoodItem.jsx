/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useContext } from 'react';
import './FoodItem.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../Context/StoreContext';

const FoodItem = ({ id, name, price, description, image }) => {
  const { cartItems, addToCart, removeFromCart, url, showToast } = useContext(StoreContext);
  const count = cartItems[id] || 0;

  const handleAdd = () => {
    addToCart(id);
    if (count === 0) {
      showToast(`Added ${name} to cart`, "success");
    }
  };

  return (
    <div className='food-item'>
        <div className="food-item-img-container">
            <img
              className='food-item-image'
              src={`${url}/images/${image}`}
              alt={name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = assets.header_img;
              }}
            />
            {!count ? (
              <img className='add' onClick={handleAdd} src={assets.add_icon_white} alt="Add to cart" />
            ) : (
              <div className='food-item-counter'>
                <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt='Decrease quantity' />
                <p>{count}</p>
                <img onClick={() => addToCart(id)} src={assets.add_icon_green} alt='Increase quantity' />
              </div>
            )}
        </div>

        <div className="food-item-info">
          <div className="food-item-name-rating">
              <p>{name}</p>
              <img src={assets.rating_starts} alt="Rating" />
          </div>
          <p className="food-item-desc">{description}</p>
          <p className="food-item-price">${price}</p>
        </div>
    </div>
  );
};

export default FoodItem;
