// eslint-disable-next-line no-unused-vars
import React, { useContext, useState } from 'react';
import './Navbar.css';
import { assets } from '../../assets/assets';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { StoreContext } from '../../Context/StoreContext';

// eslint-disable-next-line react/prop-types
const Navbar = ({ setShowLogin }) => {
    const [menu, setMenu] = useState("home");
    const [showSearch, setShowSearch] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const {
        getTotalCartCount,
        token,
        user,
        logout,
        searchQuery,
        setSearchQuery,
    } = useContext(StoreContext);

    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        setMobileMenuOpen(false);
        navigate("/");
    };

    const navigateAndScroll = (menuKey, sectionId) => {
        setMenu(menuKey);
        setMobileMenuOpen(false);
        const scrollToTarget = () => {
            const el = document.getElementById(sectionId);
            if (el) {
                el.scrollIntoView({ behavior: "smooth" });
            }
        };

        if (location.pathname !== "/") {
            navigate("/");
            setTimeout(scrollToTarget, 120);
        } else if (sectionId) {
            scrollToTarget();
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        if (location.pathname !== "/") {
            navigate("/");
        }
        const displayEl = document.getElementById("food-display");
        if (displayEl && value.trim().length === 1) {
            displayEl.scrollIntoView({ behavior: "smooth" });
        }
    };

    const cartCount = getTotalCartCount();

    return (
        <div className='navbar-wrapper'>
            <div className='navbar'>
                <Link to='/' onClick={() => navigateAndScroll("home", null)}>
                    <h1 className='logo-text'>Hunger Fire Extinguisher</h1>
                </Link>

                <ul className={`navbar-menu ${mobileMenuOpen ? "mobile-open" : ""}`}>
                    <Link
                        to='/'
                        onClick={() => navigateAndScroll("home", null)}
                        className={menu === "home" ? "active" : ""}
                    >
                        Home
                    </Link>
                    <a
                        href='#explore-menu'
                        onClick={(e) => {
                            e.preventDefault();
                            navigateAndScroll("menu", "explore-menu");
                        }}
                        className={menu === "menu" ? "active" : ""}
                    >
                        Menu
                    </a>
                    <a
                        href='#app-download'
                        onClick={(e) => {
                            e.preventDefault();
                            navigateAndScroll("mobile-app", "app-download");
                        }}
                        className={menu === "mobile-app" ? "active" : ""}
                    >
                        Mobile-App
                    </a>
                    <a
                        href='#footer'
                        onClick={(e) => {
                            e.preventDefault();
                            navigateAndScroll("contact-us", "footer");
                        }}
                        className={menu === "contact-us" ? "active" : ""}
                    >
                        Contact Us
                    </a>
                </ul>

                <div className="navbar-right">
                    <div className={`navbar-search-box ${showSearch ? "expanded" : ""}`}>
                        {showSearch && (
                            <input
                                type="text"
                                className="navbar-search-input"
                                placeholder="Search dishes..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                                autoFocus
                            />
                        )}
                        <img
                            src={assets.search_icon}
                            alt="Search"
                            className="search-trigger"
                            onClick={() => {
                                if (showSearch && searchQuery) {
                                    setSearchQuery("");
                                }
                                setShowSearch((prev) => !prev);
                            }}
                        />
                    </div>

                    <div className="navbar-search-icon">
                        <Link to='/cart' aria-label="Cart">
                            <img src={assets.basket_icon} alt="Cart" />
                        </Link>
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </div>

                    {!token ? (
                        <button onClick={() => setShowLogin(true)}>Sign in</button>
                    ) : (
                        <div className="navbar-profile">
                            <img src={assets.profile_icon} alt='Profile' />
                            <ul className="nav-profile-dropdown">
                                {user?.name && (
                                    <li className="profile-greeting">
                                        <p>Hi, {user.name.split(" ")[0]}</p>
                                    </li>
                                )}
                                <li onClick={() => navigate('/myorders')}>
                                    <img src={assets.bag_icon} alt="" />
                                    <p>Orders</p>
                                </li>
                                <hr />
                                <li onClick={handleLogout}>
                                    <img src={assets.logout_icon} alt="" />
                                    <p>Logout</p>
                                </li>
                            </ul>
                        </div>
                    )}

                    <button
                        type="button"
                        className="mobile-menu-toggle"
                        aria-label="Toggle navigation"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                    >
                        {mobileMenuOpen ? "✕" : "☰"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
