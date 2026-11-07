import React from 'react';
import Navbar from '../components/Navbar';
import ProfileHeader from '../components/ProfileHeader';
import ProfileForm from '../components/ProfileForm';
import { getDisplayName, useCurrentUser } from '../utils/authStore';
import '../styles/ProfilePage.css';

const ProfilePage = () => {
    const user = useCurrentUser();

    return (
        <div className="profile-page">
            <Navbar />
            <main className="profile-main-container">
                <ProfileHeader
                    userName={getDisplayName(user)}
                    dateString={new Date().toLocaleDateString('vi-VN', { dateStyle: 'full' })}
                />
                <ProfileForm user={user} />
            </main>
        </div>
    );
};

export default ProfilePage;