import logo from './logo.png'
import add_icon from './add_icon.png'
import order_icon from './order_icon.png'
import profile_image from './profile_image.png'
import upload_area from './upload_area.png'
import parcel_icon from './parcel_icon.png'

export const assets = {
    logo,
    add_icon,
    order_icon,
    profile_image,
    upload_area,
    parcel_icon
}

export const resolveApiUrl = () => {
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl && envUrl.trim()) {
        return envUrl.trim().replace(/\/+$/, "");
    }
    if (typeof window !== "undefined" && window.location.hostname === "localhost") {
        return "http://localhost:4000";
    }
    return "https://food-delivery-app-backend-aqwm.onrender.com";
};

export const url = resolveApiUrl();
