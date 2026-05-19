# ============================================
# AI-Bible-Mate Dockerfile
# React + Vite Frontend Only
# Served by Nginx
# ============================================

# Stage 1: Build React App
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --force

# Copy all project files
COPY . .

# Build the Vite production app
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Create nginx config for Hugging Face Spaces (port 7860)
RUN echo 'server { \
    listen 7860; \
    server_name localhost; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
    location /api { \
        proxy_pass https://api.deepseek.com; \
        proxy_set_header Host api.deepseek.com; \
        proxy_set_header Authorization "Bearer $DEEPSEEK_API_KEY"; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Copy built frontend from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose Hugging Face Spaces port
EXPOSE 7860

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:7860/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]