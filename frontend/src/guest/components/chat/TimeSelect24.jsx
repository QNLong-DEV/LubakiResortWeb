import React from 'react';
import { HOURS, MINUTES } from './chatConstants';

// Chọn giờ theo định dạng 24 giờ ("HH:mm"), không phụ thuộc SA/CH của trình duyệt
const TimeSelect24 = ({ value, onChange }) => {
    const [hour, minute] = value.split(':');
    return (
        <div className="cw-time-24">
            <select aria-label="Giờ" value={hour} onChange={(e) => onChange(`${e.target.value}:${minute}`)}>
                {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
            <b>:</b>
            <select aria-label="Phút" value={minute} onChange={(e) => onChange(`${hour}:${e.target.value}`)}>
                {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
        </div>
    );
};

export default TimeSelect24;
