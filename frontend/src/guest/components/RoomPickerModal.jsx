import React, { useState } from 'react';
import PickerModal from './PickerModal';
import { useRooms } from '../hooks/useRooms';

// Hạng phòng = phần trước dấu " - " trong tên loại phòng, ví dụ "VIP - Phòng đôi" -> "VIP"
const getTier = (room) => room.typeName.split(' - ')[0];

const RoomPickerModal = ({ addedRoomCodes, onConfirm, onClose }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState('Tất cả');
    const [selectedCodes, setSelectedCodes] = useState([]);
    const { rooms: roomsList, loading, error } = useRooms();
    const roomTypes = ['Tất cả', ...new Set(roomsList.map(getTier))].map((type) => ({ value: type, label: type }));

    const keyword = searchTerm.trim().toLowerCase();
    const filteredRooms = roomsList.filter((room) => {
        const matchesSearch =
            room.name.toLowerCase().includes(keyword) ||
            room.code.toLowerCase().includes(keyword);
        const matchesType =
            selectedType === 'Tất cả' || getTier(room) === selectedType;
        return matchesSearch && matchesType;
    });

    const toggleRoom = (code) => {
        setSelectedCodes((prev) =>
            prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
        );
    };

    const handleConfirm = () => {
        onConfirm(roomsList.filter((room) => selectedCodes.includes(room.code)));
    };

    const renderRoomAction = (room) => {
        if (addedRoomCodes.includes(room.code)) {
            return (
                <button type="button" className="picker-btn" disabled>
                    Đã thêm
                </button>
            );
        }
        if (!room.isAvailable) {
            return (
                <button type="button" className="picker-btn" disabled>
                    {room.statusLabel}
                </button>
            );
        }

        const isSelected = selectedCodes.includes(room.code);
        return (
            <button
                type="button"
                className={`picker-btn ${isSelected ? 'selected' : 'selectable'}`}
                aria-pressed={isSelected}
                aria-label={`${isSelected ? 'Bỏ chọn' : 'Chọn'} ${room.code}`}
                onClick={() => toggleRoom(room.code)}
            >
                {isSelected ? '✓ Đã chọn' : 'Chọn'}
            </button>
        );
    };

    return (
        <PickerModal
            title="Thêm phòng vào đơn"
            subtitle="Chọn một hoặc nhiều phòng còn trống."
            searchLabel="Tìm phòng"
            searchPlaceholder="Tìm theo tên hoặc mã phòng..."
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterOptions={roomTypes}
            selectedFilter={selectedType}
            onFilterChange={setSelectedType}
            selectedCount={selectedCodes.length}
            countUnit="phòng"
            emptyMessage={loading ? 'Đang tải danh sách phòng...' : error || 'Không tìm thấy phòng phù hợp.'}
            onConfirm={handleConfirm}
            onClose={onClose}
        >
            {filteredRooms.map((room) => (
                <article
                    key={room.code}
                    className={`picker-item ${selectedCodes.includes(room.code) ? 'selected' : ''} ${room.isAvailable ? '' : 'unavailable'}`}
                >
                    <div className="picker-thumb">
                        <img src={room.image} alt={room.name} />
                        <span>{room.code.replace('Phòng ', '')}</span>
                    </div>

                    <div className="picker-info">
                        <span className="picker-category">{room.category}</span>
                        <h3>{room.name}</h3>
                        <p>{room.bed}</p>
                    </div>

                    <div className="picker-side">
                        <div className="picker-price">
                            <strong>{room.price}</strong>
                            <span>/ đêm</span>
                        </div>
                        {renderRoomAction(room)}
                    </div>
                </article>
            ))}
        </PickerModal>
    );
};

export default RoomPickerModal;
