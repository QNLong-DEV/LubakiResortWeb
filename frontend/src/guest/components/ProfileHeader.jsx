import React from 'react';
import '../styles/ProfileHeader.css';

const ProfileHeader = ({ userName, dateString }) => {
    return (
        <div className="profile-header">
            <h1 className="profile-greeting">Xin chào, {userName}</h1>
            <p className="profile-date">{dateString}</p>
        </div>
    );
};

export default ProfileHeader;