import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import LandingHero from '../components/LandingHero';
import LandingIntro from '../components/LandingIntro';
import LandingRooms from '../components/LandingRooms';
import LandingSpace from '../components/LandingSpace';
import LandingServices from '../components/LandingServices';
import LandingArea from '../components/LandingArea';
import LandingFooter from '../components/LandingFooter';
import '../styles/LandingPage.css';

const LandingPage = () => {
    const { hash } = useLocation();

    // Mở /home#area từ trang khác thì cuộn tới đúng mục
    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [hash]);

    return (
        <div className="landing-page">
            <Navbar />
            <LandingHero />
            <LandingIntro />
            <LandingRooms />
            <LandingSpace />
            <LandingServices />
            <LandingArea />
            <LandingFooter />
        </div>
    );
};

export default LandingPage;