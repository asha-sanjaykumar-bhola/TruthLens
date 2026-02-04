# STAGE 1: Build the React app
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies first (better for Docker caching)
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
RUN npm run build

# STAGE 2: Serve with Nginx
FROM nginx:stable-alpine

# Copy the build output from the build stage to Nginx
# Vite projects output to the 'dist' folder
COPY --from=build /app/dist /usr/share/nginx/html

# Copy a custom Nginx config (see Step 2 below)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]