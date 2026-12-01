# =====================================================================================
# Image backend Spring Boot - build 2 giai đoạn (multi-stage)
#   Giai đoạn 1 (build): có Maven + JDK 21, biên dịch ra file .jar
#   Giai đoạn 2 (run)  : chỉ có JRE 21 + file .jar -> image nhỏ, không chứa mã nguồn / Maven
# =====================================================================================

# ---------- Giai đoạn 1: build ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Chép pom.xml trước rồi tải thư viện: lớp (layer) này được cache,
# lần sau chỉ sửa code thì không phải tải lại thư viện
COPY pom.xml .
RUN mvn -q -B dependency:go-offline

# Chép mã nguồn rồi đóng gói. Bỏ qua test vì một số test cần database thật
COPY src ./src
RUN mvn -q -B -DskipTests package

# ---------- Giai đoạn 2: chạy ----------
FROM eclipse-temurin:21-jre
WORKDIR /app

# Chỉ lấy file .jar từ giai đoạn build
COPY --from=build /app/target/*.jar app.jar

# Thư mục ảnh đại diện (app.upload-dir=uploads, tính từ /app); docker-compose gắn volume vào đây
RUN mkdir -p /app/uploads

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
