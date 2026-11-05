import React from 'react';
import Navbar from '../components/Navbar';
import ProfileHeader from '../components/ProfileHeader';
import ProfileForm from '../components/ProfileForm';
import '../styles/ProfilePage.css';

const ProfilePage = () => {
    return (
        <div className="profile-page">
            <Navbar />
            <main className="profile-main-container">
                <ProfileHeader
                    userName="Nguyễn Minh"
                    dateString="Thứ 3, 12 tháng 07, 2026"
                />
                <ProfileForm />
            </main>
        </div>
    );
};

export default ProfilePage;