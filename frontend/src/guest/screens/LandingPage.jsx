import React from 'react';
import LandingNavbar from '../components/LandingNavbar';
import LandingHero from '../components/LandingHero';
import LandingIntro from '../components/LandingIntro';
import LandingRooms from '../components/LandingRooms';
import LandingSpace from '../components/LandingSpace';
import LandingServices from '../components/LandingServices';
import LandingArea from '../components/LandingArea';
import LandingFooter from '../components/LandingFooter';
import '../styles/LandingPage.css';

const LandingPage = () => {
    return (
        <div className="landing-page">
            <LandingNavbar />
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