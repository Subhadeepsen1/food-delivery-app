// eslint-disable-next-line no-unused-vars
import React, { useContext } from 'react';
import { StoreContext } from '../../Context/StoreContext';
import './ToastContainer.css';

const ToastContainer = () => {
    const { toasts, dismissToast } = useContext(StoreContext);

    if (!toasts || toasts.length === 0) return null;

    return (
        <div className="hfe-toast-container" aria-live="polite">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`hfe-toast hfe-toast-${toast.type || 'info'}`}
                    onClick={() => dismissToast(toast.id)}
                >
                    <span className="hfe-toast-dot" />
                    <p>{toast.message}</p>
                </div>
            ))}
        </div>
    );
};

export default ToastContainer;
