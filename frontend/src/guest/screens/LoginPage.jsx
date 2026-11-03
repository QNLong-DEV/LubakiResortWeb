import React from 'react';
import LoginForm from '../components/LoginForm';
import LoginBanner from '../components/LoginBanner';
import '../styles/LoginPage.css';

const LoginPage = () => {
    return (
        <div className="login-page-container">
            <div className="login-page-left">
                <LoginForm />
            </div>
            <div className="login-page-right">
                <LoginBanner />
            </div>
        </div>
    );
};

export default LoginPage;