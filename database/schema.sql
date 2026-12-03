-- LubakiHotel / ResortBookingMockDB schema
-- Extracted from the user's existing SQL file.

CREATE DATABASE IF NOT EXISTS ResortBookingMockDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ResortBookingMockDB;

CREATE TABLE IF NOT EXISTS `Accounts` (
        accountID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        userName VARCHAR(100) NOT NULL,
        passWord VARCHAR(255) NOT NULL,
        role VARCHAR(30) NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
        firstName VARCHAR(100) NULL,
        lastName VARCHAR(100) NULL,
        phone VARCHAR(30) NULL,
        email VARCHAR(255) NULL,
        dateBorn DATE NULL,
        gender VARCHAR(20) NULL,
        avatarUrl VARCHAR(255) NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT UQ_Accounts_userName UNIQUE (userName),
        CONSTRAINT UQ_Accounts_email UNIQUE (email)
    );


CREATE TABLE IF NOT EXISTS `Zones` (
        zoneID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        zoneName VARCHAR(150) NOT NULL,
        zoneDescription LONGTEXT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
        badge VARCHAR(100) NULL,
        subtitle VARCHAR(255) NULL,
        serviceHours VARCHAR(100) NULL,
        capacityInfo VARCHAR(100) NULL,
        galleryCaption VARCHAR(150) NULL
    );


CREATE TABLE IF NOT EXISTS `Floors` (
        floorID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        floorNumber INT NOT NULL,
        zoneID INT NOT NULL,
        CONSTRAINT FK_Floors_Zones FOREIGN KEY (zoneID) REFERENCES Zones(zoneID),
        CONSTRAINT UQ_Floors_zone_floor UNIQUE (zoneID, floorNumber)
    );


CREATE TABLE IF NOT EXISTS `RoomTypes` (
        roomTypeID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        typeName VARCHAR(100) NOT NULL,
        maxCapacity INT NOT NULL,
        basePriceOfRoomType DECIMAL(12,2) NOT NULL,
        areaM2 INT NULL,
        bedInfo VARCHAR(150) NULL,
        CONSTRAINT CK_RoomTypes_capacity CHECK (maxCapacity > 0),
        CONSTRAINT CK_RoomTypes_price CHECK (basePriceOfRoomType >= 0)
    );


CREATE TABLE IF NOT EXISTS `Rooms` (
        roomID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        roomNumber VARCHAR(20) NOT NULL,
        roomName VARCHAR(150) NULL,
        description LONGTEXT NULL,
        basePrice DECIMAL(12,2) NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
        floorID INT NOT NULL,
        roomTypeID INT NOT NULL,
        CONSTRAINT FK_Rooms_Floors FOREIGN KEY (floorID) REFERENCES Floors(floorID),
        CONSTRAINT FK_Rooms_RoomTypes FOREIGN KEY (roomTypeID) REFERENCES RoomTypes(roomTypeID),
        CONSTRAINT UQ_Rooms_roomNumber UNIQUE (roomNumber),
        CONSTRAINT CK_Rooms_basePrice CHECK (basePrice >= 0)
    );


CREATE TABLE IF NOT EXISTS `RoomImages` (
        imageID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        imgUrl VARCHAR(1000) NOT NULL,
        roomID INT NOT NULL,
        CONSTRAINT FK_RoomImages_Rooms FOREIGN KEY (roomID) REFERENCES Rooms(roomID)
    );


CREATE TABLE IF NOT EXISTS `ZoneAmenities` (
        zoneAmenityID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        amenityName VARCHAR(255) NOT NULL,
        zoneID INT NOT NULL,
        CONSTRAINT FK_ZoneAmenities_Zones FOREIGN KEY (zoneID) REFERENCES Zones(zoneID)
    );


CREATE TABLE IF NOT EXISTS `ZoneImgs` (
        zoneImgID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        imgUrl VARCHAR(1000) NOT NULL,
        zoneID INT NOT NULL,
        CONSTRAINT FK_ZoneImgs_Zones FOREIGN KEY (zoneID) REFERENCES Zones(zoneID)
    );


CREATE TABLE IF NOT EXISTS `Vouchers` (
        voucherID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        voucherCode VARCHAR(50) NOT NULL,
        discountPercent DECIMAL(5,2) NOT NULL,
        maxDiscountValue DECIMAL(12,2) NULL,
        minValueOfBooking DECIMAL(12,2) NOT NULL DEFAULT 0,
        startAt DATETIME NOT NULL,
        endAt DATETIME NOT NULL,
        usageLimit INT NULL,
        usageCount INT NOT NULL DEFAULT 0,
        status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT UQ_Vouchers_code UNIQUE (voucherCode),
        CONSTRAINT CK_Vouchers_discount CHECK (discountPercent >= 0 AND discountPercent <= 100),
        CONSTRAINT CK_Vouchers_dates CHECK (endAt >= startAt),
        CONSTRAINT CK_Vouchers_usage CHECK (usageCount >= 0 AND (usageLimit IS NULL OR usageLimit >= 0))
    );


CREATE TABLE IF NOT EXISTS `PromotionalProgramImages` (
        promotionalProgramImgID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        imgUrl VARCHAR(1000) NOT NULL,
        voucherID INT NOT NULL,
        CONSTRAINT FK_PromotionalProgramImages_Vouchers FOREIGN KEY (voucherID) REFERENCES Vouchers(voucherID)
    );


CREATE TABLE IF NOT EXISTS `Conversations` (
        conversationID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        status VARCHAR(30) NOT NULL DEFAULT 'WAITING_FOR_REPLY',
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        customerID INT NOT NULL,
        managerID INT NULL,
        bookingID INT NULL,
        CONSTRAINT FK_Conversations_Customer FOREIGN KEY (customerID) REFERENCES Accounts(accountID),
        CONSTRAINT FK_Conversations_Manager FOREIGN KEY (managerID) REFERENCES Accounts(accountID),
        CONSTRAINT UQ_Conversations_Customer_Booking UNIQUE (customerID, bookingID)
    );


CREATE TABLE IF NOT EXISTS `ChatMessages` (
        messageID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        content LONGTEXT NOT NULL,
        messageType VARCHAR(20) NOT NULL DEFAULT 'TEXT',
        clientMessageId VARCHAR(64) NULL,
        isRead TINYINT(1) NOT NULL DEFAULT 0,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        accountID INT NOT NULL,
        conversationID INT NOT NULL,
        CONSTRAINT UQ_ChatMessages_clientMessageId UNIQUE (clientMessageId),
        CONSTRAINT FK_ChatMessages_Accounts FOREIGN KEY (accountID) REFERENCES Accounts(accountID),
        CONSTRAINT FK_ChatMessages_Conversations FOREIGN KEY (conversationID) REFERENCES Conversations(conversationID)
    );


CREATE TABLE IF NOT EXISTS `Bookings` (
        bookingID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        amountOfRoom INT NOT NULL,
        amountOfPeople INT NOT NULL,
        discountAmount DECIMAL(12,2) NOT NULL DEFAULT 0,
        totalOfBooking DECIMAL(12,2) NOT NULL,
        isModified TINYINT(1) NOT NULL DEFAULT 0,
        status VARCHAR(30) NOT NULL,
        nameOfCustomer VARCHAR(200) NULL,
        phoneOfCustomer VARCHAR(30) NULL,
        emailOfCustomer VARCHAR(255) NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        holdStartedAt DATETIME NULL,          -- UC18: mốc giữ phòng khi thanh toán lại đơn hết hạn
        accountID INT NOT NULL,
        voucherID INT NULL,
        CONSTRAINT FK_Bookings_Accounts FOREIGN KEY (accountID) REFERENCES Accounts(accountID),
        CONSTRAINT FK_Bookings_Vouchers FOREIGN KEY (voucherID) REFERENCES Vouchers(voucherID),
        CONSTRAINT CK_Bookings_counts CHECK (amountOfRoom > 0 AND amountOfPeople > 0),
        CONSTRAINT CK_Bookings_amounts CHECK (discountAmount >= 0 AND totalOfBooking >= 0)
    );


CREATE TABLE IF NOT EXISTS `BookingDetails` (
        detailID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        pricePerNight DECIMAL(12,2) NOT NULL,
        numberOfNight INT NOT NULL,
        checkInTime TIME NULL,
        checkOutTime TIME NULL,
        checkInDate DATE NOT NULL,
        checkOutDate DATE NOT NULL,
        roomID INT NOT NULL,
        bookingID INT NOT NULL,
        INDEX IX_BookingDetails_room_dates (roomID, checkInDate, checkOutDate),
        CONSTRAINT FK_BookingDetails_Rooms FOREIGN KEY (roomID) REFERENCES Rooms(roomID),
        CONSTRAINT FK_BookingDetails_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
        CONSTRAINT CK_BookingDetails_price CHECK (pricePerNight >= 0),
        CONSTRAINT CK_BookingDetails_nights CHECK (numberOfNight > 0),
        CONSTRAINT CK_BookingDetails_dates CHECK (checkOutDate > checkInDate)
    );


CREATE TABLE IF NOT EXISTS `Reviews` (
        reviewID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        rating INT NOT NULL,
        comment LONGTEXT NULL,
        createAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME NULL,
        accountID INT NOT NULL,
        bookingDetailID INT NOT NULL,
        CONSTRAINT FK_Reviews_Accounts FOREIGN KEY (accountID) REFERENCES Accounts(accountID),
        CONSTRAINT FK_Reviews_BookingDetails FOREIGN KEY (bookingDetailID) REFERENCES BookingDetails(detailID),
        CONSTRAINT UQ_Reviews_bookingDetail UNIQUE (bookingDetailID),
        CONSTRAINT CK_Reviews_rating CHECK (rating BETWEEN 1 AND 5)
    );

-- Lịch sử sửa đánh giá (UC26): mỗi lần sửa một dòng, lưu nội dung trước và sau khi sửa
CREATE TABLE IF NOT EXISTS `ReviewEditLogs` (
        logID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        reviewID INT NOT NULL,
        accountID INT NOT NULL,
        oldRating INT NOT NULL,
        oldComment LONGTEXT NULL,
        newRating INT NOT NULL,
        newComment LONGTEXT NULL,
        editedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT FK_ReviewEditLogs_Reviews FOREIGN KEY (reviewID) REFERENCES Reviews(reviewID),
        CONSTRAINT FK_ReviewEditLogs_Accounts FOREIGN KEY (accountID) REFERENCES Accounts(accountID)
    );


CREATE TABLE IF NOT EXISTS `TypeOfService` (
        serviceTypeID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        serviceTypeName VARCHAR(100) NOT NULL
    );


CREATE TABLE IF NOT EXISTS `Services` (
        serviceID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        serviceName VARCHAR(150) NOT NULL,
        serviceDescription LONGTEXT NULL,
        imgUrl VARCHAR(255) NULL,
        servicePrice DECIMAL(12,2) NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
        serviceTypeID INT NOT NULL,
        CONSTRAINT FK_Services_TypeOfService FOREIGN KEY (serviceTypeID) REFERENCES TypeOfService(serviceTypeID),
        CONSTRAINT CK_Services_price CHECK (servicePrice >= 0)
    );


CREATE TABLE IF NOT EXISTS `BookingServices` (
        bookingServiceID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        quantity INT NOT NULL DEFAULT 1,
        unitPrice DECIMAL(12,2) NOT NULL,
        bookingID INT NOT NULL,
        serviceID INT NOT NULL,
        CONSTRAINT FK_BookingServices_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
        CONSTRAINT FK_BookingServices_Services FOREIGN KEY (serviceID) REFERENCES Services(serviceID),
        CONSTRAINT CK_BookingServices_quantity CHECK (quantity > 0),
        CONSTRAINT CK_BookingServices_price CHECK (unitPrice >= 0)
    );


CREATE TABLE IF NOT EXISTS `Invoices` (
        invoiceID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        invoiceType VARCHAR(50) NULL,
        taxPercent DECIMAL(5,2) NULL,
        amount DECIMAL(12,2) NOT NULL,
        paymentMethod VARCHAR(50) NULL,
        note LONGTEXT NULL,
        status VARCHAR(30) NOT NULL,
        createAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        payerBankName VARCHAR(100) NULL,
        payerAccountLast4 CHAR(4) NULL,
        payerAccountHolder VARCHAR(150) NULL,
        bookingID INT NOT NULL,
        CONSTRAINT FK_Invoices_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
        CONSTRAINT CK_Invoices_amount CHECK (amount >= 0 OR invoiceType = 'ADJUSTMENT'),
        CONSTRAINT CK_Invoices_tax CHECK (taxPercent IS NULL OR (taxPercent >= 0 AND taxPercent <= 100))
    );


CREATE TABLE IF NOT EXISTS `BookingCancellations` (
        cancellationID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        reason VARCHAR(255) NOT NULL,
        note VARCHAR(500) NULL,
        cancelledAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        penaltyPercent DECIMAL(5,2) NOT NULL,
        penaltyAmount DECIMAL(12,2) NOT NULL,
        paidAmount DECIMAL(12,2) NOT NULL,
        refundAmount DECIMAL(12,2) NOT NULL,
        refundStatus VARCHAR(30) NOT NULL,
        refundedAt DATETIME NULL,
        emailSentAt DATETIME NULL,
        bookingID INT NOT NULL,
        cancelledBy INT NOT NULL,
        CONSTRAINT UQ_BookingCancellations_booking UNIQUE (bookingID),
        CONSTRAINT FK_BookingCancellations_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
        CONSTRAINT FK_BookingCancellations_Accounts FOREIGN KEY (cancelledBy) REFERENCES Accounts(accountID),
        CONSTRAINT CK_BookingCancellations_percent CHECK (penaltyPercent >= 0 AND penaltyPercent <= 100),
        CONSTRAINT CK_BookingCancellations_amounts CHECK (penaltyAmount >= 0 AND paidAmount >= 0 AND refundAmount >= 0)
    );


CREATE TABLE IF NOT EXISTS `TypeOfFees` (
        typeOfFeeID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        typeName VARCHAR(100) NOT NULL
    );


CREATE TABLE IF NOT EXISTS `ExtraFees` (
        feeID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        amountOfFee DECIMAL(12,2) NOT NULL,
        note LONGTEXT NULL,
        typeOfFeeID INT NOT NULL,
        bookingID INT NOT NULL,
        invoiceID INT NULL,
        CONSTRAINT FK_ExtraFees_TypeOfFees FOREIGN KEY (typeOfFeeID) REFERENCES TypeOfFees(typeOfFeeID),
        CONSTRAINT FK_ExtraFees_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
        CONSTRAINT FK_ExtraFees_Invoices FOREIGN KEY (invoiceID) REFERENCES Invoices(invoiceID),
        CONSTRAINT CK_ExtraFees_amount CHECK (amountOfFee >= 0)
    );


CREATE TABLE IF NOT EXISTS `EvidenceImgs` (
        evidenceID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        imgUrl VARCHAR(1000) NOT NULL,
        feeID INT NOT NULL,
        CONSTRAINT FK_EvidenceImgs_ExtraFees FOREIGN KEY (feeID) REFERENCES ExtraFees(feeID)
    );


CREATE TABLE IF NOT EXISTS `ActivityLogs` (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        action VARCHAR(150) NOT NULL,
        target VARCHAR(150) NULL,
        description TEXT NULL,
        beforeData TEXT NULL,
        afterData TEXT NULL,
        performedBy VARCHAR(100) NOT NULL,
        performerId INT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'SUCCESS',
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT CK_ActivityLogs_status CHECK (status IN ('SUCCESS', 'FAILED'))
    );


-- Hộp thoại theo đơn (UC23) và yêu cầu đổi giờ nhận / trả phòng (QTA-03)
ALTER TABLE `Conversations`
    ADD CONSTRAINT FK_Conversations_Bookings FOREIGN KEY IF NOT EXISTS (bookingID) REFERENCES Bookings(bookingID);

CREATE TABLE IF NOT EXISTS `TimeChangeRequests` (
        requestID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        messageID INT NOT NULL,
        bookingDetailID INT NOT NULL,
        type VARCHAR(20) NOT NULL,
        requestedTime TIME NOT NULL,
        reason VARCHAR(200) NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT UQ_TimeChangeRequests_message UNIQUE (messageID),
        CONSTRAINT FK_TimeChangeRequests_ChatMessages FOREIGN KEY (messageID) REFERENCES ChatMessages(messageID),
        CONSTRAINT FK_TimeChangeRequests_BookingDetails FOREIGN KEY (bookingDetailID) REFERENCES BookingDetails(detailID)
    );

-- Thanh toán online VNPay (UC17): mỗi lần khách bấm thanh toán là một giao dịch
CREATE TABLE IF NOT EXISTS `PaymentTransactions` (
    transactionID        INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    txnRef               VARCHAR(50)   NOT NULL,              -- mã giao dịch gửi sang VNPay (vnp_TxnRef), duy nhất
    gateway              VARCHAR(30)   NOT NULL,              -- VNPAY (để sau thêm MOMO...)
    amount               DECIMAL(12,2) NOT NULL,              -- số tiền yêu cầu thanh toán (lấy từ hóa đơn)
    status               VARCHAR(20)   NOT NULL,              -- PENDING / SUCCESS / FAILED
    gatewayTransactionNo VARCHAR(50)   NULL,                  -- mã giao dịch phía VNPay (vnp_TransactionNo)
    bankCode             VARCHAR(30)   NULL,                  -- ngân hàng khách dùng (vnp_BankCode)
    responseCode         VARCHAR(10)   NULL,                  -- mã kết quả VNPay (00 = thành công)
    needsRefund          BOOLEAN       NOT NULL DEFAULT FALSE,-- tiền về khi đơn đã hết hạn / đã hủy -> cần hoàn
    rawData              LONGTEXT      NULL,                  -- toàn bộ tham số VNPay trả về, để đối soát
    createdAt            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paidAt               DATETIME      NULL,
    bookingID            INT NOT NULL,
    invoiceID            INT NOT NULL,
    CONSTRAINT UQ_PaymentTransactions_txnRef UNIQUE (txnRef),
    CONSTRAINT FK_PaymentTransactions_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
    CONSTRAINT FK_PaymentTransactions_Invoices FOREIGN KEY (invoiceID) REFERENCES Invoices(invoiceID),
    CONSTRAINT CK_PaymentTransactions_amount CHECK (amount > 0),
    INDEX IX_PaymentTransactions_booking_status (bookingID, status)
);

-- Thông báo đơn đổi trạng thái cho khách (huy hiệu trên Navbar, mục "Lịch sử đặt phòng").
-- Ghi khi hệ thống / quản lý đổi trạng thái đơn; readAt = NULL là chưa xem, khách mở trang lịch sử thì đánh dấu đã xem.
CREATE TABLE IF NOT EXISTS `BookingNotifications` (
    notificationID INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    bookingID      INT          NOT NULL,
    accountID      INT          NOT NULL,
    fromStatus     VARCHAR(30)  NOT NULL,
    toStatus       VARCHAR(30)  NOT NULL,
    eventType      VARCHAR(30)  NOT NULL,              -- PAYMENT_CONFIRMED / EXPIRED / CANCELLED / STATUS_CHANGED
    createdAt      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    readAt         DATETIME     NULL,
    CONSTRAINT FK_BookingNotifications_Bookings FOREIGN KEY (bookingID) REFERENCES Bookings(bookingID),
    CONSTRAINT FK_BookingNotifications_Accounts FOREIGN KEY (accountID) REFERENCES Accounts(accountID),
    INDEX IX_BookingNotifications_account_read (accountID, readAt)
);
