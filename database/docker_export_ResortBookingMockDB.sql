/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.20-11.8.10-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: ResortBookingMockDB
-- ------------------------------------------------------
-- Server version	11.8.10-MariaDB-ubu2404

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Current Database: `ResortBookingMockDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ResortBookingMockDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `ResortBookingMockDB`;

--
-- Table structure for table `Accounts`
--

DROP TABLE IF EXISTS `Accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Accounts` (
  `accountID` int(11) NOT NULL AUTO_INCREMENT,
  `userName` varchar(100) NOT NULL,
  `passWord` varchar(255) NOT NULL,
  `role` varchar(30) NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'ACTIVE',
  `firstName` varchar(100) DEFAULT NULL,
  `lastName` varchar(100) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `dateBorn` date DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `avatarUrl` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`accountID`),
  UNIQUE KEY `UQ_Accounts_userName` (`userName`),
  UNIQUE KEY `UQ_Accounts_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Accounts`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Accounts` WRITE;
/*!40000 ALTER TABLE `Accounts` DISABLE KEYS */;
INSERT INTO `Accounts` VALUES
(1,'customer1','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Nguyễn','Văn An','0900000001','an.nguyen@lubaki-test.example','1991-02-04','MALE',NULL,'2026-01-19 09:00:00'),
(2,'customer2','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Trần','Thị Bình','0900000002','binh.tran@lubaki-test.example','1992-03-07','FEMALE',NULL,'2026-01-28 09:00:00'),
(3,'customer3','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Lê','Quốc Cường','0900000003','cuong.le@lubaki-test.example','1993-04-10','MALE',NULL,'2026-02-06 09:00:00'),
(4,'customer4','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Hoàng','Mỹ Duyên','0900000004','duyen.hoang@lubaki-test.example','1994-05-13','FEMALE',NULL,'2026-02-15 09:00:00'),
(5,'customer5','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Vũ','Đức Em','0900000005','em.vu@lubaki-test.example','1995-06-16','MALE',NULL,'2026-02-24 09:00:00'),
(6,'customer6','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Bùi','Thanh Giang','0900000006','giang.bui@lubaki-test.example','1996-07-19','FEMALE',NULL,'2026-03-05 09:00:00'),
(7,'customer7','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Đặng','Hải Long','0900000007','long.dang@lubaki-test.example','1997-08-22','MALE',NULL,'2026-03-14 09:00:00'),
(8,'customer8','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Ngô','Thu Trang','0900000008','trang.ngo@lubaki-test.example','1998-09-25','FEMALE',NULL,'2026-03-23 09:00:00'),
(9,'customer9','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Dương','Tuấn Kiệt','0900000009','kiet.duong@lubaki-test.example','1999-10-01','MALE',NULL,'2026-04-01 09:00:00'),
(10,'customer10','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Lý','Bảo Ngọc','0900000010','ngoc.ly@lubaki-test.example','2000-11-04','FEMALE',NULL,'2026-04-10 09:00:00'),
(11,'customer11','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Phan','Gia Huy','0900000011','huy.phan@lubaki-test.example','2001-12-07','MALE',NULL,'2026-04-19 09:00:00'),
(12,'customer12','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Trịnh','Khánh Linh','0900000012','linh.trinh@lubaki-test.example','1990-01-10','FEMALE',NULL,'2026-04-28 09:00:00'),
(13,'customer13','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Mai','Quang Vinh','0900000013','vinh.mai@lubaki-test.example','1991-02-13','MALE',NULL,'2026-05-07 09:00:00'),
(14,'customer14','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Tô','Phương Thảo','0900000014','thao.to@lubaki-test.example','1992-03-16','FEMALE',NULL,'2026-05-16 09:00:00'),
(15,'customer15','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Hồ','Minh Tâm','0900000015','tam.ho@lubaki-test.example','1993-04-19','MALE',NULL,'2026-05-25 09:00:00'),
(16,'customer16','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Châu','Ngọc Hân','0900000016','han.chau@lubaki-test.example','1994-05-22','FEMALE',NULL,'2026-06-03 09:00:00'),
(17,'customer17','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','BANNED','Lâm','Hoàng Phúc','0900000017','phuc.lam@lubaki-test.example','1995-06-25','MALE',NULL,'2026-06-12 09:00:00'),
(18,'manager1','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','MANAGER','ACTIVE','Đặng','Thu Hà','0910000001','manager1@lubaki.vn','1987-03-11','FEMALE',NULL,'2026-01-01 08:00:00'),
(19,'manager2','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','MANAGER','ACTIVE','Đỗ','Minh Khoa','0910000002','manager2@lubaki.vn','1989-06-12','MALE',NULL,'2026-01-02 08:00:00'),
(20,'manager3','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','MANAGER','ACTIVE','Huỳnh','Ngọc Lan','0910000003','manager3@lubaki.vn','1991-09-13','FEMALE',NULL,'2026-01-03 08:00:00'),
(21,'customer18','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Phạm','Minh Quân','0912345601','quan.pham@lubaki-test.example','1988-04-12','MALE',NULL,'2025-01-05 09:15:00'),
(22,'customer19','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Nguyễn','Thị Mai','0912345602','mai.nguyen@lubaki-test.example','1993-08-21','FEMALE',NULL,'2025-02-10 10:30:00'),
(23,'customer20','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Trần','Hoàng Nam','0987654303','nam.tran@lubaki-test.example','1990-11-03','MALE',NULL,'2025-03-14 14:20:00'),
(24,'customer21','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Lê','Ngọc Ánh','0987654304','anh.le@lubaki-test.example','1995-01-19','FEMALE',NULL,'2025-04-02 08:45:00'),
(25,'customer22','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Võ','Thành Đạt','0934567805','dat.vo@lubaki-test.example','1986-07-28','MALE',NULL,'2025-05-18 16:10:00'),
(26,'customer23','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Đinh','Thùy Dung','0934567806','dung.dinh@lubaki-test.example','1997-09-14','FEMALE',NULL,'2025-06-22 11:05:00'),
(27,'customer24','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Bùi','Anh Tuấn','0367891207','tuan.bui@lubaki-test.example','1991-12-09','MALE',NULL,'2025-07-08 15:40:00'),
(28,'customer25','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Đoàn','Khánh Vy','0367891208','vy.doan@lubaki-test.example','1998-03-25','FEMALE',NULL,'2025-08-19 09:50:00'),
(29,'customer26','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Huỳnh','Gia Bảo','0778912309','bao.huynh@lubaki-test.example','1989-06-06','MALE',NULL,'2025-09-11 13:25:00'),
(30,'customer27','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Trương','Hồng Nhung','0778912310','nhung.truong@lubaki-test.example','1994-10-30','FEMALE',NULL,'2025-10-15 17:00:00'),
(31,'customer28','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Phan','Quốc Trung','0865432111','trung.phan@lubaki-test.example','1992-02-17','MALE',NULL,'2026-01-04 10:15:00'),
(32,'customer29','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Ngô','Thanh Huyền','0865432112','huyen.ngo@lubaki-test.example','1996-05-23','FEMALE',NULL,'2026-02-12 11:40:00'),
(33,'customer30','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Lý','Nhật Minh','0908765413','minh.ly@lubaki-test.example','1985-08-08','MALE',NULL,'2026-06-08 09:20:00'),
(34,'customer31','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','ACTIVE','Vũ','Lan Phương','0908765414','phuong.vu@lubaki-test.example','1999-11-11','FEMALE',NULL,'2026-09-20 14:55:00'),
(35,'customer32','$2a$10$9kkSKOANyMNwqYutjVu29uVMSdBTSaWfILohrsegAPxN5GJDQfbMa','CUSTOMER','INACTIVE','Đặng','Hữu Phước','0919876515','phuoc.dang@lubaki-test.example','1993-04-01','MALE',NULL,'2026-10-25 16:30:00');
/*!40000 ALTER TABLE `Accounts` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ActivityLogs`
--

DROP TABLE IF EXISTS `ActivityLogs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ActivityLogs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `action` varchar(150) NOT NULL,
  `target` varchar(150) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `beforeData` text DEFAULT NULL,
  `afterData` text DEFAULT NULL,
  `performedBy` varchar(100) NOT NULL,
  `performerId` int(11) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'SUCCESS',
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  CONSTRAINT `CK_ActivityLogs_status` CHECK (`status` in ('SUCCESS','FAILED'))
) ENGINE=InnoDB AUTO_INCREMENT=128 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ActivityLogs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ActivityLogs` WRITE;
/*!40000 ALTER TABLE `ActivityLogs` DISABLE KEYS */;
INSERT INTO `ActivityLogs` VALUES
(1,'Tạo voucher','Voucher WELCOME10','Giảm 10%, tối đa 500,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-01-01 08:00:00'),
(2,'Tạo khu vực','Khu Lưu Trú','Khởi tạo khu Grand Tower gồm sảnh, 4 tầng phòng và Sky Bar',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-01-05 09:00:00'),
(3,'Tạo loại phòng','12 loại phòng','Tạo 12 loại phòng Standard/VIP/Luxury/President',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-01-05 09:30:00'),
(4,'Tạo phòng','Tầng 1','Thêm 15 phòng Standard tại tầng 1',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-01-06 09:00:00'),
(5,'Tạo phòng','Tầng 2','Thêm 15 phòng VIP tại tầng 2',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-01-06 10:00:00'),
(6,'Tạo phòng','Tầng 3','Thêm 10 phòng Luxury tại tầng 3',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-01-06 11:00:00'),
(7,'Tạo phòng','Tầng 4','Thêm 5 phòng President tại tầng 4',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-01-06 12:00:00'),
(8,'Tạo phòng','Phòng 116','Thêm phòng trùng số phòng đã tồn tại',NULL,NULL,'Đỗ Minh Khoa',NULL,'FAILED','2026-01-06 14:10:00'),
(9,'Tạo dịch vụ','30 dịch vụ','Thêm 30 dịch vụ thuộc 6 loại dịch vụ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-01-08 10:00:00'),
(10,'Tạo loại phí','3 loại phí','ROOM_CHANGE_FEE, SERVICE_FEE, DAMAGE_COMPENSATION_FEE',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-01-09 09:00:00'),
(11,'Cập nhật ảnh phòng','Phòng 401','Thay ảnh đại diện phòng President',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-02-14 13:00:00'),
(12,'Tạo voucher','Voucher FLASH30','Giảm 30%, tối đa 1,000,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-02-25 08:00:00'),
(13,'Vô hiệu hóa voucher','Voucher FLASH30','Chuyển voucher sang DISABLED do vượt ngân sách khuyến mãi',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-03-05 08:00:00'),
(14,'Xóa dịch vụ','Karaoke phòng VIP','Xóa dịch vụ không còn khai thác',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-04-12 11:20:00'),
(15,'Tạo voucher','Voucher SUMMER15','Giảm 15%, tối đa 800,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-04-20 08:00:00'),
(16,'Xác nhận đặt phòng','Đơn #1','Xác nhận đơn của khách Nguyễn Văn An',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-04-23 19:45:00'),
(17,'Thêm phí phát sinh','Đơn #1','Gọi room service lúc nửa đêm - 320,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-05-15 11:30:00'),
(18,'Xác nhận đặt phòng','Đơn #2','Xác nhận đơn của khách Trần Thị Bình',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-05-21 14:45:00'),
(19,'Xác nhận đặt phòng','Đơn #3','Xác nhận đơn của khách Lê Quốc Cường',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-05-29 19:15:00'),
(20,'Cập nhật giá dịch vụ','Buffet sáng hải sản','Điều chỉnh giá theo mùa cao điểm',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-06-01 09:15:00'),
(21,'Thêm phí phát sinh','Đơn #2','Làm hỏng điều khiển TV - 300,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-06-05 11:30:00'),
(22,'Thêm phí phát sinh','Đơn #3','Làm bẩn thảm phòng khách, cần giặt chuyên dụng - 800,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-06-24 11:30:00'),
(23,'Xóa phí phát sinh','Đơn #3','Xóa phí đã được thanh toán ở hóa đơn khác',NULL,NULL,'Đỗ Minh Khoa',NULL,'FAILED','2026-06-25 10:00:00'),
(24,'Xác nhận đặt phòng','Đơn #4','Xác nhận đơn của khách Hoàng Mỹ Duyên',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-06-27 20:00:00'),
(25,'Xác nhận đặt phòng','Đơn #5','Xác nhận đơn của khách Vũ Đức Em',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-06-30 23:15:00'),
(26,'Thêm phí phát sinh','Đơn #4','Sử dụng thêm minibar ngoài gói - 250,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-07-07 11:30:00'),
(27,'Thêm phí phát sinh','Đơn #5','Gọi room service lúc nửa đêm - 320,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-07-21 11:30:00'),
(28,'Xác nhận đặt phòng','Đơn #6','Xác nhận đơn của khách Nguyễn Văn An',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-07-23 20:30:00'),
(29,'Xác nhận đặt phòng','Đơn #7','Xác nhận đơn của khách Trần Thị Bình',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-07-26 19:15:00'),
(30,'Thêm phí phát sinh','Đơn #6','Gọi room service lúc nửa đêm - 320,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-08-04 11:30:00'),
(31,'Xác nhận đặt phòng','Đơn #8','Xác nhận đơn của khách Lê Quốc Cường',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-08-15 23:30:00'),
(32,'Thêm phí phát sinh','Đơn #7','Làm hỏng điều khiển TV - 300,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-08-20 11:30:00'),
(33,'Tạo voucher','Voucher AUTUMN20','Giảm 20%, tối đa 1,500,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-08-25 08:00:00'),
(34,'Thêm phí phát sinh','Đơn #8','Làm vỡ ly thủy tinh trong phòng - 150,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-09-10 11:30:00'),
(35,'Xác nhận đặt phòng','Đơn #9','Xác nhận đơn của khách Hoàng Mỹ Duyên',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-09-17 21:15:00'),
(36,'Xác nhận đặt phòng','Đơn #10','Xác nhận đơn của khách Vũ Đức Em',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-09-26 17:45:00'),
(37,'Khóa tài khoản','customer17','Khóa tài khoản do vi phạm chính sách đặt phòng',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-09-30 17:00:00'),
(38,'Cập nhật dịch vụ','Mô tô nước Jet-ski 30 phút','Chuyển trạng thái sang OUT_OF_SERVICE do bảo trì sân',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-10-01 08:30:00'),
(39,'Cập nhật dịch vụ','Valet Parking qua đêm','Ngừng cung cấp dịch vụ, chuyển sang INACTIVE',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-10-03 16:00:00'),
(40,'Cập nhật phòng','Phòng 115','Chuyển trạng thái sang OUT_OF_SERVICE do sửa chữa điều hòa',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-10-10 10:00:00'),
(41,'Cập nhật phòng','Phòng 215','Tạm ngừng khai thác, chuyển sang INACTIVE',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-10-12 15:30:00'),
(42,'Cập nhật phòng','Phòng 310','Chuyển trạng thái sang OUT_OF_SERVICE do thấm nước trần',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-10-18 09:45:00'),
(43,'Từ chối đặt phòng','Đơn #12','Từ chối do khách không cung cấp đủ thông tin',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-10-18 21:30:00'),
(44,'Xác nhận đặt phòng','Đơn #13','Xác nhận đơn của khách Lê Quốc Cường',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-10-22 17:30:00'),
(45,'Xác nhận đặt phòng','Đơn #14','Xác nhận đơn của khách Hoàng Mỹ Duyên',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-10-31 17:15:00'),
(46,'Tạo voucher','Voucher TET2027','Giảm 25%, tối đa 2,000,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-01 08:00:00'),
(47,'Hoàn tiền hủy phòng','Đơn #15','Hoàn 13,446,000đ cho khách Vũ Đức Em do hủy sớm trước 10 ngày',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-07 15:00:00'),
(48,'Thêm phí phát sinh','Đơn #13','Làm hỏng điều khiển TV - 300,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-08 11:30:00'),
(49,'Thêm phí phát sinh','Đơn #14','Gọi room service lúc nửa đêm - 320,000đ',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-08 11:30:00'),
(50,'Xác nhận đặt phòng','Đơn #16','Xác nhận đơn của khách Nguyễn Văn An',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-01 12:15:00'),
(51,'Xác nhận đặt phòng','Đơn #17','Xác nhận đơn của khách Trần Thị Bình',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-11-02 17:00:00'),
(52,'Xác nhận đặt phòng','Đơn #18','Xác nhận đơn của khách Lê Quốc Cường',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-03 10:45:00'),
(53,'Xác nhận đặt phòng','Đơn #21','Xác nhận đơn của khách Phạm Minh Quân',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-01-08 11:15:00'),
(54,'Thêm phí phát sinh','Đơn #21','Gọi minibar và cà phê sáng - 250,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-01-17 11:45:00'),
(55,'Xác nhận đặt phòng','Đơn #22','Xác nhận đơn của khách Nguyễn Thị Mai',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-01-20 15:30:00'),
(56,'Xác nhận đặt phòng','Đơn #23','Xác nhận đơn của khách Trần Hoàng Nam',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-02-05 10:20:00'),
(57,'Thêm phí phát sinh','Đơn #23','Làm vỡ ly rượu vang trong phòng - 350,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-02-15 11:30:00'),
(58,'Xác nhận đặt phòng','Đơn #24','Xác nhận đơn của khách Lê Ngọc Ánh',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-03-04 17:00:00'),
(59,'Hủy đặt phòng','Đơn #25','Thay đổi lịch công tác đột xuất - giữ phí phạt 2,916,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2025-03-20 09:15:00'),
(60,'Xác nhận đặt phòng','Đơn #26','Xác nhận đơn của khách Đinh Thùy Dung',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-04-06 14:10:00'),
(61,'Thêm phí phát sinh','Đơn #26','Phục vụ bữa khuya tại phòng - 420,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-04-15 11:50:00'),
(62,'Xác nhận đặt phòng','Đơn #27','Xác nhận đơn của khách Bùi Anh Tuấn',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-05-03 16:40:00'),
(63,'Xác nhận đặt phòng','Đơn #28','Xác nhận đơn của khách Đoàn Khánh Vy',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-06-08 11:25:00'),
(64,'Thêm phí phát sinh','Đơn #28','Làm hỏng ấm siêu tốc trong phòng - 500,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-06-18 11:40:00'),
(65,'Xác nhận đặt phòng','Đơn #29','Xác nhận đơn của khách Huỳnh Gia Bảo',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-07-02 19:10:00'),
(66,'Ghi nhận không đến','Đơn #30','Khách không đến nhận phòng (No-show) - giữ phí phạt 3,240,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2025-07-24 19:00:00'),
(67,'Xác nhận đặt phòng','Đơn #31','Xác nhận đơn của khách Phạm Minh Quân',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-08-05 12:20:00'),
(68,'Thêm phí phát sinh','Đơn #31','Sử dụng thêm minibar ngoài gói - 280,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-08-14 11:30:00'),
(69,'Xác nhận đặt phòng','Đơn #32','Xác nhận đơn của khách Nguyễn Thị Mai',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-09-07 15:00:00'),
(70,'Xác nhận đặt phòng','Đơn #33','Xác nhận đơn của khách Trần Hoàng Nam',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-10-04 10:45:00'),
(71,'Thêm phí phát sinh','Đơn #33','Giặt ủi nhanh theo yêu cầu - 300,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-10-13 11:20:00'),
(72,'Xác nhận đặt phòng','Đơn #34','Xác nhận đơn của khách Lê Ngọc Ánh',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-11-02 17:20:00'),
(73,'Hủy đặt phòng','Đơn #35','Hủy sát giờ nhận phòng do kẹt chuyến bay - giữ phí phạt 2,970,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2025-11-21 15:00:00'),
(74,'Xác nhận đặt phòng','Đơn #36','Xác nhận đơn của khách Võ Thành Đạt',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-11-28 10:30:00'),
(75,'Thêm phí phát sinh','Đơn #36','Phụ thu trả phòng trễ 2 giờ - 450,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-12-03 13:30:00'),
(76,'Xác nhận đặt phòng','Đơn #37','Xác nhận đơn của khách Bùi Anh Tuấn',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-12-10 15:50:00'),
(77,'Xác nhận đặt phòng','Đơn #38','Xác nhận đơn của khách Đoàn Khánh Vy',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2025-12-20 12:10:00'),
(78,'Thêm phí phát sinh','Đơn #38','Làm bẩn rèm cửa sổ phòng khách - 600,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2025-12-30 11:45:00'),
(79,'Xác nhận đặt phòng','Đơn #39','Xác nhận đơn của khách Phan Quốc Trung',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-01-05 11:00:00'),
(80,'Thêm phí phát sinh','Đơn #39','Sử dụng thêm đồ uống minibar - 240,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-01-12 11:30:00'),
(81,'Xác nhận đặt phòng','Đơn #40','Xác nhận đơn của khách Huỳnh Gia Bảo',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-01-16 16:20:00'),
(82,'Xác nhận đặt phòng','Đơn #41','Xác nhận đơn của khách Ngô Thanh Huyền',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-02-01 10:40:00'),
(83,'Hủy đặt phòng','Đơn #42','Thay đổi lịch trình cá nhân cận ngày - giữ phí phạt 1,944,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-02-14 10:00:00'),
(84,'Xác nhận đặt phòng','Đơn #43','Xác nhận đơn của khách Bùi Thanh Giang',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-02-14 15:30:00'),
(85,'Thêm phí phát sinh','Đơn #43','Phục vụ ăn sáng tại phòng - 300,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-02-21 11:20:00'),
(86,'Xác nhận đặt phòng','Đơn #44','Xác nhận đơn của khách Đặng Hải Long',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-03-02 09:50:00'),
(87,'Xác nhận đặt phòng','Đơn #45','Xác nhận đơn của khách Ngô Thu Trang',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-03-18 17:45:00'),
(88,'Thêm phí phát sinh','Đơn #45','Làm trầy bàn gỗ trang điểm - 400,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-03-26 11:40:00'),
(89,'Xác nhận đặt phòng','Đơn #46','Xác nhận đơn của khách Dương Tuấn Kiệt',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-04-09 14:20:00'),
(90,'Thêm phí phát sinh','Đơn #46','Đặt thêm giường phụ cho trẻ em - 350,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-04-18 11:30:00'),
(91,'Hủy đặt phòng','Đơn #47','Khách hủy gấp trước 1 ngày - giữ phí phạt 2,970,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-06-15 14:20:00'),
(92,'Ghi nhận không đến','Đơn #48','Khách không đến nhận phòng (No-show) - giữ phí phạt 8,100,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-08-22 18:00:00'),
(93,'Xác nhận đặt phòng','Đơn #49','Xác nhận đơn của khách Trần Hoàng Nam',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-10-28 12:00:00'),
(94,'Thêm phí phát sinh','Đơn #49','Phụ thu nhận phòng sớm 4 giờ - 500,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-04 11:15:00'),
(95,'Xác nhận đặt phòng','Đơn #50','Xác nhận đơn của khách Lê Ngọc Ánh',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-03 15:15:00'),
(96,'Hủy đặt phòng','Đơn #51','Gia đình có việc bận đột xuất - giữ phí phạt 1,944,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-11-12 11:00:00'),
(97,'Xác nhận đặt phòng','Đơn #52','Xác nhận đơn của khách Đinh Thùy Dung',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-10 17:20:00'),
(98,'Thêm phí phát sinh','Đơn #52','Làm hỏng đèn ngủ đầu giường - 450,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-18 11:30:00'),
(99,'Xác nhận đặt phòng','Đơn #53','Xác nhận đơn của khách Bùi Anh Tuấn',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-12 11:30:00'),
(100,'Xác nhận đặt phòng','Đơn #54','Xác nhận đơn của khách Đoàn Khánh Vy',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-14 14:45:00'),
(101,'Xác nhận đặt phòng','Đơn #55','Xác nhận đơn của khách Huỳnh Gia Bảo',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-15 16:10:00'),
(102,'Thêm phí phát sinh','Đơn #55','Sử dụng thêm minibar ngoài gói - 320,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-22 11:40:00'),
(103,'Xác nhận đặt phòng','Đơn #56','Xác nhận đơn của khách Trương Hồng Nhung',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-17 10:00:00'),
(104,'Xác nhận đặt phòng','Đơn #57','Xác nhận đơn của khách Phan Quốc Trung',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-18 12:25:00'),
(105,'Hủy đặt phòng','Đơn #58','Hủy phòng trước 1 ngày do trễ chuyến bay - giữ phí phạt 2,916,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-11-24 16:00:00'),
(106,'Xác nhận đặt phòng','Đơn #59','Xác nhận đơn của khách Lý Nhật Minh',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-19 18:00:00'),
(107,'Thêm phí phát sinh','Đơn #59','Đặt thêm xe điện nội khu nhiều lượt - 260,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-25 11:30:00'),
(108,'Xác nhận đặt phòng','Đơn #60','Xác nhận đơn của khách Vũ Lan Phương',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-21 11:40:00'),
(109,'Xác nhận đặt phòng','Đơn #61','Xác nhận đơn của khách Bùi Thanh Giang',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-22 10:20:00'),
(110,'Xác nhận đặt phòng','Đơn #62','Xác nhận đơn của khách Đặng Hải Long',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-23 15:10:00'),
(111,'Xác nhận đặt phòng','Đơn #63','Xác nhận đơn của khách Ngô Thu Trang',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-24 12:30:00'),
(112,'Thêm phí phát sinh','Đơn #63','Phụ thu minibar & nước ép - 350,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-11-29 11:45:00'),
(113,'Xác nhận đặt phòng','Đơn #64','Xác nhận đơn của khách Dương Tuấn Kiệt',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-25 17:00:00'),
(114,'Xác nhận đặt phòng','Đơn #65','Xác nhận đơn của khách Phạm Minh Quân',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-26 11:15:00'),
(115,'Hủy đặt phòng','Đơn #66','Khách báo hủy sát ngày nhận phòng - giữ phí phạt 1,944,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-12-01 10:30:00'),
(116,'Xác nhận đặt phòng','Đơn #67','Xác nhận đơn của khách Trần Hoàng Nam',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-27 16:40:00'),
(117,'Thêm phí phát sinh','Đơn #67','Phụ thu trả phòng trễ 2 giờ - 400,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-12-02 14:00:00'),
(118,'Xác nhận đặt phòng','Đơn #68','Xác nhận đơn của khách Lê Ngọc Ánh',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-29 11:00:00'),
(119,'Thêm phí phát sinh','Đơn #68','Làm vỡ bình hoa trang trí phòng khách - 550,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-12-03 11:30:00'),
(120,'Xác nhận đặt phòng','Đơn #69','Xác nhận đơn của khách Võ Thành Đạt',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-11-30 15:20:00'),
(121,'Thêm phí phát sinh','Đơn #69','Sử dụng thêm minibar trong phòng - 200,000đ',NULL,NULL,'Đỗ Minh Khoa',NULL,'SUCCESS','2026-12-03 11:40:00'),
(122,'Ghi nhận không đến','Đơn #70','Khách không đến nhận phòng (No-show) - giữ phí phạt 5,940,000đ',NULL,NULL,'Phạm Thu Hà',NULL,'SUCCESS','2026-12-03 17:30:00'),
(123,'Xác nhận đặt phòng','Đơn #71','Xác nhận đơn của khách Bùi Anh Tuấn',NULL,NULL,'Huỳnh Ngọc Lan',NULL,'SUCCESS','2026-12-03 10:15:00'),
(124,'Cập nhật hồ sơ','Tài khoản #18','Quản lý cập nhật thông tin cá nhân','Thu Hà Phạm (manager1@lubaki.vn)','Thu Hà Đặng (manager1@lubaki.vn)','Thu Hà Phạm',18,'SUCCESS','2026-12-04 09:05:13'),
(125,'Đổi ngày/giờ lưu trú','Đơn #71','Cập nhật thời gian nhận - trả phòng','checkIn=2026-12-10 14:00, checkOut=2026-12-13 12:00','checkIn=2026-12-04 14:00, checkOut=2026-12-13 12:00, totalOfBooking=39100000.00','Thu Hà Đặng',18,'SUCCESS','2026-12-04 09:08:50'),
(126,'Khách nhận phòng (Check-in)','Đơn #71','Chuyển trạng thái sang CHECKED_IN','status=CONFIRMED','status=CHECKED_IN','Thu Hà Đặng',18,'SUCCESS','2026-12-04 09:08:57'),
(127,'Xuất báo cáo Excel','Báo cáo Tháng 12/2026','Tải file báo cáo định dạng Excel',NULL,'format=Excel','Thu Hà Đặng',18,'SUCCESS','2026-12-04 11:10:24');
/*!40000 ALTER TABLE `ActivityLogs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `BookingCancellations`
--

DROP TABLE IF EXISTS `BookingCancellations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `BookingCancellations` (
  `cancellationID` int(11) NOT NULL AUTO_INCREMENT,
  `reason` varchar(255) NOT NULL,
  `note` varchar(500) DEFAULT NULL,
  `cancelledAt` datetime NOT NULL DEFAULT current_timestamp(),
  `penaltyPercent` decimal(5,2) NOT NULL,
  `penaltyAmount` decimal(12,2) NOT NULL,
  `paidAmount` decimal(12,2) NOT NULL,
  `refundAmount` decimal(12,2) NOT NULL,
  `refundStatus` varchar(30) NOT NULL,
  `refundedAt` datetime DEFAULT NULL,
  `emailSentAt` datetime DEFAULT NULL,
  `bookingID` int(11) NOT NULL,
  `cancelledBy` int(11) NOT NULL,
  PRIMARY KEY (`cancellationID`),
  UNIQUE KEY `UQ_BookingCancellations_booking` (`bookingID`),
  KEY `FK_BookingCancellations_Accounts` (`cancelledBy`),
  CONSTRAINT `FK_BookingCancellations_Accounts` FOREIGN KEY (`cancelledBy`) REFERENCES `Accounts` (`accountID`),
  CONSTRAINT `FK_BookingCancellations_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`),
  CONSTRAINT `CK_BookingCancellations_percent` CHECK (`penaltyPercent` >= 0 and `penaltyPercent` <= 100),
  CONSTRAINT `CK_BookingCancellations_amounts` CHECK (`penaltyAmount` >= 0 and `paidAmount` >= 0 and `refundAmount` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `BookingCancellations`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `BookingCancellations` WRITE;
/*!40000 ALTER TABLE `BookingCancellations` DISABLE KEYS */;
INSERT INTO `BookingCancellations` VALUES
(1,'Thay đổi kế hoạch cá nhân',NULL,'2026-11-05 10:30:00',0.00,0.00,13446000.00,13446000.00,'REFUNDED','2026-11-07 15:00:00','2026-11-05 10:31:00',15,5),
(2,'Thay đổi lịch công tác đột xuất',NULL,'2025-03-20 09:15:00',50.00,2916000.00,5832000.00,2916000.00,'REFUNDED','2025-03-20 15:15:00','2025-03-20 09:15:00',25,25),
(3,'Khách không đến nhận phòng (No-show)',NULL,'2025-07-24 19:00:00',100.00,3240000.00,3240000.00,0.00,'NOT_REQUIRED',NULL,'2025-07-24 19:00:00',30,18),
(4,'Hủy sát giờ nhận phòng do kẹt chuyến bay',NULL,'2025-11-21 15:00:00',50.00,2970000.00,5940000.00,2970000.00,'REFUNDED','2025-11-21 21:00:00','2025-11-21 15:00:00',35,26),
(5,'Thay đổi lịch trình cá nhân cận ngày',NULL,'2026-02-14 10:00:00',50.00,1944000.00,3888000.00,1944000.00,'REFUNDED','2026-02-14 16:00:00','2026-02-14 10:00:00',42,30),
(6,'Khách hủy gấp trước 1 ngày',NULL,'2026-06-15 14:20:00',50.00,2970000.00,5940000.00,2970000.00,'REFUNDED','2026-06-15 20:20:00','2026-06-15 14:20:00',47,21),
(7,'Khách không đến nhận phòng (No-show)',NULL,'2026-08-22 18:00:00',100.00,8100000.00,8100000.00,0.00,'NOT_REQUIRED',NULL,'2026-08-22 18:00:00',48,18),
(8,'Gia đình có việc bận đột xuất',NULL,'2026-11-12 11:00:00',50.00,1944000.00,3888000.00,1944000.00,'REFUNDED','2026-11-12 17:00:00','2026-11-12 11:00:00',51,25),
(9,'Hủy phòng trước 1 ngày do trễ chuyến bay',NULL,'2026-11-24 16:00:00',50.00,2916000.00,5832000.00,2916000.00,'REFUNDED','2026-11-24 22:00:00','2026-11-24 16:00:00',58,32),
(10,'Khách báo hủy sát ngày nhận phòng',NULL,'2026-12-01 10:30:00',50.00,1944000.00,3888000.00,1944000.00,'REFUNDED','2026-12-01 16:30:00','2026-12-01 10:30:00',66,22),
(11,'Khách không đến nhận phòng (No-show)',NULL,'2026-12-03 17:30:00',100.00,5940000.00,5940000.00,0.00,'NOT_REQUIRED',NULL,'2026-12-03 17:30:00',70,18);
/*!40000 ALTER TABLE `BookingCancellations` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `BookingDetails`
--

DROP TABLE IF EXISTS `BookingDetails`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `BookingDetails` (
  `detailID` int(11) NOT NULL AUTO_INCREMENT,
  `pricePerNight` decimal(12,2) NOT NULL,
  `numberOfNight` int(11) NOT NULL,
  `checkInTime` time DEFAULT NULL,
  `checkOutTime` time DEFAULT NULL,
  `checkInDate` date NOT NULL,
  `checkOutDate` date NOT NULL,
  `roomID` int(11) NOT NULL,
  `bookingID` int(11) NOT NULL,
  PRIMARY KEY (`detailID`),
  KEY `IX_BookingDetails_room_dates` (`roomID`,`checkInDate`,`checkOutDate`),
  KEY `FK_BookingDetails_Bookings` (`bookingID`),
  CONSTRAINT `FK_BookingDetails_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`),
  CONSTRAINT `FK_BookingDetails_Rooms` FOREIGN KEY (`roomID`) REFERENCES `Rooms` (`roomID`),
  CONSTRAINT `CK_BookingDetails_price` CHECK (`pricePerNight` >= 0),
  CONSTRAINT `CK_BookingDetails_nights` CHECK (`numberOfNight` > 0),
  CONSTRAINT `CK_BookingDetails_dates` CHECK (`checkOutDate` > `checkInDate`)
) ENGINE=InnoDB AUTO_INCREMENT=89 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `BookingDetails`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `BookingDetails` WRITE;
/*!40000 ALTER TABLE `BookingDetails` DISABLE KEYS */;
INSERT INTO `BookingDetails` VALUES
(1,5250000.00,3,'14:00:00','12:00:00','2026-05-12','2026-05-15',39,1),
(2,6000000.00,2,'14:00:00','12:00:00','2026-06-03','2026-06-05',35,2),
(3,6000000.00,2,'14:00:00','12:00:00','2026-06-03','2026-06-05',36,2),
(4,6000000.00,4,'14:00:00','12:00:00','2026-06-20','2026-06-24',35,3),
(5,3840000.00,2,'14:00:00','12:00:00','2026-07-05','2026-07-07',26,4),
(6,2400000.00,2,'14:00:00','12:00:00','2026-07-05','2026-07-07',10,4),
(7,6000000.00,2,'14:00:00','12:00:00','2026-07-05','2026-07-07',36,4),
(8,10500000.00,3,'14:00:00','12:00:00','2026-07-18','2026-07-21',45,5),
(9,5250000.00,2,'14:00:00','12:00:00','2026-08-02','2026-08-04',39,6),
(10,2400000.00,2,'14:00:00','12:00:00','2026-08-02','2026-08-04',20,6),
(11,7500000.00,5,'14:00:00','12:00:00','2026-08-15','2026-08-20',42,7),
(12,6000000.00,2,'14:00:00','12:00:00','2026-09-08','2026-09-10',37,8),
(13,1500000.00,2,'14:00:00','12:00:00','2026-09-08','2026-09-10',2,8),
(14,3750000.00,3,'14:00:00','12:00:00','2026-09-25','2026-09-28',33,9),
(15,3840000.00,2,'14:00:00','12:00:00','2026-10-14','2026-10-16',26,10),
(16,2100000.00,2,'14:00:00','12:00:00','2026-10-14','2026-10-16',13,10),
(17,1500000.00,2,'14:00:00','12:00:00','2026-10-14','2026-10-16',1,10),
(18,1500000.00,2,'14:00:00','12:00:00','2026-10-20','2026-10-22',6,11),
(19,2400000.00,3,'14:00:00','12:00:00','2026-10-28','2026-10-31',20,12),
(20,5250000.00,3,'14:00:00','12:00:00','2026-10-28','2026-10-31',39,12),
(21,3750000.00,4,'14:00:00','12:00:00','2026-11-06','2026-11-10',32,13),
(22,6000000.00,4,'14:00:00','12:00:00','2026-11-06','2026-11-10',35,13),
(23,3750000.00,3,'14:00:00','12:00:00','2026-11-07','2026-11-10',33,14),
(24,5250000.00,2,'14:00:00','12:00:00','2026-11-15','2026-11-17',38,15),
(25,2400000.00,3,'14:00:00','12:00:00','2026-11-20','2026-11-23',7,16),
(26,3840000.00,3,'14:00:00','12:00:00','2026-11-20','2026-11-23',24,16),
(27,10500000.00,2,'14:00:00','12:00:00','2026-12-05','2026-12-07',45,17),
(28,1500000.00,4,'14:00:00','12:00:00','2026-12-22','2026-12-26',2,18),
(29,2400000.00,4,'14:00:00','12:00:00','2026-12-22','2026-12-26',7,18),
(30,3360000.00,4,'14:00:00','12:00:00','2026-12-22','2026-12-26',27,18),
(31,6000000.00,3,'14:00:00','12:00:00','2026-12-28','2026-12-31',36,19),
(32,1500000.00,2,'14:00:00','12:00:00','2027-01-02','2027-01-04',4,20),
(33,2400000.00,2,'14:00:00','12:00:00','2027-01-02','2027-01-04',20,20),
(34,2400000.00,3,'14:00:00','12:00:00','2025-01-14','2025-01-17',16,21),
(35,2400000.00,3,'14:00:00','12:00:00','2025-01-25','2025-01-28',7,22),
(36,3750000.00,3,'14:00:00','12:00:00','2025-01-25','2025-01-28',31,22),
(37,3750000.00,3,'14:00:00','12:00:00','2025-02-12','2025-02-15',32,23),
(38,3360000.00,3,'14:00:00','12:00:00','2025-03-11','2025-03-14',27,24),
(39,2400000.00,2,'14:00:00','12:00:00','2025-03-21','2025-03-23',17,25),
(40,7500000.00,3,'14:00:00','12:00:00','2025-04-12','2025-04-15',41,26),
(41,3840000.00,4,'14:00:00','12:00:00','2025-05-10','2025-05-14',22,27),
(42,5250000.00,3,'14:00:00','12:00:00','2025-06-15','2025-06-18',38,28),
(43,12000000.00,3,'14:00:00','12:00:00','2025-07-09','2025-07-12',43,29),
(44,1500000.00,2,'14:00:00','12:00:00','2025-07-24','2025-07-26',3,30),
(45,3750000.00,3,'14:00:00','12:00:00','2025-08-11','2025-08-14',34,31),
(46,2400000.00,3,'14:00:00','12:00:00','2025-09-14','2025-09-17',18,32),
(47,2400000.00,3,'14:00:00','12:00:00','2025-10-10','2025-10-13',8,33),
(48,3840000.00,3,'14:00:00','12:00:00','2025-10-10','2025-10-13',23,33),
(49,5250000.00,3,'14:00:00','12:00:00','2025-11-09','2025-11-12',39,34),
(50,2400000.00,2,'14:00:00','12:00:00','2025-11-22','2025-11-24',19,35),
(51,7500000.00,2,'14:00:00','12:00:00','2025-12-01','2025-12-03',42,36),
(52,6000000.00,3,'14:00:00','12:00:00','2025-12-16','2025-12-19',36,37),
(53,10500000.00,4,'14:00:00','12:00:00','2025-12-26','2025-12-30',45,38),
(54,2400000.00,3,'14:00:00','12:00:00','2026-01-09','2026-01-12',16,39),
(55,6000000.00,3,'14:00:00','12:00:00','2026-01-22','2026-01-25',35,40),
(56,7500000.00,3,'14:00:00','12:00:00','2026-02-05','2026-02-08',41,41),
(57,1500000.00,2,'14:00:00','12:00:00','2026-02-15','2026-02-17',4,42),
(58,3360000.00,3,'14:00:00','12:00:00','2026-02-18','2026-02-21',28,43),
(59,3840000.00,3,'14:00:00','12:00:00','2026-03-07','2026-03-10',24,44),
(60,3750000.00,3,'14:00:00','12:00:00','2026-03-23','2026-03-26',34,45),
(61,5250000.00,4,'14:00:00','12:00:00','2026-04-14','2026-04-18',38,46),
(62,2400000.00,2,'14:00:00','12:00:00','2026-06-16','2026-06-18',18,47),
(63,3750000.00,2,'14:00:00','12:00:00','2026-08-22','2026-08-24',31,48),
(64,12000000.00,3,'14:00:00','12:00:00','2026-11-01','2026-11-04',43,49),
(65,2400000.00,2,'14:00:00','12:00:00','2026-11-07','2026-11-09',16,50),
(66,1500000.00,2,'14:00:00','12:00:00','2026-11-13','2026-11-15',5,51),
(67,3360000.00,3,'14:00:00','12:00:00','2026-11-15','2026-11-18',27,52),
(68,1500000.00,2,'14:00:00','12:00:00','2026-11-18','2026-11-20',1,53),
(69,2400000.00,3,'14:00:00','12:00:00','2026-11-18','2026-11-21',17,54),
(70,6000000.00,3,'14:00:00','12:00:00','2026-11-19','2026-11-22',35,55),
(71,1500000.00,2,'14:00:00','12:00:00','2026-11-21','2026-11-23',3,56),
(72,7500000.00,2,'14:00:00','12:00:00','2026-11-22','2026-11-24',42,57),
(73,2400000.00,2,'14:00:00','12:00:00','2026-11-25','2026-11-27',18,58),
(74,3840000.00,2,'14:00:00','12:00:00','2026-11-23','2026-11-25',22,59),
(75,2100000.00,2,'14:00:00','12:00:00','2026-11-24','2026-11-26',12,60),
(76,3750000.00,2,'14:00:00','12:00:00','2026-11-25','2026-11-27',31,61),
(77,3840000.00,3,'14:00:00','12:00:00','2026-11-25','2026-11-28',25,62),
(78,2400000.00,3,'14:00:00','12:00:00','2026-11-25','2026-11-28',8,62),
(79,3750000.00,2,'14:00:00','12:00:00','2026-11-27','2026-11-29',32,63),
(80,10500000.00,3,'14:00:00','12:00:00','2026-11-27','2026-11-30',45,64),
(81,2400000.00,2,'14:00:00','12:00:00','2026-11-29','2026-12-01',20,65),
(82,1500000.00,2,'14:00:00','12:00:00','2026-12-02','2026-12-04',5,66),
(83,6000000.00,3,'14:00:00','12:00:00','2026-11-29','2026-12-02',36,67),
(84,12000000.00,2,'14:00:00','12:00:00','2026-12-01','2026-12-03',44,68),
(85,3840000.00,2,'14:00:00','12:00:00','2026-12-01','2026-12-03',23,68),
(86,2100000.00,2,'14:00:00','12:00:00','2026-12-01','2026-12-03',13,69),
(87,2400000.00,2,'14:00:00','12:00:00','2026-12-03','2026-12-05',19,70),
(88,4166666.67,9,'14:00:00','12:00:00','2026-12-04','2026-12-13',34,71);
/*!40000 ALTER TABLE `BookingDetails` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `BookingNotifications`
--

DROP TABLE IF EXISTS `BookingNotifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `BookingNotifications` (
  `notificationID` int(11) NOT NULL AUTO_INCREMENT,
  `bookingID` int(11) NOT NULL,
  `accountID` int(11) NOT NULL,
  `fromStatus` varchar(30) NOT NULL,
  `toStatus` varchar(30) NOT NULL,
  `eventType` varchar(30) NOT NULL,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `readAt` datetime DEFAULT NULL,
  PRIMARY KEY (`notificationID`),
  KEY `FK_BookingNotifications_Bookings` (`bookingID`),
  KEY `IX_BookingNotifications_account_read` (`accountID`,`readAt`),
  CONSTRAINT `FK_BookingNotifications_Accounts` FOREIGN KEY (`accountID`) REFERENCES `Accounts` (`accountID`),
  CONSTRAINT `FK_BookingNotifications_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `BookingNotifications`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `BookingNotifications` WRITE;
/*!40000 ALTER TABLE `BookingNotifications` DISABLE KEYS */;
INSERT INTO `BookingNotifications` VALUES
(1,19,4,'PENDING','EXPIRED','EXPIRED','2026-12-04 09:03:17',NULL),
(2,20,5,'PENDING','EXPIRED','EXPIRED','2026-12-04 09:03:17',NULL),
(3,71,27,'CONFIRMED','CHECKED_IN','STATUS_CHANGED','2026-12-04 09:08:57',NULL);
/*!40000 ALTER TABLE `BookingNotifications` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `BookingServices`
--

DROP TABLE IF EXISTS `BookingServices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `BookingServices` (
  `bookingServiceID` int(11) NOT NULL AUTO_INCREMENT,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unitPrice` decimal(12,2) NOT NULL,
  `bookingID` int(11) NOT NULL,
  `serviceID` int(11) NOT NULL,
  PRIMARY KEY (`bookingServiceID`),
  KEY `FK_BookingServices_Bookings` (`bookingID`),
  KEY `FK_BookingServices_Services` (`serviceID`),
  CONSTRAINT `FK_BookingServices_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`),
  CONSTRAINT `FK_BookingServices_Services` FOREIGN KEY (`serviceID`) REFERENCES `Services` (`serviceID`),
  CONSTRAINT `CK_BookingServices_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `CK_BookingServices_price` CHECK (`unitPrice` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=131 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `BookingServices`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `BookingServices` WRITE;
/*!40000 ALTER TABLE `BookingServices` DISABLE KEYS */;
INSERT INTO `BookingServices` VALUES
(1,2,700000.00,1,17),
(2,2,950000.00,1,28),
(3,2,1300000.00,1,27),
(4,1,950000.00,2,28),
(5,2,60000.00,2,14),
(6,2,300000.00,2,19),
(7,1,700000.00,3,3),
(8,1,60000.00,3,14),
(9,1,400000.00,4,16),
(10,2,450000.00,5,4),
(11,1,600000.00,6,21),
(12,2,100000.00,6,22),
(13,2,50000.00,6,24),
(14,2,100000.00,7,13),
(15,1,1200000.00,7,8),
(16,1,1300000.00,7,27),
(17,2,250000.00,8,12),
(18,2,250000.00,9,10),
(19,2,300000.00,9,19),
(20,2,800000.00,10,29),
(21,1,1600000.00,11,5),
(22,2,300000.00,11,19),
(23,1,700000.00,14,17),
(24,2,650000.00,14,30),
(25,2,1600000.00,14,5),
(26,1,1600000.00,15,5),
(27,2,150000.00,15,11),
(28,1,50000.00,15,24),
(29,1,60000.00,16,14),
(30,1,600000.00,17,21),
(31,1,400000.00,17,16),
(32,2,300000.00,17,19),
(33,2,1500000.00,18,26),
(34,1,900000.00,18,2),
(35,2,700000.00,18,17),
(36,1,800000.00,19,29),
(37,1,700000.00,19,17),
(38,2,100000.00,19,22),
(39,1,100000.00,20,13),
(40,2,300000.00,20,9),
(41,2,350000.00,21,6),
(42,1,600000.00,21,1),
(43,1,600000.00,22,21),
(44,2,1200000.00,22,8),
(45,1,1600000.00,23,5),
(46,1,2500000.00,23,7),
(47,3,350000.00,24,6),
(48,2,300000.00,24,19),
(49,1,600000.00,25,1),
(50,2,900000.00,26,2),
(51,2,1500000.00,26,26),
(52,4,350000.00,27,6),
(53,2,1300000.00,27,27),
(54,2,1200000.00,28,8),
(55,2,950000.00,28,28),
(56,1,1600000.00,29,5),
(57,3,1500000.00,29,26),
(58,1,700000.00,31,3),
(59,1,600000.00,31,21),
(60,2,400000.00,32,16),
(61,2,350000.00,32,6),
(62,2,800000.00,33,29),
(63,2,250000.00,33,10),
(64,2,450000.00,34,4),
(65,1,600000.00,34,21),
(66,2,350000.00,35,6),
(67,1,2500000.00,36,7),
(68,1,900000.00,36,2),
(69,2,1200000.00,37,8),
(70,2,650000.00,37,30),
(71,1,1600000.00,38,5),
(72,2,1500000.00,38,26),
(73,2,350000.00,39,6),
(74,1,600000.00,39,1),
(75,1,600000.00,40,21),
(76,2,950000.00,40,28),
(77,1,2500000.00,41,7),
(78,1,1600000.00,41,5),
(79,1,600000.00,42,1),
(80,3,350000.00,43,6),
(81,2,300000.00,43,19),
(82,2,1500000.00,44,26),
(83,1,150000.00,44,11),
(84,1,900000.00,45,2),
(85,2,200000.00,45,20),
(86,2,1200000.00,46,8),
(87,1,700000.00,46,17),
(88,2,350000.00,47,6),
(89,1,2500000.00,49,7),
(90,1,600000.00,49,21),
(91,2,600000.00,50,1),
(92,2,350000.00,50,6),
(93,2,300000.00,51,19),
(94,2,1500000.00,52,26),
(95,1,250000.00,52,10),
(96,2,350000.00,53,6),
(97,1,900000.00,54,2),
(98,1,600000.00,54,21),
(99,2,1200000.00,55,8),
(100,2,1300000.00,55,27),
(101,2,60000.00,56,14),
(102,2,200000.00,56,20),
(103,1,1600000.00,57,5),
(104,1,2500000.00,57,7),
(105,1,600000.00,58,1),
(106,2,950000.00,59,28),
(107,1,250000.00,59,12),
(108,3,350000.00,60,6),
(109,1,200000.00,60,23),
(110,1,700000.00,61,3),
(111,1,600000.00,61,21),
(112,2,1500000.00,62,26),
(113,4,350000.00,62,6),
(114,2,450000.00,63,4),
(115,1,250000.00,63,10),
(116,1,1600000.00,64,5),
(117,1,2500000.00,64,7),
(118,2,350000.00,65,6),
(119,1,400000.00,65,16),
(120,1,600000.00,66,1),
(121,2,1200000.00,67,8),
(122,2,1300000.00,67,27),
(123,1,1600000.00,68,5),
(124,1,600000.00,68,21),
(125,4,350000.00,68,6),
(126,2,950000.00,69,28),
(127,2,300000.00,69,19),
(128,2,350000.00,70,6),
(129,1,2500000.00,71,7),
(130,1,600000.00,71,21);
/*!40000 ALTER TABLE `BookingServices` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Bookings`
--

DROP TABLE IF EXISTS `Bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Bookings` (
  `bookingID` int(11) NOT NULL AUTO_INCREMENT,
  `amountOfRoom` int(11) NOT NULL,
  `amountOfPeople` int(11) NOT NULL,
  `discountAmount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `totalOfBooking` decimal(12,2) NOT NULL,
  `isModified` tinyint(1) NOT NULL DEFAULT 0,
  `status` varchar(30) NOT NULL,
  `nameOfCustomer` varchar(200) DEFAULT NULL,
  `phoneOfCustomer` varchar(30) DEFAULT NULL,
  `emailOfCustomer` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `holdStartedAt` datetime DEFAULT NULL,
  `accountID` int(11) NOT NULL,
  `voucherID` int(11) DEFAULT NULL,
  PRIMARY KEY (`bookingID`),
  KEY `FK_Bookings_Accounts` (`accountID`),
  KEY `FK_Bookings_Vouchers` (`voucherID`),
  CONSTRAINT `FK_Bookings_Accounts` FOREIGN KEY (`accountID`) REFERENCES `Accounts` (`accountID`),
  CONSTRAINT `FK_Bookings_Vouchers` FOREIGN KEY (`voucherID`) REFERENCES `Vouchers` (`voucherID`),
  CONSTRAINT `CK_Bookings_counts` CHECK (`amountOfRoom` > 0 and `amountOfPeople` > 0),
  CONSTRAINT `CK_Bookings_amounts` CHECK (`discountAmount` >= 0 and `totalOfBooking` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=72 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Bookings`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Bookings` WRITE;
/*!40000 ALTER TABLE `Bookings` DISABLE KEYS */;
INSERT INTO `Bookings` VALUES
(1,1,1,0.00,21970000.00,0,'CHECKED_OUT','Nguyễn Văn An','0900000001','an.nguyen@lubaki-test.example','2026-04-23 17:45:00',NULL,1,NULL),
(2,2,7,800000.00,25170000.00,0,'CHECKED_OUT','Trần Thị Bình','0900000002','binh.tran@lubaki-test.example','2026-05-21 12:45:00',NULL,2,2),
(3,1,4,0.00,25560000.00,0,'CHECKED_OUT','Lê Quốc Cường','0900000003','cuong.le@lubaki-test.example','2026-05-29 17:15:00',NULL,3,NULL),
(4,3,9,800000.00,24330000.00,0,'CHECKED_OUT','Hoàng Mỹ Duyên','0900000004','duyen.hoang@lubaki-test.example','2026-06-27 18:00:00',NULL,4,2),
(5,1,2,500000.00,32220000.00,0,'CHECKED_OUT','Vũ Đức Em','0900000005','em.vu@lubaki-test.example','2026-06-30 21:15:00',NULL,5,1),
(6,2,4,0.00,16520000.00,1,'CHECKED_OUT','Nguyễn Văn An','0900000001','an.nguyen@lubaki-test.example','2026-07-23 18:30:00',NULL,1,NULL),
(7,1,2,800000.00,39700000.00,0,'CHECKED_OUT','Trần Thị Bình','0900000002','binh.tran@lubaki-test.example','2026-07-26 17:15:00',NULL,2,2),
(8,2,5,0.00,15650000.00,0,'CHECKED_OUT','Lê Quốc Cường','0900000003','cuong.le@lubaki-test.example','2026-08-15 21:30:00',NULL,3,NULL),
(9,1,1,0.00,12350000.00,0,'CHECKED_OUT','Hoàng Mỹ Duyên','0900000004','duyen.hoang@lubaki-test.example','2026-09-17 19:15:00',NULL,4,NULL),
(10,3,4,1500000.00,14980000.00,0,'CHECKED_OUT','Vũ Đức Em','0900000005','em.vu@lubaki-test.example','2026-09-26 15:45:00',NULL,5,3),
(11,1,1,0.00,5200000.00,0,'EXPIRED','Nguyễn Văn An','0900000001','an.nguyen@lubaki-test.example','2026-09-26 18:30:00',NULL,1,NULL),
(12,2,4,0.00,22950000.00,0,'REJECTED','Trần Thị Bình','0900000002','binh.tran@lubaki-test.example','2026-10-18 18:30:00',NULL,2,NULL),
(13,2,5,500000.00,38800000.00,0,'CHECKED_IN','Lê Quốc Cường','0900000003','cuong.le@lubaki-test.example','2026-10-22 15:30:00',NULL,3,1),
(14,1,1,0.00,16770000.00,0,'CHECKED_IN','Hoàng Mỹ Duyên','0900000004','duyen.hoang@lubaki-test.example','2026-10-31 15:15:00',NULL,4,NULL),
(15,1,3,0.00,12450000.00,0,'CANCELLED','Vũ Đức Em','0900000005','em.vu@lubaki-test.example','2026-10-22 09:45:00',NULL,5,NULL),
(16,2,7,1500000.00,17280000.00,1,'CONFIRMED','Nguyễn Văn An','0900000001','an.nguyen@lubaki-test.example','2026-11-01 10:15:00',NULL,1,3),
(17,1,2,0.00,22600000.00,0,'CONFIRMED','Trần Thị Bình','0900000002','binh.tran@lubaki-test.example','2026-11-02 15:00:00',NULL,2,NULL),
(18,3,5,1500000.00,32840000.00,0,'CONFIRMED','Lê Quốc Cường','0900000003','cuong.le@lubaki-test.example','2026-11-03 08:45:00',NULL,3,3),
(19,1,3,500000.00,19200000.00,0,'EXPIRED','Hoàng Mỹ Duyên','0900000004','duyen.hoang@lubaki-test.example','2026-11-04 18:00:00',NULL,4,1),
(20,2,4,0.00,8500000.00,0,'EXPIRED','Vũ Đức Em','0900000005','em.vu@lubaki-test.example','2026-11-05 10:15:00',NULL,5,NULL),
(21,1,2,0.00,8750000.00,0,'CHECKED_OUT','Phạm Minh Quân','0912345601','quan.pham@lubaki-test.example','2025-01-08 10:15:00',NULL,21,NULL),
(22,2,4,0.00,21450000.00,0,'CHECKED_OUT','Nguyễn Thị Mai','0912345602','mai.nguyen@lubaki-test.example','2025-01-20 14:30:00',NULL,22,NULL),
(23,1,2,0.00,15700000.00,0,'CHECKED_OUT','Trần Hoàng Nam','0987654303','nam.tran@lubaki-test.example','2025-02-05 09:20:00',NULL,23,NULL),
(24,1,3,0.00,11730000.00,0,'CHECKED_OUT','Lê Ngọc Ánh','0987654304','anh.le@lubaki-test.example','2025-03-04 16:00:00',NULL,24,NULL),
(25,1,2,0.00,5400000.00,0,'CANCELLED','Võ Thành Đạt','0934567805','dat.vo@lubaki-test.example','2025-03-18 11:00:00',NULL,25,NULL),
(26,1,2,0.00,27720000.00,0,'CHECKED_OUT','Đinh Thùy Dung','0934567806','dung.dinh@lubaki-test.example','2025-04-06 13:10:00',NULL,26,NULL),
(27,1,4,900000.00,18460000.00,0,'CHECKED_OUT','Bùi Anh Tuấn','0367891207','tuan.bui@lubaki-test.example','2025-05-03 15:40:00',NULL,27,6),
(28,1,3,900000.00,19650000.00,0,'CHECKED_OUT','Đoàn Khánh Vy','0367891208','vy.doan@lubaki-test.example','2025-06-08 10:25:00',NULL,28,6),
(29,1,4,900000.00,41200000.00,0,'CHECKED_OUT','Huỳnh Gia Bảo','0778912309','bao.huynh@lubaki-test.example','2025-07-02 18:10:00',NULL,29,6),
(30,1,2,0.00,3000000.00,0,'CANCELLED','Trương Hồng Nhung','0778912310','nhung.truong@lubaki-test.example','2025-07-19 08:30:00',NULL,30,NULL),
(31,1,2,0.00,12830000.00,0,'CHECKED_OUT','Phạm Minh Quân','0912345601','quan.pham@lubaki-test.example','2025-08-05 11:20:00',NULL,21,NULL),
(32,1,2,0.00,8700000.00,0,'CHECKED_OUT','Nguyễn Thị Mai','0912345602','mai.nguyen@lubaki-test.example','2025-09-07 14:00:00',NULL,22,NULL),
(33,2,4,0.00,21120000.00,0,'CHECKED_OUT','Trần Hoàng Nam','0987654303','nam.tran@lubaki-test.example','2025-10-04 09:45:00',NULL,23,NULL),
(34,1,3,0.00,17250000.00,0,'CHECKED_OUT','Lê Ngọc Ánh','0987654304','anh.le@lubaki-test.example','2025-11-02 16:20:00',NULL,24,NULL),
(35,1,2,0.00,5500000.00,0,'CANCELLED','Đinh Thùy Dung','0934567806','dung.dinh@lubaki-test.example','2025-11-18 10:15:00',NULL,26,NULL),
(36,1,2,0.00,18850000.00,0,'CHECKED_OUT','Võ Thành Đạt','0934567805','dat.vo@lubaki-test.example','2025-11-28 09:30:00',NULL,25,NULL),
(37,1,4,0.00,21700000.00,0,'CHECKED_OUT','Bùi Anh Tuấn','0367891207','tuan.bui@lubaki-test.example','2025-12-10 14:50:00',NULL,27,NULL),
(38,1,3,0.00,47200000.00,0,'CHECKED_OUT','Đoàn Khánh Vy','0367891208','vy.doan@lubaki-test.example','2025-12-20 11:10:00',NULL,28,NULL),
(39,1,2,500000.00,8240000.00,0,'CHECKED_OUT','Phan Quốc Trung','0865432111','trung.phan@lubaki-test.example','2026-01-05 10:00:00',NULL,31,1),
(40,1,4,0.00,20500000.00,0,'CHECKED_OUT','Huỳnh Gia Bảo','0778912309','bao.huynh@lubaki-test.example','2026-01-16 15:20:00',NULL,29,NULL),
(41,1,2,500000.00,26100000.00,0,'CHECKED_OUT','Ngô Thanh Huyền','0865432112','huyen.ngo@lubaki-test.example','2026-02-01 09:40:00',NULL,32,1),
(42,1,2,0.00,3600000.00,0,'CANCELLED','Trương Hồng Nhung','0778912310','nhung.truong@lubaki-test.example','2026-02-10 11:15:00',NULL,30,NULL),
(43,1,3,0.00,12030000.00,0,'CHECKED_OUT','Bùi Thanh Giang','0900000006','giang.bui@lubaki-test.example','2026-02-14 14:30:00',NULL,6,NULL),
(44,1,4,500000.00,14170000.00,0,'CHECKED_OUT','Đặng Hải Long','0900000007','long.dang@lubaki-test.example','2026-03-02 08:50:00',NULL,7,1),
(45,1,2,0.00,12950000.00,0,'CHECKED_OUT','Ngô Thu Trang','0900000008','trang.ngo@lubaki-test.example','2026-03-18 16:45:00',NULL,8,NULL),
(46,1,3,500000.00,23950000.00,0,'CHECKED_OUT','Dương Tuấn Kiệt','0900000009','kiet.duong@lubaki-test.example','2026-04-09 13:20:00',NULL,9,1),
(47,1,2,0.00,5500000.00,0,'CANCELLED','Phạm Minh Quân','0912345601','quan.pham@lubaki-test.example','2026-06-10 10:00:00',NULL,21,NULL),
(48,1,2,0.00,7500000.00,0,'CANCELLED','Nguyễn Thị Mai','0912345602','mai.nguyen@lubaki-test.example','2026-08-18 09:30:00',NULL,22,NULL),
(49,1,4,1500000.00,38100000.00,0,'CHECKED_OUT','Trần Hoàng Nam','0987654303','nam.tran@lubaki-test.example','2026-10-28 11:00:00',NULL,23,3),
(50,1,2,0.00,6700000.00,0,'CHECKED_OUT','Lê Ngọc Ánh','0987654304','anh.le@lubaki-test.example','2026-11-03 14:15:00',NULL,24,NULL),
(51,1,2,0.00,3600000.00,0,'CANCELLED','Võ Thành Đạt','0934567805','dat.vo@lubaki-test.example','2026-11-08 09:45:00',NULL,25,NULL),
(52,1,3,1500000.00,12280000.00,0,'CHECKED_OUT','Đinh Thùy Dung','0934567806','dung.dinh@lubaki-test.example','2026-11-10 16:20:00',NULL,26,3),
(53,1,2,0.00,3700000.00,0,'CHECKED_OUT','Bùi Anh Tuấn','0367891207','tuan.bui@lubaki-test.example','2026-11-12 10:30:00',NULL,27,NULL),
(54,1,2,500000.00,8200000.00,0,'CHECKED_OUT','Đoàn Khánh Vy','0367891208','vy.doan@lubaki-test.example','2026-11-14 13:45:00',NULL,28,1),
(55,1,4,1500000.00,21820000.00,0,'CHECKED_OUT','Huỳnh Gia Bảo','0778912309','bao.huynh@lubaki-test.example','2026-11-15 15:10:00',NULL,29,3),
(56,1,2,0.00,3520000.00,0,'CHECKED_OUT','Trương Hồng Nhung','0778912310','nhung.truong@lubaki-test.example','2026-11-17 09:00:00',NULL,30,NULL),
(57,1,2,0.00,19100000.00,0,'CHECKED_OUT','Phan Quốc Trung','0865432111','trung.phan@lubaki-test.example','2026-11-18 11:25:00',NULL,31,NULL),
(58,1,2,0.00,5400000.00,0,'CANCELLED','Ngô Thanh Huyền','0865432112','huyen.ngo@lubaki-test.example','2026-11-20 14:15:00',NULL,32,NULL),
(59,1,4,500000.00,9590000.00,0,'CHECKED_OUT','Lý Nhật Minh','0908765413','minh.ly@lubaki-test.example','2026-11-19 17:00:00',NULL,33,1),
(60,1,3,0.00,5450000.00,0,'CHECKED_OUT','Vũ Lan Phương','0908765414','phuong.vu@lubaki-test.example','2026-11-21 10:40:00',NULL,34,NULL),
(61,1,2,0.00,8800000.00,0,'CHECKED_OUT','Bùi Thanh Giang','0900000006','giang.bui@lubaki-test.example','2026-11-22 09:20:00',NULL,6,NULL),
(62,2,4,1500000.00,21620000.00,0,'CHECKED_OUT','Đặng Hải Long','0900000007','long.dang@lubaki-test.example','2026-11-23 14:10:00',NULL,7,3),
(63,1,2,0.00,9000000.00,0,'CHECKED_OUT','Ngô Thu Trang','0900000008','trang.ngo@lubaki-test.example','2026-11-24 11:30:00',NULL,8,NULL),
(64,1,3,1500000.00,34100000.00,0,'CHECKED_OUT','Dương Tuấn Kiệt','0900000009','kiet.duong@lubaki-test.example','2026-11-25 16:00:00',NULL,9,3),
(65,1,2,500000.00,5400000.00,0,'CHECKED_OUT','Phạm Minh Quân','0912345601','quan.pham@lubaki-test.example','2026-11-26 10:15:00',NULL,21,1),
(66,1,2,0.00,3600000.00,0,'CANCELLED','Nguyễn Thị Mai','0912345602','mai.nguyen@lubaki-test.example','2026-11-27 13:20:00',NULL,22,NULL),
(67,1,4,1500000.00,21900000.00,0,'CHECKED_OUT','Trần Hoàng Nam','0987654303','nam.tran@lubaki-test.example','2026-11-27 15:40:00',NULL,23,3),
(68,2,4,1500000.00,34330000.00,0,'CHECKED_OUT','Lê Ngọc Ánh','0987654304','anh.le@lubaki-test.example','2026-11-29 10:00:00',NULL,24,3),
(69,1,3,500000.00,6400000.00,0,'CHECKED_OUT','Võ Thành Đạt','0934567805','dat.vo@lubaki-test.example','2026-11-30 14:20:00',NULL,25,1),
(70,1,2,0.00,5500000.00,0,'CANCELLED','Đinh Thùy Dung','0934567806','dung.dinh@lubaki-test.example','2026-11-30 18:00:00',NULL,26,NULL),
(71,1,2,1500000.00,39100000.00,0,'CHECKED_IN','Bùi Anh Tuấn','0367891207','tuan.bui@lubaki-test.example','2026-12-03 09:15:00',NULL,27,3);
/*!40000 ALTER TABLE `Bookings` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ChatMessages`
--

DROP TABLE IF EXISTS `ChatMessages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ChatMessages` (
  `messageID` int(11) NOT NULL AUTO_INCREMENT,
  `content` longtext NOT NULL,
  `messageType` varchar(20) NOT NULL DEFAULT 'TEXT',
  `clientMessageId` varchar(64) DEFAULT NULL,
  `isRead` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `accountID` int(11) NOT NULL,
  `conversationID` int(11) NOT NULL,
  PRIMARY KEY (`messageID`),
  UNIQUE KEY `UQ_ChatMessages_clientMessageId` (`clientMessageId`),
  KEY `FK_ChatMessages_Accounts` (`accountID`),
  KEY `FK_ChatMessages_Conversations` (`conversationID`),
  CONSTRAINT `FK_ChatMessages_Accounts` FOREIGN KEY (`accountID`) REFERENCES `Accounts` (`accountID`),
  CONSTRAINT `FK_ChatMessages_Conversations` FOREIGN KEY (`conversationID`) REFERENCES `Conversations` (`conversationID`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ChatMessages`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ChatMessages` WRITE;
/*!40000 ALTER TABLE `ChatMessages` DISABLE KEYS */;
INSERT INTO `ChatMessages` VALUES
(1,'Chào resort, tôi muốn hỏi phòng Luxury có view biển không?','TEXT',NULL,1,'2026-10-02 09:03:00',1,1),
(2,'Chào anh An, tất cả phòng Luxury tầng 3 đều có tầm nhìn toàn cảnh biển ạ.','TEXT',NULL,1,'2026-10-02 09:10:00',18,1),
(3,'Giá phòng đã bao gồm bữa sáng chưa?','TEXT',NULL,1,'2026-10-02 09:20:00',1,1),
(4,'Dạ giá phòng chưa gồm bữa sáng, anh có thể thêm dịch vụ Buffet sáng khi đặt phòng ạ.','TEXT',NULL,1,'2026-10-02 09:30:00',18,1),
(5,'Cảm ơn, tôi sẽ đặt luôn.','TEXT',NULL,1,'2026-10-02 09:42:00',1,1),
(6,'Cảm ơn anh, chúc anh có kỳ nghỉ vui vẻ!','TEXT',NULL,1,'2026-10-02 09:57:00',18,1),
(7,'Tôi muốn đổi ngày nhận phòng của đơn sắp tới được không?','TEXT',NULL,1,'2026-11-05 14:03:00',2,2),
(8,'Chào chị Bình, chị cho em xin mã đơn và ngày muốn đổi ạ.','TEXT',NULL,1,'2026-11-05 14:08:00',18,2),
(9,'Đơn của tôi đang ở trạng thái đã xác nhận, tôi muốn lùi lại 2 ngày.','TEXT',NULL,1,'2026-11-05 14:19:00',2,2),
(10,'Em đang kiểm tra phòng trống cho ngày mới, chị chờ em một chút nhé.','TEXT',NULL,0,'2026-11-05 14:30:00',18,2),
(11,'Resort có dịch vụ đưa đón sân bay Cam Ranh không?','TEXT',NULL,1,'2026-11-07 20:25:00',3,3),
(12,'Nếu có thì giá bao nhiêu vậy?','TEXT',NULL,1,'2026-11-07 20:33:00',3,3);
/*!40000 ALTER TABLE `ChatMessages` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Conversations`
--

DROP TABLE IF EXISTS `Conversations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Conversations` (
  `conversationID` int(11) NOT NULL AUTO_INCREMENT,
  `status` varchar(30) NOT NULL DEFAULT 'WAITING_FOR_REPLY',
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `customerID` int(11) NOT NULL,
  `managerID` int(11) DEFAULT NULL,
  `bookingID` int(11) DEFAULT NULL,
  PRIMARY KEY (`conversationID`),
  UNIQUE KEY `UQ_Conversations_Customer_Booking` (`customerID`,`bookingID`),
  KEY `FK_Conversations_Manager` (`managerID`),
  KEY `FK_Conversations_Bookings` (`bookingID`),
  CONSTRAINT `FK_Conversations_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`),
  CONSTRAINT `FK_Conversations_Customer` FOREIGN KEY (`customerID`) REFERENCES `Accounts` (`accountID`),
  CONSTRAINT `FK_Conversations_Manager` FOREIGN KEY (`managerID`) REFERENCES `Accounts` (`accountID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Conversations`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Conversations` WRITE;
/*!40000 ALTER TABLE `Conversations` DISABLE KEYS */;
INSERT INTO `Conversations` VALUES
(1,'COMPLETED','2026-10-02 09:00:00',1,18,NULL),
(2,'PROCESSING','2026-11-05 14:00:00',2,18,NULL),
(3,'WAITING_FOR_REPLY','2026-11-07 20:15:00',3,18,NULL);
/*!40000 ALTER TABLE `Conversations` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `EvidenceImgs`
--

DROP TABLE IF EXISTS `EvidenceImgs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `EvidenceImgs` (
  `evidenceID` int(11) NOT NULL AUTO_INCREMENT,
  `imgUrl` varchar(1000) NOT NULL,
  `feeID` int(11) NOT NULL,
  PRIMARY KEY (`evidenceID`),
  KEY `FK_EvidenceImgs_ExtraFees` (`feeID`),
  CONSTRAINT `FK_EvidenceImgs_ExtraFees` FOREIGN KEY (`feeID`) REFERENCES `ExtraFees` (`feeID`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `EvidenceImgs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `EvidenceImgs` WRITE;
/*!40000 ALTER TABLE `EvidenceImgs` DISABLE KEYS */;
INSERT INTO `EvidenceImgs` VALUES
(1,'https://example.com/mock/evidence/fee-1-1.jpg',1),
(2,'https://example.com/mock/evidence/fee-3-1.jpg',3),
(3,'https://example.com/mock/evidence/fee-3-2.jpg',3),
(4,'https://example.com/mock/evidence/fee-5-1.jpg',5),
(5,'https://example.com/mock/evidence/fee-7-1.jpg',7),
(6,'https://example.com/mock/evidence/fee-7-2.jpg',7),
(7,'https://example.com/mock/evidence/fee-9-1.jpg',9),
(8,'https://example.com/mock/evidence/fee-9-2.jpg',9),
(9,'https://example.com/mock/evidence/fee-12-1.jpg',12),
(10,'https://example.com/mock/evidence/fee-14-1.jpg',14),
(11,'https://example.com/mock/evidence/fee-18-1.jpg',18),
(12,'https://example.com/mock/evidence/fee-21-1.jpg',21),
(13,'https://example.com/mock/evidence/fee-24-1.jpg',24),
(14,'https://example.com/mock/evidence/fee-29-1.jpg',29);
/*!40000 ALTER TABLE `EvidenceImgs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ExtraFees`
--

DROP TABLE IF EXISTS `ExtraFees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ExtraFees` (
  `feeID` int(11) NOT NULL AUTO_INCREMENT,
  `amountOfFee` decimal(12,2) NOT NULL,
  `note` longtext DEFAULT NULL,
  `typeOfFeeID` int(11) NOT NULL,
  `bookingID` int(11) NOT NULL,
  `invoiceID` int(11) DEFAULT NULL,
  PRIMARY KEY (`feeID`),
  KEY `FK_ExtraFees_TypeOfFees` (`typeOfFeeID`),
  KEY `FK_ExtraFees_Bookings` (`bookingID`),
  KEY `FK_ExtraFees_Invoices` (`invoiceID`),
  CONSTRAINT `FK_ExtraFees_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`),
  CONSTRAINT `FK_ExtraFees_Invoices` FOREIGN KEY (`invoiceID`) REFERENCES `Invoices` (`invoiceID`),
  CONSTRAINT `FK_ExtraFees_TypeOfFees` FOREIGN KEY (`typeOfFeeID`) REFERENCES `TypeOfFees` (`typeOfFeeID`),
  CONSTRAINT `CK_ExtraFees_amount` CHECK (`amountOfFee` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ExtraFees`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ExtraFees` WRITE;
/*!40000 ALTER TABLE `ExtraFees` DISABLE KEYS */;
INSERT INTO `ExtraFees` VALUES
(1,150000.00,'Làm vỡ ly thủy tinh trong phòng',3,8,28),
(2,320000.00,'Gọi room service lúc nửa đêm',2,5,25),
(3,300000.00,'Làm hỏng điều khiển TV',3,13,NULL),
(4,320000.00,'Gọi room service lúc nửa đêm',2,14,NULL),
(5,300000.00,'Làm hỏng điều khiển TV',3,7,27),
(6,250000.00,'Sử dụng thêm minibar ngoài gói',2,4,24),
(7,800000.00,'Làm bẩn thảm phòng khách, cần giặt chuyên dụng',3,3,23),
(8,320000.00,'Gọi room service lúc nửa đêm',2,6,26),
(9,300000.00,'Làm hỏng điều khiển TV',3,2,22),
(10,320000.00,'Gọi room service lúc nửa đêm',2,1,21),
(11,250000.00,'Gọi minibar và cà phê sáng',2,21,30),
(12,350000.00,'Làm vỡ ly rượu vang trong phòng',3,23,33),
(13,420000.00,'Phục vụ bữa khuya tại phòng',2,26,37),
(14,500000.00,'Làm hỏng ấm siêu tốc trong phòng',3,28,40),
(15,280000.00,'Sử dụng thêm minibar ngoài gói',2,31,44),
(16,300000.00,'Giặt ủi nhanh theo yêu cầu',2,33,47),
(17,450000.00,'Phụ thu trả phòng trễ 2 giờ',2,36,51),
(18,600000.00,'Làm bẩn rèm cửa sổ phòng khách',3,38,54),
(19,240000.00,'Sử dụng thêm đồ uống minibar',2,39,56),
(20,300000.00,'Phục vụ ăn sáng tại phòng',2,43,61),
(21,400000.00,'Làm trầy bàn gỗ trang điểm',3,45,64),
(22,350000.00,'Đặt thêm giường phụ cho trẻ em',2,46,66),
(23,500000.00,'Phụ thu nhận phòng sớm 4 giờ',2,49,70),
(24,450000.00,'Làm hỏng đèn ngủ đầu giường',3,52,74),
(25,320000.00,'Sử dụng thêm minibar ngoài gói',2,55,78),
(26,260000.00,'Đặt thêm xe điện nội khu nhiều lượt',2,59,83),
(27,350000.00,'Phụ thu minibar & nước ép',2,63,88),
(28,400000.00,'Phụ thu trả phòng trễ 2 giờ',2,67,93),
(29,550000.00,'Làm vỡ bình hoa trang trí phòng khách',3,68,95),
(30,200000.00,'Sử dụng thêm minibar trong phòng',2,69,97);
/*!40000 ALTER TABLE `ExtraFees` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Floors`
--

DROP TABLE IF EXISTS `Floors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Floors` (
  `floorID` int(11) NOT NULL AUTO_INCREMENT,
  `floorNumber` int(11) NOT NULL,
  `zoneID` int(11) NOT NULL,
  PRIMARY KEY (`floorID`),
  UNIQUE KEY `UQ_Floors_zone_floor` (`zoneID`,`floorNumber`),
  CONSTRAINT `FK_Floors_Zones` FOREIGN KEY (`zoneID`) REFERENCES `Zones` (`zoneID`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Floors`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Floors` WRITE;
/*!40000 ALTER TABLE `Floors` DISABLE KEYS */;
INSERT INTO `Floors` VALUES
(1,0,1),
(2,1,1),
(3,2,1),
(4,3,1),
(5,4,1),
(6,5,1);
/*!40000 ALTER TABLE `Floors` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Invoices`
--

DROP TABLE IF EXISTS `Invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Invoices` (
  `invoiceID` int(11) NOT NULL AUTO_INCREMENT,
  `invoiceType` varchar(50) DEFAULT NULL,
  `taxPercent` decimal(5,2) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `paymentMethod` varchar(50) DEFAULT NULL,
  `note` longtext DEFAULT NULL,
  `status` varchar(30) NOT NULL,
  `createAt` datetime NOT NULL DEFAULT current_timestamp(),
  `payerBankName` varchar(100) DEFAULT NULL,
  `payerAccountLast4` char(4) DEFAULT NULL,
  `payerAccountHolder` varchar(150) DEFAULT NULL,
  `bookingID` int(11) NOT NULL,
  PRIMARY KEY (`invoiceID`),
  KEY `FK_Invoices_Bookings` (`bookingID`),
  CONSTRAINT `FK_Invoices_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`),
  CONSTRAINT `CK_Invoices_amount` CHECK (`amount` >= 0 or `invoiceType` = 'ADJUSTMENT'),
  CONSTRAINT `CK_Invoices_tax` CHECK (`taxPercent` is null or `taxPercent` >= 0 and `taxPercent` <= 100)
) ENGINE=InnoDB AUTO_INCREMENT=101 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Invoices`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Invoices` WRITE;
/*!40000 ALTER TABLE `Invoices` DISABLE KEYS */;
INSERT INTO `Invoices` VALUES
(1,'BOOKING',8.00,23382000.00,'BANK_TRANSFER',NULL,'PAID','2026-04-23 17:50:00','ACB','7851','NGUYỄN VĂN AN',1),
(2,'BOOKING',8.00,26859600.00,'BANK_TRANSFER',NULL,'PAID','2026-05-21 12:50:00','Vietcombank','7183','TRẦN THỊ BÌNH',2),
(3,'BOOKING',8.00,26740800.00,'BANK_TRANSFER',NULL,'PAID','2026-05-29 17:20:00','ACB','6750','LÊ QUỐC CƯỜNG',3),
(4,'BOOKING',8.00,26006400.00,'CASH',NULL,'PAID','2026-06-27 18:05:00',NULL,NULL,NULL,4),
(5,'BOOKING',8.00,34452000.00,'CASH',NULL,'PAID','2026-06-30 21:20:00',NULL,NULL,NULL,5),
(6,'BOOKING',8.00,17496000.00,'CASH',NULL,'PAID','2026-07-23 18:35:00',NULL,NULL,NULL,6),
(7,'BOOKING',8.00,42552000.00,'CASH',NULL,'PAID','2026-07-26 17:20:00',NULL,NULL,NULL,7),
(8,'BOOKING',8.00,16740000.00,'BANK_TRANSFER',NULL,'PAID','2026-08-15 21:35:00','BIDV','8991','LÊ QUỐC CƯỜNG',8),
(9,'BOOKING',8.00,13338000.00,'CASH',NULL,'PAID','2026-09-17 19:20:00',NULL,NULL,NULL,9),
(10,'BOOKING',8.00,16178400.00,'BANK_TRANSFER',NULL,'PAID','2026-09-26 15:50:00','ACB','5654','VŨ ĐỨC EM',10),
(11,'BOOKING',8.00,5616000.00,NULL,'Quá hạn thanh toán, đơn tự động hết hạn','EXPIRED','2026-09-26 18:35:00',NULL,NULL,NULL,11),
(12,'BOOKING',8.00,24786000.00,'CASH','Đã hoàn tiền cho khách','REFUNDED','2026-10-18 18:35:00',NULL,NULL,NULL,12),
(13,'BOOKING',8.00,41580000.00,'BANK_TRANSFER',NULL,'PAID','2026-10-22 15:35:00','Techcombank','0356','LÊ QUỐC CƯỜNG',13),
(14,'BOOKING',8.00,17766000.00,'CASH',NULL,'PAID','2026-10-31 15:20:00',NULL,NULL,NULL,14),
(15,'BOOKING',8.00,13446000.00,'BANK_TRANSFER','Khách hủy sớm trước 10 ngày, đã hoàn 100% về tài khoản thanh toán','REFUNDED','2026-10-22 09:50:00','Vietcombank','4821','VU DUC EM',15),
(16,'BOOKING',8.00,18662400.00,'CASH',NULL,'PAID','2026-11-01 10:20:00',NULL,NULL,NULL,16),
(17,'BOOKING',8.00,24408000.00,'CASH',NULL,'PAID','2026-11-02 15:05:00',NULL,NULL,NULL,17),
(18,'BOOKING',8.00,35467200.00,'CASH',NULL,'PAID','2026-11-03 08:50:00',NULL,NULL,NULL,18),
(19,'BOOKING',8.00,20736000.00,NULL,'Chờ khách thanh toán','EXPIRED','2026-11-04 18:05:00',NULL,NULL,NULL,19),
(20,'BOOKING',8.00,9180000.00,NULL,'Chờ khách thanh toán','EXPIRED','2026-11-05 10:20:00',NULL,NULL,NULL,20),
(21,'EXTRA_FEE',0.00,320000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-05-15 12:00:00',NULL,NULL,NULL,1),
(22,'EXTRA_FEE',0.00,300000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-06-05 12:00:00',NULL,NULL,NULL,2),
(23,'EXTRA_FEE',0.00,800000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-06-24 12:00:00',NULL,NULL,NULL,3),
(24,'EXTRA_FEE',0.00,250000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-07-07 12:00:00',NULL,NULL,NULL,4),
(25,'EXTRA_FEE',0.00,320000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-07-21 12:00:00',NULL,NULL,NULL,5),
(26,'EXTRA_FEE',0.00,320000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-08-04 12:00:00',NULL,NULL,NULL,6),
(27,'EXTRA_FEE',0.00,300000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-08-20 12:00:00',NULL,NULL,NULL,7),
(28,'EXTRA_FEE',0.00,150000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-09-10 12:00:00',NULL,NULL,NULL,8),
(29,'BOOKING',8.00,9180000.00,'BANK_TRANSFER',NULL,'PAID','2025-01-08 10:20:00','Vietcombank','4102','PHẠM MINH QUÂN',21),
(30,'EXTRA_FEE',0.00,250000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-01-17 11:45:00',NULL,NULL,NULL,21),
(31,'BOOKING',8.00,23166000.00,'CASH',NULL,'PAID','2025-01-20 14:35:00',NULL,NULL,NULL,22),
(32,'BOOKING',8.00,16578000.00,'VNPAY',NULL,'PAID','2025-02-05 09:25:00','Techcombank','8821','TRẦN HOÀNG NAM',23),
(33,'EXTRA_FEE',0.00,350000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-02-15 11:30:00',NULL,NULL,NULL,23),
(34,'BOOKING',8.00,12668400.00,'BANK_TRANSFER',NULL,'PAID','2025-03-04 16:05:00','ACB','3319','LÊ NGỌC ÁNH',24),
(35,'BOOKING',8.00,5832000.00,'BANK_TRANSFER','Khách hủy đơn (50% phí phạt)','REFUNDED','2025-03-18 11:05:00','MB Bank','5501','VÕ THÀNH ĐẠT',25),
(36,'BOOKING',8.00,29484000.00,'VNPAY',NULL,'PAID','2025-04-06 13:15:00','Vietcombank','7710','ĐINH THÙY DUNG',26),
(37,'EXTRA_FEE',0.00,420000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-04-15 11:50:00',NULL,NULL,NULL,26),
(38,'BOOKING',8.00,19936800.00,'BANK_TRANSFER',NULL,'PAID','2025-05-03 15:45:00','BIDV','6104','BÙI ANH TUẤN',27),
(39,'BOOKING',8.00,20682000.00,'CASH',NULL,'PAID','2025-06-08 10:30:00',NULL,NULL,NULL,28),
(40,'EXTRA_FEE',0.00,500000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-06-18 11:40:00',NULL,NULL,NULL,28),
(41,'BOOKING',8.00,44496000.00,'VNPAY',NULL,'PAID','2025-07-02 18:15:00','Techcombank','1920','HUỲNH GIA BẢO',29),
(42,'BOOKING',8.00,3240000.00,'VNPAY','Khách không đến nhận phòng, thu 100% phí phạt','PAID','2025-07-19 08:35:00','VPBank','4490','TRƯƠNG HỒNG NHUNG',30),
(43,'BOOKING',8.00,13554000.00,'BANK_TRANSFER',NULL,'PAID','2025-08-05 11:25:00','Vietcombank','4102','PHẠM MINH QUÂN',31),
(44,'EXTRA_FEE',0.00,280000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-08-14 11:30:00',NULL,NULL,NULL,31),
(45,'BOOKING',8.00,9396000.00,'CASH',NULL,'PAID','2025-09-07 14:05:00',NULL,NULL,NULL,32),
(46,'BOOKING',8.00,22485600.00,'VNPAY',NULL,'PAID','2025-10-04 09:50:00','Techcombank','8821','TRẦN HOÀNG NAM',33),
(47,'EXTRA_FEE',0.00,300000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-10-13 11:20:00',NULL,NULL,NULL,33),
(48,'BOOKING',8.00,18630000.00,'BANK_TRANSFER',NULL,'PAID','2025-11-02 16:25:00','ACB','3319','LÊ NGỌC ÁNH',34),
(49,'BOOKING',8.00,5940000.00,'CASH','Khách hủy đơn (50% phí phạt)','REFUNDED','2025-11-18 10:20:00',NULL,NULL,NULL,35),
(50,'BOOKING',8.00,19872000.00,'VNPAY',NULL,'PAID','2025-11-28 09:35:00','MB Bank','5501','VÕ THÀNH ĐẠT',36),
(51,'EXTRA_FEE',0.00,450000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-12-03 13:30:00',NULL,NULL,NULL,36),
(52,'BOOKING',8.00,23436000.00,'BANK_TRANSFER',NULL,'PAID','2025-12-10 14:55:00','BIDV','6104','BÙI ANH TUẤN',37),
(53,'BOOKING',8.00,50328000.00,'VNPAY',NULL,'PAID','2025-12-20 11:15:00','Vietcombank','2214','ĐOÀN KHÁNH VY',38),
(54,'EXTRA_FEE',0.00,600000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2025-12-30 11:45:00',NULL,NULL,NULL,38),
(55,'BOOKING',8.00,8640000.00,'VNPAY',NULL,'PAID','2026-01-05 10:05:00','Techcombank','9012','PHAN QUỐC TRUNG',39),
(56,'EXTRA_FEE',0.00,240000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-01-12 11:30:00',NULL,NULL,NULL,39),
(57,'BOOKING',8.00,22140000.00,'BANK_TRANSFER',NULL,'PAID','2026-01-16 15:25:00','Vietcombank','3341','HUỲNH GIA BẢO',40),
(58,'BOOKING',8.00,28188000.00,'VNPAY',NULL,'PAID','2026-02-01 09:45:00','ACB','7120','NGÔ THANH HUYỀN',41),
(59,'BOOKING',8.00,3888000.00,'BANK_TRANSFER','Khách hủy đơn (50% phí phạt)','REFUNDED','2026-02-10 11:20:00','MB Bank','1189','TRƯƠNG HỒNG NHUNG',42),
(60,'BOOKING',8.00,12668400.00,'CASH',NULL,'PAID','2026-02-14 14:35:00',NULL,NULL,NULL,43),
(61,'EXTRA_FEE',0.00,300000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-02-21 11:20:00',NULL,NULL,NULL,43),
(62,'BOOKING',8.00,15303600.00,'VNPAY',NULL,'PAID','2026-03-02 08:55:00','Vietcombank','5560','ĐẶNG HẢI LONG',44),
(63,'BOOKING',8.00,13554000.00,'BANK_TRANSFER',NULL,'PAID','2026-03-18 16:50:00','BIDV','8201','NGÔ THU TRANG',45),
(64,'EXTRA_FEE',0.00,400000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-03-26 11:40:00',NULL,NULL,NULL,45),
(65,'BOOKING',8.00,25488000.00,'VNPAY',NULL,'PAID','2026-04-09 13:25:00','Techcombank','3045','DƯƠNG TUẤN KIỆT',46),
(66,'EXTRA_FEE',0.00,350000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-04-18 11:30:00',NULL,NULL,NULL,46),
(67,'BOOKING',8.00,5940000.00,'VNPAY','Khách hủy đơn (50% phí phạt)','REFUNDED','2026-06-10 10:05:00','Vietcombank','4102','PHẠM MINH QUÂN',47),
(68,'BOOKING',8.00,8100000.00,'BANK_TRANSFER','Khách không đến nhận phòng, thu 100% phí phạt','PAID','2026-08-18 09:35:00','ACB','6632','NGUYỄN THỊ MAI',48),
(69,'BOOKING',8.00,40608000.00,'VNPAY',NULL,'PAID','2026-10-28 11:05:00','Techcombank','8821','TRẦN HOÀNG NAM',49),
(70,'EXTRA_FEE',0.00,500000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-11-04 11:15:00',NULL,NULL,NULL,49),
(71,'BOOKING',8.00,7236000.00,'CASH',NULL,'PAID','2026-11-03 14:20:00',NULL,NULL,NULL,50),
(72,'BOOKING',8.00,3888000.00,'VNPAY','Khách hủy đơn (50% phí phạt)','REFUNDED','2026-11-08 09:50:00','MB Bank','5501','VÕ THÀNH ĐẠT',51),
(73,'BOOKING',8.00,12776400.00,'BANK_TRANSFER',NULL,'PAID','2026-11-10 16:25:00','Vietcombank','9941','ĐINH THÙY DUNG',52),
(74,'EXTRA_FEE',0.00,450000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-11-18 11:30:00',NULL,NULL,NULL,52),
(75,'BOOKING',8.00,3996000.00,'CASH',NULL,'PAID','2026-11-12 10:35:00',NULL,NULL,NULL,53),
(76,'BOOKING',8.00,8856000.00,'VNPAY',NULL,'PAID','2026-11-14 13:50:00','ACB','4018','ĐOÀN KHÁNH VY',54),
(77,'BOOKING',8.00,23220000.00,'BANK_TRANSFER',NULL,'PAID','2026-11-15 15:15:00','BIDV','7720','HUỲNH GIA BẢO',55),
(78,'EXTRA_FEE',0.00,320000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-11-22 11:40:00',NULL,NULL,NULL,55),
(79,'BOOKING',8.00,3801600.00,'CASH',NULL,'PAID','2026-11-17 09:05:00',NULL,NULL,NULL,56),
(80,'BOOKING',8.00,20628000.00,'VNPAY',NULL,'PAID','2026-11-18 11:30:00','Techcombank','9012','PHAN QUỐC TRUNG',57),
(81,'BOOKING',8.00,5832000.00,'VNPAY','Khách hủy đơn (50% phí phạt)','REFUNDED','2026-11-20 14:20:00','ACB','7120','NGÔ THANH HUYỀN',58),
(82,'BOOKING',8.00,10076400.00,'BANK_TRANSFER',NULL,'PAID','2026-11-19 17:05:00','Vietcombank','3105','LÝ NHẬT MINH',59),
(83,'EXTRA_FEE',0.00,260000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-11-25 11:30:00',NULL,NULL,NULL,59),
(84,'BOOKING',8.00,5886000.00,'CASH',NULL,'PAID','2026-11-21 10:45:00',NULL,NULL,NULL,60),
(85,'BOOKING',8.00,9504000.00,'VNPAY',NULL,'PAID','2026-11-22 09:25:00','Vietcombank','5560','BÙI THANH GIANG',61),
(86,'BOOKING',8.00,23349600.00,'BANK_TRANSFER',NULL,'PAID','2026-11-23 14:15:00','BIDV','8201','ĐẶNG HẢI LONG',62),
(87,'BOOKING',8.00,9342000.00,'CASH',NULL,'PAID','2026-11-24 11:35:00',NULL,NULL,NULL,63),
(88,'EXTRA_FEE',0.00,350000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-11-29 11:45:00',NULL,NULL,NULL,63),
(89,'BOOKING',8.00,36828000.00,'VNPAY',NULL,'PAID','2026-11-25 16:05:00','Techcombank','3045','DƯƠNG TUẤN KIỆT',64),
(90,'BOOKING',8.00,5832000.00,'BANK_TRANSFER',NULL,'PAID','2026-11-26 10:20:00','Vietcombank','4102','PHẠM MINH QUÂN',65),
(91,'BOOKING',8.00,3888000.00,'VNPAY','Khách hủy đơn (50% phí phạt)','REFUNDED','2026-11-27 13:25:00','ACB','6632','NGUYỄN THỊ MAI',66),
(92,'BOOKING',8.00,23220000.00,'VNPAY',NULL,'PAID','2026-11-27 15:45:00','Techcombank','8821','TRẦN HOÀNG NAM',67),
(93,'EXTRA_FEE',0.00,400000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-12-02 14:00:00',NULL,NULL,NULL,67),
(94,'BOOKING',8.00,36482400.00,'VNPAY',NULL,'PAID','2026-11-29 10:05:00','ACB','3319','LÊ NGỌC ÁNH',68),
(95,'EXTRA_FEE',0.00,550000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-12-03 11:30:00',NULL,NULL,NULL,68),
(96,'BOOKING',8.00,6696000.00,'CASH',NULL,'PAID','2026-11-30 14:25:00',NULL,NULL,NULL,69),
(97,'EXTRA_FEE',0.00,200000.00,'CASH','Phụ thu phát sinh khi trả phòng (không tính thuế)','PAID','2026-12-03 11:40:00',NULL,NULL,NULL,69),
(98,'BOOKING',8.00,5940000.00,'BANK_TRANSFER','Khách không đến nhận phòng, thu 100% phí phạt','PAID','2026-11-30 18:05:00','Vietcombank','9941','ĐINH THÙY DUNG',70),
(99,'BOOKING',8.00,13878000.00,'VNPAY',NULL,'PAID','2026-12-03 09:20:00','BIDV','7720','BÙI ANH TUẤN',71),
(100,'ADJUSTMENT',8.00,28350000.00,'CASH','Thu thêm chênh lệch khi đổi ngày lưu trú tại quầy','UNPAID','2026-12-04 09:08:50',NULL,NULL,NULL,71);
/*!40000 ALTER TABLE `Invoices` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `PaymentTransactions`
--

DROP TABLE IF EXISTS `PaymentTransactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `PaymentTransactions` (
  `transactionID` int(11) NOT NULL AUTO_INCREMENT,
  `txnRef` varchar(50) NOT NULL,
  `gateway` varchar(30) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` varchar(20) NOT NULL,
  `gatewayTransactionNo` varchar(50) DEFAULT NULL,
  `bankCode` varchar(30) DEFAULT NULL,
  `responseCode` varchar(10) DEFAULT NULL,
  `needsRefund` tinyint(1) NOT NULL DEFAULT 0,
  `rawData` longtext DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `paidAt` datetime DEFAULT NULL,
  `bookingID` int(11) NOT NULL,
  `invoiceID` int(11) NOT NULL,
  PRIMARY KEY (`transactionID`),
  UNIQUE KEY `UQ_PaymentTransactions_txnRef` (`txnRef`),
  KEY `FK_PaymentTransactions_Invoices` (`invoiceID`),
  KEY `IX_PaymentTransactions_booking_status` (`bookingID`,`status`),
  CONSTRAINT `FK_PaymentTransactions_Bookings` FOREIGN KEY (`bookingID`) REFERENCES `Bookings` (`bookingID`),
  CONSTRAINT `FK_PaymentTransactions_Invoices` FOREIGN KEY (`invoiceID`) REFERENCES `Invoices` (`invoiceID`),
  CONSTRAINT `CK_PaymentTransactions_amount` CHECK (`amount` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `PaymentTransactions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `PaymentTransactions` WRITE;
/*!40000 ALTER TABLE `PaymentTransactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `PaymentTransactions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `PromotionalProgramImages`
--

DROP TABLE IF EXISTS `PromotionalProgramImages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `PromotionalProgramImages` (
  `promotionalProgramImgID` int(11) NOT NULL AUTO_INCREMENT,
  `imgUrl` varchar(1000) NOT NULL,
  `voucherID` int(11) NOT NULL,
  PRIMARY KEY (`promotionalProgramImgID`),
  KEY `FK_PromotionalProgramImages_Vouchers` (`voucherID`),
  CONSTRAINT `FK_PromotionalProgramImages_Vouchers` FOREIGN KEY (`voucherID`) REFERENCES `Vouchers` (`voucherID`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `PromotionalProgramImages`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `PromotionalProgramImages` WRITE;
/*!40000 ALTER TABLE `PromotionalProgramImages` DISABLE KEYS */;
INSERT INTO `PromotionalProgramImages` VALUES
(1,'https://example.com/mock/promotions/welcome10-banner-1.jpg',1),
(2,'https://example.com/mock/promotions/welcome10-banner-2.jpg',1),
(3,'https://example.com/mock/promotions/summer15-banner-1.jpg',2),
(4,'https://example.com/mock/promotions/summer15-banner-2.jpg',2),
(5,'https://example.com/mock/promotions/autumn20-banner-1.jpg',3),
(6,'https://example.com/mock/promotions/autumn20-banner-2.jpg',3),
(7,'https://example.com/mock/promotions/tet2027-banner-1.jpg',4),
(8,'https://example.com/mock/promotions/tet2027-banner-2.jpg',4),
(9,'https://example.com/mock/promotions/flash30-banner-1.jpg',5),
(10,'https://example.com/mock/promotions/flash30-banner-2.jpg',5);
/*!40000 ALTER TABLE `PromotionalProgramImages` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ReviewEditLogs`
--

DROP TABLE IF EXISTS `ReviewEditLogs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ReviewEditLogs` (
  `logID` int(11) NOT NULL AUTO_INCREMENT,
  `reviewID` int(11) NOT NULL,
  `accountID` int(11) NOT NULL,
  `oldRating` int(11) NOT NULL,
  `oldComment` longtext DEFAULT NULL,
  `newRating` int(11) NOT NULL,
  `newComment` longtext DEFAULT NULL,
  `editedAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`logID`),
  KEY `FK_ReviewEditLogs_Reviews` (`reviewID`),
  KEY `FK_ReviewEditLogs_Accounts` (`accountID`),
  CONSTRAINT `FK_ReviewEditLogs_Accounts` FOREIGN KEY (`accountID`) REFERENCES `Accounts` (`accountID`),
  CONSTRAINT `FK_ReviewEditLogs_Reviews` FOREIGN KEY (`reviewID`) REFERENCES `Reviews` (`reviewID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ReviewEditLogs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ReviewEditLogs` WRITE;
/*!40000 ALTER TABLE `ReviewEditLogs` DISABLE KEYS */;
/*!40000 ALTER TABLE `ReviewEditLogs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Reviews`
--

DROP TABLE IF EXISTS `Reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Reviews` (
  `reviewID` int(11) NOT NULL AUTO_INCREMENT,
  `rating` int(11) NOT NULL,
  `comment` longtext DEFAULT NULL,
  `createAt` datetime NOT NULL DEFAULT current_timestamp(),
  `updatedAt` datetime DEFAULT NULL,
  `accountID` int(11) NOT NULL,
  `bookingDetailID` int(11) NOT NULL,
  PRIMARY KEY (`reviewID`),
  UNIQUE KEY `UQ_Reviews_bookingDetail` (`bookingDetailID`),
  KEY `FK_Reviews_Accounts` (`accountID`),
  CONSTRAINT `FK_Reviews_Accounts` FOREIGN KEY (`accountID`) REFERENCES `Accounts` (`accountID`),
  CONSTRAINT `FK_Reviews_BookingDetails` FOREIGN KEY (`bookingDetailID`) REFERENCES `BookingDetails` (`detailID`),
  CONSTRAINT `CK_Reviews_rating` CHECK (`rating` between 1 and 5)
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Reviews`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Reviews` WRITE;
/*!40000 ALTER TABLE `Reviews` DISABLE KEYS */;
INSERT INTO `Reviews` VALUES
(1,5,'Kỳ nghỉ hoàn hảo, chắc chắn sẽ quay lại.','2026-05-15 20:48:00',NULL,1,1),
(2,5,'Dịch vụ 5 sao đúng nghĩa, bữa sáng rất ngon.','2026-06-06 22:52:00',NULL,2,2),
(3,5,'Dịch vụ 5 sao đúng nghĩa, bữa sáng rất ngon.','2026-06-06 19:51:00',NULL,2,3),
(4,5,'Kỳ nghỉ hoàn hảo, chắc chắn sẽ quay lại.','2026-06-24 11:00:00',NULL,3,4),
(5,4,'Phòng rộng, tiện nghi tốt, chỉ hơi ồn vào buổi tối.','2026-07-10 19:26:00',NULL,4,5),
(6,4,'Hồ bơi đẹp, check-in hơi lâu một chút.','2026-07-09 10:47:00',NULL,4,6),
(7,4,'Phòng rộng, tiện nghi tốt, chỉ hơi ồn vào buổi tối.','2026-07-09 12:07:00',NULL,4,7),
(8,5,'Phòng sạch đẹp, view tuyệt vời, nhân viên rất thân thiện!','2026-07-23 18:43:00',NULL,5,8),
(9,4,'Rất hài lòng, wifi có lúc hơi chậm.','2026-08-05 13:47:00',NULL,1,9),
(10,5,'Phòng sạch đẹp, view tuyệt vời, nhân viên rất thân thiện!','2026-08-06 20:11:00',NULL,1,10),
(11,4,'Rất hài lòng, wifi có lúc hơi chậm.','2026-08-20 12:42:00',NULL,2,11),
(12,5,'Phòng sạch đẹp, view tuyệt vời, nhân viên rất thân thiện!','2026-09-13 10:04:00',NULL,3,12),
(13,5,'Dịch vụ 5 sao đúng nghĩa, bữa sáng rất ngon.','2026-09-12 11:26:00',NULL,3,13),
(14,3,'Phòng ổn so với giá tiền, cần cải thiện điều hòa.','2026-10-01 18:18:00',NULL,4,14),
(15,3,'Tạm được, dọn phòng chưa đúng giờ.','2026-10-16 16:37:00',NULL,5,15),
(16,5,'Phòng sạch đẹp, view tuyệt vời, nhân viên rất thân thiện!','2026-10-18 16:51:00',NULL,5,16),
(17,5,'Kỳ nghỉ hoàn hảo, chắc chắn sẽ quay lại.','2026-10-18 16:49:00',NULL,5,17),
(18,5,'Không gian yên tĩnh đầu năm, nhân viên phục vụ chu đáo.','2025-01-17 16:30:00',NULL,21,34),
(19,4,'Phòng sạch sẽ, gia đình rất thích.','2025-01-28 16:30:00',NULL,22,35),
(20,5,'View biển tầng 3 cực kỳ đẹp.','2025-01-28 16:30:00',NULL,22,36),
(21,5,'Kỳ nghỉ Valentine lãng mạn và đáng nhớ.','2025-02-15 16:30:00',NULL,23,37),
(22,4,'Phòng VIP 3 giường rộng rãi cho nhóm bạn.','2025-03-14 16:30:00',NULL,24,38),
(23,5,'Phòng President đẳng cấp, quản gia hỗ trợ rất nhanh.','2025-04-15 16:30:00',NULL,26,40),
(24,5,'Lặn ngắm san hô rất vui, phòng đẹp.','2025-05-14 16:30:00',NULL,27,41),
(25,4,'Tiệc BBQ bãi biển ngon, hơi đông khách vào cuối tuần.','2025-06-18 16:30:00',NULL,28,42),
(26,5,'Trải nghiệm mùa hè tuyệt vời tại Lubaki.','2025-07-12 16:30:00',NULL,29,43),
(27,5,'Mọi thứ đều chỉn chu từ đón sân bay đến lúc trả phòng.','2025-08-14 16:30:00',NULL,21,45),
(28,4,'Sân tennis đẹp, có đèn đánh buổi tối rất mát.','2025-09-17 16:30:00',NULL,22,46),
(29,5,'Dịch vụ câu mực đêm rất thú vị.','2025-10-13 16:30:00',NULL,23,47),
(30,4,'Phòng đôi VIP thoải mái.','2025-10-13 16:30:00',NULL,23,48),
(31,5,'Bồn ngâm thảo dược giúp thư giãn sau chuyến bay.','2025-11-12 16:30:00',NULL,24,49),
(32,5,'Phòng President yên tĩnh, view biển ban đêm tuyệt đẹp.','2025-12-03 16:30:00',NULL,25,51),
(33,5,'Lớp nấu ăn món Việt rất hấp dẫn.','2025-12-19 16:30:00',NULL,27,52),
(34,5,'Đón năm mới sớm tại resort quá tuyệt vời!','2025-12-30 16:30:00',NULL,28,53),
(35,5,'Đầu năm nghỉ dưỡng thoải mái, áp dụng mã WELCOME10 tiện lợi.','2026-01-12 16:30:00',NULL,31,54),
(36,5,'Gia đình đi Vinwonders rất vui, xe đưa đón đúng giờ.','2026-01-25 16:30:00',NULL,29,55),
(37,5,'Dịch vụ đẳng cấp 5 sao.','2026-02-08 16:30:00',NULL,32,56),
(38,4,'Phòng đẹp, nhân viên nhiệt tình.','2026-02-21 16:30:00',NULL,6,58),
(39,5,'Tour 4 đảo tuyệt vời, phòng VIP rất thoáng.','2026-03-10 16:30:00',NULL,7,59),
(40,4,'Lớp Yoga hướng biển buổi sáng rất thư giãn.','2026-03-26 16:30:00',NULL,8,60),
(41,5,'Tháng 4 thời tiết đẹp, resort rất sạch sẽ.','2026-04-18 16:30:00',NULL,9,61),
(42,5,'Trải nghiệm phòng President đôi quá tuyệt!','2026-11-04 16:30:00',NULL,23,64),
(43,5,'Spa massage rất dễ chịu.','2026-11-09 16:30:00',NULL,24,65),
(44,4,'Phòng 3 giường rộng rãi, view hồ bơi đẹp.','2026-11-18 16:30:00',NULL,26,67),
(45,4,'Phòng Standard gọn gàng, giá hợp lý.','2026-11-20 16:30:00',NULL,27,68),
(46,5,'Dịch vụ đưa đón sân bay chu đáo.','2026-11-21 16:30:00',NULL,28,69),
(47,5,'Phòng Luxury sang trọng, bữa tối BBQ rất ngon.','2026-11-22 16:30:00',NULL,29,70),
(48,4,'Bãi biển riêng sạch đẹp.','2026-11-23 16:30:00',NULL,30,71),
(49,5,'Phòng President xứng đáng từng đồng.','2026-11-24 16:30:00',NULL,31,72),
(50,5,'Rất hài lòng với chất lượng phòng VIP.','2026-11-25 16:30:00',NULL,33,74),
(51,4,'Phòng 3 giường thoải mái cho gia đình nhỏ.','2026-11-26 16:30:00',NULL,34,75),
(52,5,'Check-in nhanh, phòng hướng biển rất thoáng.','2026-11-27 16:30:00',NULL,6,76),
(53,5,'Cả nhóm bạn có kỳ nghỉ đáng nhớ.','2026-11-28 16:30:00',NULL,7,77),
(54,4,'Phòng đôi rộng rãi.','2026-11-28 16:30:00',NULL,7,78),
(55,5,'Rất thích liệu trình ngâm thảo dược.','2026-11-29 16:30:00',NULL,8,79),
(56,5,'Dịch vụ President 5 sao xuất sắc!','2026-11-30 16:30:00',NULL,9,80),
(57,4,'Phòng VIP tầng 2 view hồ bơi rất đẹp.','2026-12-01 16:30:00',NULL,21,81),
(58,5,'Phòng Luxury đôi rộng và rất sạch, đồ ăn biển tươi ngon.','2026-12-02 16:30:00',NULL,23,83),
(59,5,'Phòng President đẳng cấp, cả gia đình rất hài lòng.','2026-12-03 16:30:00',NULL,24,84),
(60,5,'Phòng VIP gọn gàng, tiện nghi đầy đủ.','2026-12-03 16:30:00',NULL,24,85),
(61,4,'Trải nghiệm chèo SUP và phòng Standard rất tốt.','2026-12-03 16:30:00',NULL,25,86);
/*!40000 ALTER TABLE `Reviews` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `RoomImages`
--

DROP TABLE IF EXISTS `RoomImages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `RoomImages` (
  `imageID` int(11) NOT NULL AUTO_INCREMENT,
  `imgUrl` varchar(1000) NOT NULL,
  `roomID` int(11) NOT NULL,
  PRIMARY KEY (`imageID`),
  KEY `FK_RoomImages_Rooms` (`roomID`),
  CONSTRAINT `FK_RoomImages_Rooms` FOREIGN KEY (`roomID`) REFERENCES `Rooms` (`roomID`)
) ENGINE=InnoDB AUTO_INCREMENT=91 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `RoomImages`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `RoomImages` WRITE;
/*!40000 ALTER TABLE `RoomImages` DISABLE KEYS */;
INSERT INTO `RoomImages` VALUES
(1,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',1),
(2,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',1),
(3,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',2),
(4,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',2),
(5,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',3),
(6,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',3),
(7,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',4),
(8,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',4),
(9,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',5),
(10,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',5),
(11,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',6),
(12,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',6),
(13,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',7),
(14,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',7),
(15,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',8),
(16,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',8),
(17,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',9),
(18,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',9),
(19,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',10),
(20,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',10),
(21,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',11),
(22,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',11),
(23,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',12),
(24,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',12),
(25,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',13),
(26,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',13),
(27,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',14),
(28,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',14),
(29,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',15),
(30,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',15),
(31,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',16),
(32,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',16),
(33,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',17),
(34,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',17),
(35,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',18),
(36,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',18),
(37,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',19),
(38,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',19),
(39,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',20),
(40,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',20),
(41,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',21),
(42,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',21),
(43,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',22),
(44,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',22),
(45,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',23),
(46,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',23),
(47,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',24),
(48,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',24),
(49,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',25),
(50,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',25),
(51,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',26),
(52,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',26),
(53,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',27),
(54,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',27),
(55,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',28),
(56,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',28),
(57,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',29),
(58,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',29),
(59,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',30),
(60,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',30),
(61,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',31),
(62,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',31),
(63,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',32),
(64,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',32),
(65,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',33),
(66,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',33),
(67,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',34),
(68,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',34),
(69,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',35),
(70,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',35),
(71,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',36),
(72,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',36),
(73,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',37),
(74,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',37),
(75,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',38),
(76,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',38),
(77,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',39),
(78,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',39),
(79,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',40),
(80,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',40),
(81,'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',41),
(82,'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80',41),
(83,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',42),
(84,'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=80',42),
(85,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80',43),
(86,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80',43),
(87,'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80',44),
(88,'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=80',44),
(89,'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',45),
(90,'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',45);
/*!40000 ALTER TABLE `RoomImages` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `RoomTypes`
--

DROP TABLE IF EXISTS `RoomTypes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `RoomTypes` (
  `roomTypeID` int(11) NOT NULL AUTO_INCREMENT,
  `typeName` varchar(100) NOT NULL,
  `maxCapacity` int(11) NOT NULL,
  `basePriceOfRoomType` decimal(12,2) NOT NULL,
  `areaM2` int(11) DEFAULT NULL,
  `bedInfo` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`roomTypeID`),
  CONSTRAINT `CK_RoomTypes_capacity` CHECK (`maxCapacity` > 0),
  CONSTRAINT `CK_RoomTypes_price` CHECK (`basePriceOfRoomType` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `RoomTypes`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `RoomTypes` WRITE;
/*!40000 ALTER TABLE `RoomTypes` DISABLE KEYS */;
INSERT INTO `RoomTypes` VALUES
(1,'Standard - Phòng đơn',2,1500000.00,32,'1 giường King Size'),
(2,'Standard - Phòng đôi',4,2400000.00,45,'2 giường Queen Size'),
(3,'Standard - Phòng 3 giường',3,2100000.00,42,'3 giường đơn'),
(4,'VIP - Phòng đơn',2,2400000.00,42,'1 giường King Size'),
(5,'VIP - Phòng đôi',4,3840000.00,55,'2 giường Queen Size'),
(6,'VIP - Phòng 3 giường',3,3360000.00,52,'3 giường đơn'),
(7,'Luxury - Phòng đơn',2,3750000.00,57,'1 giường King Size'),
(8,'Luxury - Phòng đôi',4,6000000.00,70,'2 giường Queen Size'),
(9,'Luxury - Phòng 3 giường',3,5250000.00,67,'3 giường đơn'),
(10,'President - Phòng đơn',2,7500000.00,92,'1 giường King Size'),
(11,'President - Phòng đôi',4,12000000.00,105,'2 giường Queen Size'),
(12,'President - Phòng 3 giường',3,10500000.00,102,'3 giường đơn');
/*!40000 ALTER TABLE `RoomTypes` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Rooms`
--

DROP TABLE IF EXISTS `Rooms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Rooms` (
  `roomID` int(11) NOT NULL AUTO_INCREMENT,
  `roomNumber` varchar(20) NOT NULL,
  `roomName` varchar(150) DEFAULT NULL,
  `description` longtext DEFAULT NULL,
  `basePrice` decimal(12,2) NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'ACTIVE',
  `floorID` int(11) NOT NULL,
  `roomTypeID` int(11) NOT NULL,
  PRIMARY KEY (`roomID`),
  UNIQUE KEY `UQ_Rooms_roomNumber` (`roomNumber`),
  KEY `FK_Rooms_Floors` (`floorID`),
  KEY `FK_Rooms_RoomTypes` (`roomTypeID`),
  CONSTRAINT `FK_Rooms_Floors` FOREIGN KEY (`floorID`) REFERENCES `Floors` (`floorID`),
  CONSTRAINT `FK_Rooms_RoomTypes` FOREIGN KEY (`roomTypeID`) REFERENCES `RoomTypes` (`roomTypeID`),
  CONSTRAINT `CK_Rooms_basePrice` CHECK (`basePrice` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Rooms`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Rooms` WRITE;
/*!40000 ALTER TABLE `Rooms` DISABLE KEYS */;
INSERT INTO `Rooms` VALUES
(1,'101','Standard Phòng đơn 101','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',1500000.00,'ACTIVE',2,1),
(2,'102','Standard Phòng đơn 102','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',1500000.00,'ACTIVE',2,1),
(3,'103','Standard Phòng đơn 103','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',1500000.00,'ACTIVE',2,1),
(4,'104','Standard Phòng đơn 104','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',1500000.00,'ACTIVE',2,1),
(5,'105','Standard Phòng đơn 105','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',1500000.00,'ACTIVE',2,1),
(6,'106','Standard Phòng đơn 106','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',1500000.00,'ACTIVE',2,1),
(7,'107','Standard Phòng đôi 107','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2400000.00,'ACTIVE',2,2),
(8,'108','Standard Phòng đôi 108','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2400000.00,'ACTIVE',2,2),
(9,'109','Standard Phòng đôi 109','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2400000.00,'ACTIVE',2,2),
(10,'110','Standard Phòng đôi 110','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2400000.00,'ACTIVE',2,2),
(11,'111','Standard Phòng đôi 111','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2400000.00,'ACTIVE',2,2),
(12,'112','Standard Phòng 3 giường 112','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2100000.00,'ACTIVE',2,3),
(13,'113','Standard Phòng 3 giường 113','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2100000.00,'ACTIVE',2,3),
(14,'114','Standard Phòng 3 giường 114','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2100000.00,'ACTIVE',2,3),
(15,'115','Standard Phòng 3 giường 115','Phòng tiêu chuẩn ấm cúng, đầy đủ tiện nghi, hướng vườn nhiệt đới.',2100000.00,'OUT_OF_SERVICE',2,3),
(16,'201','VIP Phòng đơn 201','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',2400000.00,'ACTIVE',3,4),
(17,'202','VIP Phòng đơn 202','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',2400000.00,'ACTIVE',3,4),
(18,'203','VIP Phòng đơn 203','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',2400000.00,'ACTIVE',3,4),
(19,'204','VIP Phòng đơn 204','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',2400000.00,'ACTIVE',3,4),
(20,'205','VIP Phòng đơn 205','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',2400000.00,'ACTIVE',3,4),
(21,'206','VIP Phòng đơn 206','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',2400000.00,'ACTIVE',3,4),
(22,'207','VIP Phòng đôi 207','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3840000.00,'ACTIVE',3,5),
(23,'208','VIP Phòng đôi 208','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3840000.00,'ACTIVE',3,5),
(24,'209','VIP Phòng đôi 209','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3840000.00,'ACTIVE',3,5),
(25,'210','VIP Phòng đôi 210','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3840000.00,'ACTIVE',3,5),
(26,'211','VIP Phòng đôi 211','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3840000.00,'ACTIVE',3,5),
(27,'212','VIP Phòng 3 giường 212','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3360000.00,'ACTIVE',3,6),
(28,'213','VIP Phòng 3 giường 213','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3360000.00,'ACTIVE',3,6),
(29,'214','VIP Phòng 3 giường 214','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3360000.00,'ACTIVE',3,6),
(30,'215','VIP Phòng 3 giường 215','Phòng VIP rộng rãi với ban công riêng hướng hồ bơi vô cực.',3360000.00,'INACTIVE',3,6),
(31,'301','Luxury Phòng đơn 301','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',3750000.00,'ACTIVE',4,7),
(32,'302','Luxury Phòng đơn 302','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',3750000.00,'ACTIVE',4,7),
(33,'303','Luxury Phòng đơn 303','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',3750000.00,'ACTIVE',4,7),
(34,'304','Luxury Phòng đơn 304','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',3750000.00,'ACTIVE',4,7),
(35,'305','Luxury Phòng đôi 305','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',6000000.00,'ACTIVE',4,8),
(36,'306','Luxury Phòng đôi 306','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',6000000.00,'ACTIVE',4,8),
(37,'307','Luxury Phòng đôi 307','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',6000000.00,'ACTIVE',4,8),
(38,'308','Luxury Phòng 3 giường 308','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',5250000.00,'ACTIVE',4,9),
(39,'309','Luxury Phòng 3 giường 309','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',5250000.00,'ACTIVE',4,9),
(40,'310','Luxury Phòng 3 giường 310','Phòng Luxury nội thất cao cấp, tầm nhìn toàn cảnh biển.',5250000.00,'OUT_OF_SERVICE',4,9),
(41,'401','President Phòng đơn 401','Phòng Tổng thống trên tầng cao nhất, phòng khách riêng và quản gia 24/7.',7500000.00,'ACTIVE',5,10),
(42,'402','President Phòng đơn 402','Phòng Tổng thống trên tầng cao nhất, phòng khách riêng và quản gia 24/7.',7500000.00,'ACTIVE',5,10),
(43,'403','President Phòng đôi 403','Phòng Tổng thống trên tầng cao nhất, phòng khách riêng và quản gia 24/7.',12000000.00,'ACTIVE',5,11),
(44,'404','President Phòng đôi 404','Phòng Tổng thống trên tầng cao nhất, phòng khách riêng và quản gia 24/7.',12000000.00,'ACTIVE',5,11),
(45,'405','President Phòng 3 giường 405','Phòng Tổng thống trên tầng cao nhất, phòng khách riêng và quản gia 24/7.',10500000.00,'ACTIVE',5,12);
/*!40000 ALTER TABLE `Rooms` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Services`
--

DROP TABLE IF EXISTS `Services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Services` (
  `serviceID` int(11) NOT NULL AUTO_INCREMENT,
  `serviceName` varchar(150) NOT NULL,
  `serviceDescription` longtext DEFAULT NULL,
  `imgUrl` varchar(255) DEFAULT NULL,
  `servicePrice` decimal(12,2) NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'ACTIVE',
  `serviceTypeID` int(11) NOT NULL,
  PRIMARY KEY (`serviceID`),
  KEY `FK_Services_TypeOfService` (`serviceTypeID`),
  CONSTRAINT `FK_Services_TypeOfService` FOREIGN KEY (`serviceTypeID`) REFERENCES `TypeOfService` (`serviceTypeID`),
  CONSTRAINT `CK_Services_price` CHECK (`servicePrice` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Services`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Services` WRITE;
/*!40000 ALTER TABLE `Services` DISABLE KEYS */;
INSERT INTO `Services` VALUES
(1,'Massage body 60 phút','Massage toàn thân với tinh dầu thiên nhiên',NULL,600000.00,'ACTIVE',1),
(2,'Massage đá nóng 90 phút','Liệu pháp đá nóng giúp lưu thông khí huyết',NULL,900000.00,'ACTIVE',1),
(3,'Chăm sóc da mặt','Liệu trình chăm sóc da mặt chuyên sâu',NULL,700000.00,'ACTIVE',1),
(4,'Ngâm thảo dược Jacuzzi','Bồn ngâm thảo dược thư giãn 45 phút',NULL,450000.00,'ACTIVE',1),
(5,'Gói Spa cặp đôi','Massage đôi trong phòng VIP riêng tư',NULL,1600000.00,'ACTIVE',1),
(6,'Buffet sáng hải sản','Buffet sáng quốc tế tại Pearl Fine Dining',NULL,350000.00,'ACTIVE',2),
(7,'Set menu tối lãng mạn','Bữa tối 5 món cho 2 người bên bãi biển',NULL,2500000.00,'ACTIVE',2),
(8,'Tiệc BBQ bãi biển','Tiệc nướng hải sản ngoài trời',NULL,1200000.00,'ACTIVE',2),
(9,'Minibar trong phòng','Gói minibar đồ uống và snack',NULL,300000.00,'ACTIVE',2),
(10,'Room service 24/7','Phục vụ món ăn tại phòng',NULL,250000.00,'ACTIVE',2),
(11,'Giặt ủi tiêu chuẩn','Giặt ủi theo túi 5kg',NULL,150000.00,'ACTIVE',3),
(12,'Giặt hấp cao cấp','Giặt khô áo vest, đầm dạ hội',NULL,250000.00,'ACTIVE',3),
(13,'Ủi đồ nhanh 1 giờ','Ủi đồ lấy ngay trong 1 giờ',NULL,100000.00,'ACTIVE',3),
(14,'Giặt đồ bơi','Giặt và sấy khô đồ bơi',NULL,60000.00,'ACTIVE',3),
(15,'Đánh giày','Vệ sinh và đánh bóng giày da',NULL,80000.00,'ACTIVE',3),
(16,'Thuê sân Tennis 1 giờ','Sân DecoTurf chuẩn US Open',NULL,400000.00,'ACTIVE',4),
(17,'Huấn luyện viên Tennis','Buổi tập 1-1 với HLV chuyên nghiệp',NULL,700000.00,'ACTIVE',4),
(18,'Mô tô nước Jet-ski 30 phút','Trải nghiệm Jet-ski có hướng dẫn',NULL,1100000.00,'OUT_OF_SERVICE',4),
(19,'Chèo SUP 1 giờ','Thuê ván chèo SUP kèm áo phao',NULL,300000.00,'ACTIVE',4),
(20,'Lớp Yoga hướng biển','Lớp Yoga buổi sáng 60 phút',NULL,200000.00,'ACTIVE',4),
(21,'Đưa đón sân bay Cam Ranh','Xe 7 chỗ đưa đón 1 chiều',NULL,600000.00,'ACTIVE',5),
(22,'Thuê xe đạp nửa ngày','Xe đạp tham quan khuôn viên',NULL,100000.00,'ACTIVE',5),
(23,'Thuê xe máy 1 ngày','Xe tay ga kèm mũ bảo hiểm',NULL,200000.00,'ACTIVE',5),
(24,'Xe điện nội khu','Xe điện đưa đón trong resort',NULL,50000.00,'ACTIVE',5),
(25,'Valet Parking qua đêm','Đỗ xe hộ và giữ xe qua đêm',NULL,150000.00,'INACTIVE',5),
(26,'Tour 4 đảo Nha Trang','Tour cano trọn ngày, gồm ăn trưa',NULL,1500000.00,'ACTIVE',6),
(27,'Lặn ngắm san hô','Lặn biển có HLV và thiết bị',NULL,1300000.00,'ACTIVE',6),
(28,'Tour Vinwonders','Vé và xe đưa đón Vinwonders',NULL,950000.00,'ACTIVE',6),
(29,'Câu cá đêm trên vịnh','Trải nghiệm câu mực đêm',NULL,800000.00,'ACTIVE',6),
(30,'Lớp nấu ăn món Việt','Học nấu 3 món cùng đầu bếp',NULL,650000.00,'ACTIVE',6);
/*!40000 ALTER TABLE `Services` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `TimeChangeRequests`
--

DROP TABLE IF EXISTS `TimeChangeRequests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `TimeChangeRequests` (
  `requestID` int(11) NOT NULL AUTO_INCREMENT,
  `messageID` int(11) NOT NULL,
  `bookingDetailID` int(11) NOT NULL,
  `type` varchar(20) NOT NULL,
  `requestedTime` time NOT NULL,
  `reason` varchar(200) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PENDING',
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`requestID`),
  UNIQUE KEY `UQ_TimeChangeRequests_message` (`messageID`),
  KEY `FK_TimeChangeRequests_BookingDetails` (`bookingDetailID`),
  CONSTRAINT `FK_TimeChangeRequests_BookingDetails` FOREIGN KEY (`bookingDetailID`) REFERENCES `BookingDetails` (`detailID`),
  CONSTRAINT `FK_TimeChangeRequests_ChatMessages` FOREIGN KEY (`messageID`) REFERENCES `ChatMessages` (`messageID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TimeChangeRequests`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `TimeChangeRequests` WRITE;
/*!40000 ALTER TABLE `TimeChangeRequests` DISABLE KEYS */;
/*!40000 ALTER TABLE `TimeChangeRequests` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `TypeOfFees`
--

DROP TABLE IF EXISTS `TypeOfFees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `TypeOfFees` (
  `typeOfFeeID` int(11) NOT NULL AUTO_INCREMENT,
  `typeName` varchar(100) NOT NULL,
  PRIMARY KEY (`typeOfFeeID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TypeOfFees`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `TypeOfFees` WRITE;
/*!40000 ALTER TABLE `TypeOfFees` DISABLE KEYS */;
INSERT INTO `TypeOfFees` VALUES
(1,'ROOM_CHANGE_FEE'),
(2,'SERVICE_FEE'),
(3,'DAMAGE_COMPENSATION_FEE');
/*!40000 ALTER TABLE `TypeOfFees` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `TypeOfService`
--

DROP TABLE IF EXISTS `TypeOfService`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `TypeOfService` (
  `serviceTypeID` int(11) NOT NULL AUTO_INCREMENT,
  `serviceTypeName` varchar(100) NOT NULL,
  PRIMARY KEY (`serviceTypeID`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TypeOfService`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `TypeOfService` WRITE;
/*!40000 ALTER TABLE `TypeOfService` DISABLE KEYS */;
INSERT INTO `TypeOfService` VALUES
(1,'Spa & Massage'),
(2,'Ẩm thực & Đồ uống'),
(3,'Giặt ủi'),
(4,'Thể thao & Giải trí'),
(5,'Đưa đón & Di chuyển'),
(6,'Tour & Trải nghiệm');
/*!40000 ALTER TABLE `TypeOfService` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Vouchers`
--

DROP TABLE IF EXISTS `Vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Vouchers` (
  `voucherID` int(11) NOT NULL AUTO_INCREMENT,
  `voucherCode` varchar(50) NOT NULL,
  `discountPercent` decimal(5,2) NOT NULL,
  `maxDiscountValue` decimal(12,2) DEFAULT NULL,
  `minValueOfBooking` decimal(12,2) NOT NULL DEFAULT 0.00,
  `startAt` datetime NOT NULL,
  `endAt` datetime NOT NULL,
  `usageLimit` int(11) DEFAULT NULL,
  `usageCount` int(11) NOT NULL DEFAULT 0,
  `status` varchar(30) NOT NULL DEFAULT 'ACTIVE',
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`voucherID`),
  UNIQUE KEY `UQ_Vouchers_code` (`voucherCode`),
  CONSTRAINT `CK_Vouchers_discount` CHECK (`discountPercent` >= 0 and `discountPercent` <= 100),
  CONSTRAINT `CK_Vouchers_dates` CHECK (`endAt` >= `startAt`),
  CONSTRAINT `CK_Vouchers_usage` CHECK (`usageCount` >= 0 and (`usageLimit` is null or `usageLimit` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Vouchers`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Vouchers` WRITE;
/*!40000 ALTER TABLE `Vouchers` DISABLE KEYS */;
INSERT INTO `Vouchers` VALUES
(1,'WELCOME10',10.00,500000.00,1000000.00,'2026-01-01 00:00:00','2027-12-31 23:59:00',200,10,'ACTIVE','2026-01-01 08:00:00'),
(2,'SUMMER15',15.00,800000.00,3000000.00,'2026-05-01 00:00:00','2026-08-31 23:59:00',50,3,'EXPIRED','2026-04-20 08:00:00'),
(3,'AUTUMN20',20.00,1500000.00,5000000.00,'2026-09-01 00:00:00','2026-12-31 23:59:00',30,11,'ACTIVE','2026-08-25 08:00:00'),
(4,'TET2027',25.00,2000000.00,8000000.00,'2027-01-15 00:00:00','2027-02-28 23:59:00',20,0,'UPCOMING','2026-11-01 08:00:00'),
(5,'FLASH30',30.00,1000000.00,2000000.00,'2026-03-01 00:00:00','2026-12-31 23:59:00',10,0,'DISABLED','2026-02-25 08:00:00'),
(6,'SUMMER25',15.00,900000.00,3000000.00,'2025-05-01 00:00:00','2025-09-30 23:59:00',50,3,'EXPIRED','2025-04-20 08:00:00');
/*!40000 ALTER TABLE `Vouchers` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ZoneAmenities`
--

DROP TABLE IF EXISTS `ZoneAmenities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ZoneAmenities` (
  `zoneAmenityID` int(11) NOT NULL AUTO_INCREMENT,
  `amenityName` varchar(255) NOT NULL,
  `zoneID` int(11) NOT NULL,
  PRIMARY KEY (`zoneAmenityID`),
  KEY `FK_ZoneAmenities_Zones` (`zoneID`),
  CONSTRAINT `FK_ZoneAmenities_Zones` FOREIGN KEY (`zoneID`) REFERENCES `Zones` (`zoneID`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ZoneAmenities`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ZoneAmenities` WRITE;
/*!40000 ALTER TABLE `ZoneAmenities` DISABLE KEYS */;
INSERT INTO `ZoneAmenities` VALUES
(1,'Nước biển lọc sục Ozone',3),
(2,'Ghế tắm nắng riêng tư',3),
(3,'Pool Bar phục vụ Cocktail',3),
(4,'Hồ bơi nước ấm cho trẻ em',3),
(5,'Khăn tắm & Áo phao miễn phí',3),
(6,'Trực cứu hộ chuyên nghiệp 24/7',3),
(7,'Mô tô nước Jet-ski & Chèo SUP',4),
(8,'Sân bóng chuyền bãi biển',4),
(9,'Đốt lửa trại & Tiệc BBQ bãi biển',4),
(10,'DJ Show lúc hoàng hôn',4),
(11,'Ghế nằm & Ô che nắng phong cách Tropicana',4),
(12,'Phòng xông hơi đá muối Himalaya',5),
(13,'Bồn ngâm thảo dược Jacuzzi',5),
(14,'Trang thiết bị Technogym chuẩn Olympic',5),
(15,'Lớp học Yoga hướng biển',5),
(16,'Khu VIP Massage riêng tư',5),
(17,'Huấn luyện viên cá nhân 1-on-1',5),
(18,'Buffet sáng hải sản quốc tế',6),
(19,'Phòng tiệc riêng tư VIP Dining Room',6),
(20,'Hầm rượu vang hơn 300 nhãn hiệu',6),
(21,'Đầu bếp Michelin Star tư vấn',6),
(22,'Ban nhạc Acoustic hằng đêm',6),
(23,'Mặt sân DecoTurf chống trượt',7),
(24,'Hệ thống đèn LED công suất cao',7),
(25,'Cho thuê vợt & bóng cao cấp',7),
(26,'Nhân viên nhặt bóng hỗ trợ',7),
(27,'Nước uống điện giải miễn phí',7),
(28,'Dịch vụ đỗ xe hộ (Valet Parking)',8),
(29,'10 trạm sạc nhanh VinFast & Porsche EV',8),
(30,'Camera AI giám sát 24/7',8),
(31,'Rửa xe tự động miễn phí cho khách lưu trú',8),
(32,'Khu vực đỗ xe VIP covered lounge',8);
/*!40000 ALTER TABLE `ZoneAmenities` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ZoneImgs`
--

DROP TABLE IF EXISTS `ZoneImgs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ZoneImgs` (
  `zoneImgID` int(11) NOT NULL AUTO_INCREMENT,
  `imgUrl` varchar(1000) NOT NULL,
  `zoneID` int(11) NOT NULL,
  PRIMARY KEY (`zoneImgID`),
  KEY `FK_ZoneImgs_Zones` (`zoneID`),
  CONSTRAINT `FK_ZoneImgs_Zones` FOREIGN KEY (`zoneID`) REFERENCES `Zones` (`zoneID`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ZoneImgs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ZoneImgs` WRITE;
/*!40000 ALTER TABLE `ZoneImgs` DISABLE KEYS */;
INSERT INTO `ZoneImgs` VALUES
(1,'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80',1),
(2,'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1400&q=80',3),
(3,'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=80',3),
(4,'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',3),
(5,'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',4),
(6,'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=80',4),
(7,'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=80',5),
(8,'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1400&q=80',5),
(9,'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=80',5),
(10,'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80',6),
(11,'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80',6),
(12,'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1400&q=80',6),
(13,'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1400&q=80',7),
(14,'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1400&q=80',7),
(15,'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1400&q=80',8);
/*!40000 ALTER TABLE `ZoneImgs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Zones`
--

DROP TABLE IF EXISTS `Zones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Zones` (
  `zoneID` int(11) NOT NULL AUTO_INCREMENT,
  `zoneName` varchar(150) NOT NULL,
  `zoneDescription` longtext DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'ACTIVE',
  `badge` varchar(100) DEFAULT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `serviceHours` varchar(100) DEFAULT NULL,
  `capacityInfo` varchar(100) DEFAULT NULL,
  `galleryCaption` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`zoneID`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Zones`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Zones` WRITE;
/*!40000 ALTER TABLE `Zones` DISABLE KEYS */;
INSERT INTO `Zones` VALUES
(1,'Khu Lưu Trú','Tòa nhà chính Grand Tower gồm Lối Vào, 4 tầng phòng nghỉ và Sky Bar.','ACTIVE',NULL,NULL,NULL,NULL,NULL),
(3,'Hồ Bơi Vô Cực Horizon','Hồ bơi vô cực rộng lớn bậc nhất khu vực, nối liền tầm mắt ra đại dương mênh mông. Thích hợp để thư giãn, thưởng thức ly nước ép mát lạnh hay ngắm hoàng hôn ngả màu rực rỡ.','ACTIVE','Hot spot','Hồ bơi tràn bờ hướng biển 1000m² với chòi nghỉ Cabana sang trọng','06:00 – 22:00','120 khách','Không gian & thư giãn'),
(4,'Aura Beach Club & Private Beach','Dải cát trắng tuyệt đẹp nối liền nước biển xanh ngọc bích. Trung tâm giải trí sôi động ban ngày và không gian tiệc ngoài trời đầy mê hoặc khi đêm về.','ACTIVE','Trải nghiệm biển','Bãi biển riêng 500m cát trắng mịn, thể thao dưới nước & Sunset Bar','07:00 – 23:00','200 khách','Bãi biển riêng & không gian thư giãn'),
(5,'Lotus Spa & Fitness Center','Không gian tĩnh lặng tái tạo năng lượng thể chất và tinh thần. Kết hợp giữa tinh hoa trị liệu Đông Y và công nghệ làm đẹp hiện đại từ Thụy Sĩ.','ACTIVE','Chăm sóc sức khỏe','Liệu trình chăm sóc sức khỏe toàn diện & phòng Gym Technogym 5 sao','06:00 – 21:00','50 khách/lượt','Chăm sóc & tái tạo năng lượng'),
(6,'Nhà hàng Pearl Fine Dining','Trải nghiệm hành trình ẩm thực phong phú chế biến từ hải sản tươi sống đánh bắt trực tiếp trong ngày. Bối cảnh lãng mạn hướng ra bãi biển riêng thơ mộng.','ACTIVE','Ẩm thực 5 sao','Ẩm thực biển Á – Âu cao cấp cùng bộ sưu tập vang thế giới','06:30 – 22:30','180 thực khách','Không gian & ẩm thực'),
(7,'Khu Thể Thao & Sân Tennis','Khu phức hợp thể thao ngoài trời nằm giữa khuôn viên cây xanh tươi mát. Sẵn sàng phục vụ du khách đam mê môn thể thao quý tộc bất kể ngày đêm.','ACTIVE','Thể thao','2 sân Tennis chuẩn tiêu chuẩn US Open chiếu sáng ban đêm','06:00 – 22:00','16 khách','Sân Tennis & trải nghiệm thể thao'),
(8,'Bãi Đỗ Xe & Dịch Vụ Valet Parking','Bãi đỗ xe hiện đại rộng thoáng kết hợp dịch vụ đón tiễn hành lý chuyên nghiệp ngay khi khách bước chân tới khách sạn.','ACTIVE','Dịch vụ tiện ích','Bãi xe hầm & mặt đất an ninh 24/7 trang bị trạm sạc xe điện EV','24/7 Toàn thời gian','100 ô tô & 200 xe máy','Bãi đỗ xe & dịch vụ Valet Parking');
/*!40000 ALTER TABLE `Zones` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Dumping routines for database 'ResortBookingMockDB'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-04 11:18:55
