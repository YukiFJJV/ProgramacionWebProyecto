FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ARG VITE_API_BASE_URL=http://localhost:5220
ARG VITE_RTC_DEBUG=false
ARG VITE_RTC_FORCE_RELAY=false
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_RTC_DEBUG=${VITE_RTC_DEBUG}
ENV VITE_RTC_FORCE_RELAY=${VITE_RTC_FORCE_RELAY}
RUN npm run build

FROM nginx:alpine AS final
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
