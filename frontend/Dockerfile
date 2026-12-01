# =====================================================================================
# Image frontend React - build 2 giai đoạn
#   Giai đoạn 1 (build): Node build ra thư mục dist (HTML/JS/CSS tĩnh)
#   Giai đoạn 2 (run)  : nginx phục vụ thư mục dist, không cần Node lúc chạy
# =====================================================================================

# ---------- Giai đoạn 1: build ----------
FROM node:22-alpine AS build
WORKDIR /app

# Cài thư viện theo đúng phiên bản trong package-lock.json (layer được cache khi chỉ sửa code)
COPY package.json package-lock.json ./
RUN npm ci

# Địa chỉ API được "nướng" vào bản build lúc build (Vite đọc biến VITE_*)
ARG VITE_API_URL=http://localhost:8080/api
ENV VITE_API_URL=${VITE_API_URL}

COPY . .
RUN npm run build

# ---------- Giai đoạn 2: chạy ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
