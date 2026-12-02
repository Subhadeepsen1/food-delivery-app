// eslint-disable-next-line no-unused-vars
import React from 'react';
import './Footer.css';
import { assets } from '../../assets/assets';
import { useNavigate } from 'react-router-dom';

const Footer = () => {
  const navigate = useNavigate();

  const goTo = (path, sectionId) => {
    navigate(path);
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className='footer' id='footer'>
        <div className="footer-content">
            <div className="footer-content-left">
                <h1 className="logo-text">Hunger Fire Extinguisher</h1>
                <p>Freshly prepared meals delivered fast to your doorstep. Explore handcrafted salads, rolls, desserts, pastas, and more made from quality ingredients.</p>
                <div className="footer-social-icons">
                    <img src={assets.facebook_icon} alt="Facebook" />
                    <img src={assets.twitter_icon} alt="Twitter" />
                    <img src={assets.linkedin_icon} alt="LinkedIn" />
                </div>
            </div>
            <div className="footer-content-center">
                <h2>COMPANY</h2>
                <ul>
                    <li onClick={() => goTo('/')}>Home</li>
                    <li onClick={() => goTo('/', 'explore-menu')}>Explore Menu</li>
                    <li onClick={() => goTo('/cart')}>My Cart</li>
                    <li onClick={() => goTo('/myorders')}>Track Orders</li>
                </ul>
            </div>
            <div className="footer-content-right">
                <h2>GET IN TOUCH</h2>
                <ul>
                    <li>+91-1234-5678</li>
                    <li>contact@hungerfireextinguisher.com</li>
                </ul>
            </div>
        </div>
        <hr />
        <p className="footer-copyright">
          Copyright {new Date().getFullYear()} © HungerFireExtinguisher.com - All Rights Reserved.
        </p>
    </div>
  );
};

export default Footer;
