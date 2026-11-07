// Dữ liệu mẫu theo đúng model RoomType, Floor, Room, RoomImage và data.sql của backend.
// Backend chưa có API phòng dùng được, sau này thay bằng dữ liệu từ API.
const image = (photoId) =>
    `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1000&q=80`;

export const roomTypes = [
    {
        id: 1,
        typeName: 'Standard',
        maxCapacity: 2,
        basePriceOfRoomType: 1950000,
        areaM2: 40,
        bedInfo: '1 Giường Queen Size',
        images: [
            image('1611892440504-42a792e24d32'),
            image('1631049307264-da0ec9d70304'),
            image('1595576508898-0ad5c879a061'),
        ],
    },
    {
        id: 2,
        typeName: 'Deluxe',
        maxCapacity: 2,
        basePriceOfRoomType: 2800000,
        areaM2: 52,
        bedInfo: '1 Giường King Size',
        images: [
            image('1618773928121-c32242e63f39'),
            image('1590490360182-c33d57733427'),
            image('1520250497591-112f2f40a3f4'),
        ],
    },
    {
        id: 3,
        typeName: 'Superior',
        maxCapacity: 2,
        basePriceOfRoomType: 2400000,
        areaM2: 48,
        bedInfo: '1 Giường King Size',
        images: [
            image('1560185893-a55cbc8c57e8'),
            image('1578683010236-d716f9a3f461'),
            image('1582719508461-905c673771fd'),
        ],
    },
    {
        id: 4,
        typeName: 'Suite',
        maxCapacity: 4,
        basePriceOfRoomType: 4500000,
        areaM2: 75,
        bedInfo: '1 Giường King Size và sofa bed',
        images: [
            image('1566665797739-1674de7a421a'),
            image('1578683010236-d716f9a3f461'),
            image('1600585154340-be6161a56a0c'),
        ],
    },
    {
        id: 5,
        typeName: 'Penthouse',
        maxCapacity: 4,
        basePriceOfRoomType: 8500000,
        areaM2: 140,
        bedInfo: '1 Giường King Size và phòng khách riêng',
        images: [
            image('1600585154340-be6161a56a0c'),
            image('1618773928121-c32242e63f39'),
            image('1613490493576-7fde63acd811'),
        ],
    },
];

// floorNumber 0 là Lối Vào và 5 là Sky Bar, hai không gian chung không có phòng nghỉ
export const floors = [
    { id: 1, floorNumber: 0, zoneId: 1, label: 'Lối Vào' },
    { id: 2, floorNumber: 1, zoneId: 1, label: 'Tầng 1' },
    { id: 3, floorNumber: 2, zoneId: 1, label: 'Tầng 2' },
    { id: 4, floorNumber: 3, zoneId: 1, label: 'Tầng 3' },
    { id: 5, floorNumber: 4, zoneId: 1, label: 'Tầng 4' },
    { id: 6, floorNumber: 5, zoneId: 1, label: 'Sky Bar' },
];

export const rawRooms = [
    { id: 1, roomNumber: 'S101', roomName: 'Standard Garden Oasis S101', description: 'Ấm cúng, tiện nghi và giá cả hợp lý. Chỉ vài bước chân là ra tới khu bể bơi chính của khu nghỉ dưỡng.', basePrice: 1950000, status: 'AVAILABLE', floorId: 2, roomTypeId: 1 },
    { id: 2, roomNumber: 'S102', roomName: 'Standard Garden Oasis S102', description: 'Không gian yên tĩnh hòa mình vào mảng xanh của rừng cây thơ mộng.', basePrice: 1950000, status: 'AVAILABLE', floorId: 2, roomTypeId: 1 },
    { id: 3, roomNumber: 'S103', roomName: 'Superior Pool Access S103', description: 'Đặc quyền bước từ hiên phòng ra làn nước mát lạnh của hồ bơi bất kỳ lúc nào.', basePrice: 2400000, status: 'UNAVAILABLE', floorId: 2, roomTypeId: 3 },
    { id: 4, roomNumber: 'S104', roomName: 'Standard Garden View S104', description: 'Phòng tiêu chuẩn ấm cúng mang lại cảm giác dễ chịu tuyệt đối.', basePrice: 1950000, status: 'AVAILABLE', floorId: 2, roomTypeId: 1 },
    { id: 5, roomNumber: 'D201', roomName: 'Deluxe Ocean View D201', description: 'Ban công riêng hướng biển, đón trọn gió và ánh bình minh mỗi sớm mai.', basePrice: 2800000, status: 'AVAILABLE', floorId: 3, roomTypeId: 2 },
    { id: 6, roomNumber: 'D202', roomName: 'Deluxe Ocean View D202', description: 'Cửa kính tràn viền mở ra tầm nhìn biển khoáng đạt.', basePrice: 2800000, status: 'AVAILABLE', floorId: 3, roomTypeId: 2 },
    { id: 13, roomNumber: 'D203', roomName: 'Deluxe Ocean View D203', description: 'Thiết kế tối giản với gỗ ấm, đá cẩm thạch và ánh sáng tự nhiên.', basePrice: 2800000, status: 'AVAILABLE', floorId: 3, roomTypeId: 2 },
    { id: 14, roomNumber: 'D204', roomName: 'Deluxe Ocean View D204', description: 'Góc nhìn trực diện biển Bãi Dài từ ban công riêng.', basePrice: 2800000, status: 'AVAILABLE', floorId: 3, roomTypeId: 2 },
    { id: 9, roomNumber: 'E301', roomName: 'VIP Executive Suite E301', description: 'Suite rộng rãi có phòng khách riêng, phù hợp cho gia đình và khách công tác.', basePrice: 4500000, status: 'AVAILABLE', floorId: 4, roomTypeId: 4 },
    { id: 10, roomNumber: 'E302', roomName: 'VIP Executive Suite E302', description: 'Không gian làm việc riêng và tầm nhìn thoáng đãng ra vịnh biển.', basePrice: 4500000, status: 'AVAILABLE', floorId: 4, roomTypeId: 4 },
    { id: 11, roomNumber: 'E303', roomName: 'VIP Executive Suite E303', description: 'Nội thất sang trọng cùng góc thư giãn riêng bên cửa sổ lớn.', basePrice: 4500000, status: 'AVAILABLE', floorId: 4, roomTypeId: 4 },
    { id: 12, roomNumber: 'E304', roomName: 'VIP Executive Suite E304', description: 'Suite yên tĩnh ở góc tòa nhà với ánh sáng tự nhiên suốt ngày.', basePrice: 4500000, status: 'AVAILABLE', floorId: 4, roomTypeId: 4 },
    { id: 7, roomNumber: 'P401', roomName: 'Penthouse Hoàng Gia P401', description: 'Căn penthouse hướng biển với phòng khách riêng và tầm nhìn toàn cảnh.', basePrice: 8500000, status: 'AVAILABLE', floorId: 5, roomTypeId: 5 },
    { id: 8, roomNumber: 'P402', roomName: 'Penthouse Hoàng Gia P402', description: 'Căn penthouse trên tầng cao nhất, sang trọng và riêng tư tuyệt đối.', basePrice: 8500000, status: 'AVAILABLE', floorId: 5, roomTypeId: 5 },
];

const roomStatusLabels = {
    AVAILABLE: 'Sẵn sàng',
    MAINTENANCE: 'Đang bảo trì',
    UNAVAILABLE: 'Tạm ngưng',
};

// Xoay thứ tự ảnh của loại phòng để các phòng cùng loại không trùng ảnh chính
export const getRoomImages = (room) => {
    const { images } = roomTypes.find((item) => item.id === room.roomTypeId);
    const start = room.id % images.length;
    return [...images.slice(start), ...images.slice(0, start)];
};

// Thêm các trường hiển thị được tính từ dữ liệu model, dùng chung cho mọi màn hình
export const roomsList = rawRooms.map((room) => {
    const type = roomTypes.find((item) => item.id === room.roomTypeId);
    const floor = floors.find((item) => item.id === room.floorId);
    const images = getRoomImages(room);

    return {
        ...room,
        code: `Phòng ${room.roomNumber}`,
        isAvailable: room.status === 'AVAILABLE',
        statusLabel: roomStatusLabels[room.status],
        price: `${room.basePrice.toLocaleString('vi-VN')} ₫`,
        category: `${type.typeName.toUpperCase()} • ${type.areaM2} M²`,
        name: room.roomName,
        desc: room.description,
        bed: type.bedInfo,
        typeName: type.typeName,
        maxCapacity: type.maxCapacity,
        areaM2: type.areaM2,
        floorLabel: floor.label,
        zoneName: 'Khu Lưu Trú',
        images,
        image: images[0],
    };
});

export const findRoom = (id) => roomsList.find((room) => room.id === Number(id));
