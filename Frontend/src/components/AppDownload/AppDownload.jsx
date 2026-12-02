// eslint-disable-next-line no-unused-vars
import React, { useContext } from 'react';
import "./AppDownload.css";
import { assets } from '../../assets/assets';
import { StoreContext } from '../../Context/StoreContext';

const AppDownload = () => {
  const { showToast } = useContext(StoreContext);

  return (
    <div className='app-download' id='app-download'>
        <p>For Better Experience Download <br /> Hunger Fire Extinguisher App</p>
        <div className='app-download-platforms'>
            <img
              src={assets.play_store}
              alt='Google Play Store'
              onClick={() => showToast("Android app coming soon!", "info")}
            />
            <img
              src={assets.app_store}
              alt='Apple App Store'
              onClick={() => showToast("iOS app coming soon!", "info")}
            />
        </div>
    </div>
  );
};

export default AppDownload;
