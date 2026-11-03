import React from 'react';
import SignupForm from '../components/SignupForm';
import SignupBanner from '../components/SignupBanner';
import '../styles/SignupPage.css';

const SignupPage = () => {
    return (
        <div className="signup-page-container">
            <div className="signup-page-left">
                <SignupForm />
            </div>
            <div className="signup-page-right">
                <SignupBanner />
            </div>
        </div>
    );
};

export default SignupPage;