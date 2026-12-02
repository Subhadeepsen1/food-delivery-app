/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useContext, useEffect, useState } from 'react';
import './LoginPopup.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../Context/StoreContext';
import axios from "axios";

const LoginPopup = ({ setShowLogin }) => {
    const { url, setToken, setUser, cartItems, syncGuestCartOnLogin, showToast } = useContext(StoreContext);

    const [currState, setCurrState] = useState("Login");
    const [data, setData] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [errorMsg, setErrorMsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === "Escape") setShowLogin(false);
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [setShowLogin]);

    const onChangeHandler = (event) => {
        const { name, value } = event.target;
        setData((prev) => ({ ...prev, [name]: value }));
        if (errorMsg) setErrorMsg("");
    };

    const onLogin = async (event) => {
        event.preventDefault();
        if (isLoading) return;

        setIsLoading(true);
        setErrorMsg("");
        const endpoint = currState === "Login" ? "/api/user/login" : "/api/user/register";

        try {
            const response = await axios.post(`${url}${endpoint}`, data);
            if (response.data.success) {
                const newToken = response.data.token;
                setToken(newToken);
                localStorage.setItem("token", newToken);
                if (response.data.user) {
                    setUser(response.data.user);
                }
                await syncGuestCartOnLogin(newToken, cartItems);
                showToast(
                    currState === "Login" ? "Welcome back!" : "Account created successfully!",
                    "success"
                );
                setShowLogin(false);
            } else {
                setErrorMsg(response.data.message || "Authentication failed");
            }
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Unable to connect to server. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='login-popup' onClick={() => setShowLogin(false)}>
            <form
                onSubmit={onLogin}
                className='login-popup-container'
                onClick={(e) => e.stopPropagation()}
            >
                <div className='login-popup-title'>
                    <h2>{currState}</h2>
                    <img onClick={() => setShowLogin(false)} src={assets.cross_icon} alt='Close' />
                </div>

                {errorMsg && <div className="login-popup-error">{errorMsg}</div>}

                <div className="login-popup-inputs">
                    {currState === "Login" ? null : (
                        <input
                            name='name'
                            onChange={onChangeHandler}
                            value={data.name}
                            type='text'
                            placeholder='Your Name'
                            required
                        />
                    )}
                    <input
                        name='email'
                        onChange={onChangeHandler}
                        value={data.email}
                        type='email'
                        placeholder='Your Email'
                        required
                    />
                    <input
                        name='password'
                        onChange={onChangeHandler}
                        value={data.password}
                        type='password'
                        placeholder='Password (min 8 chars)'
                        minLength={currState === "Sign-Up" ? 8 : undefined}
                        required
                    />
                </div>

                <button type='submit' disabled={isLoading}>
                    {isLoading
                        ? "Please wait..."
                        : currState === "Sign-Up"
                            ? "Create Account"
                            : "Login"}
                </button>

                <div className="login-popup-condition">
                    <input type='checkbox' required />
                    <p>By continuing, I agree to the terms of use & privacy policy.</p>
                </div>

                {currState === "Login" ? (
                    <p>
                        Create a new account?{" "}
                        <span onClick={() => { setCurrState("Sign-Up"); setErrorMsg(""); }}>
                            Click here
                        </span>
                    </p>
                ) : (
                    <p>
                        Already have an account?{" "}
                        <span onClick={() => { setCurrState("Login"); setErrorMsg(""); }}>
                            Login here
                        </span>
                    </p>
                )}
            </form>
        </div>
    );
};

export default LoginPopup;
