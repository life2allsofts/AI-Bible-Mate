# ============================================
# AI-Bible-Mate Dockerfile
# Full Stack: React + Node.js Server
# ============================================

# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --force

# Copy source code
COPY . .

# Build the React app (creates dist folder)
RUN npm run build

# Stage 2: Production Server (Node.js + Express)
FROM node:20-alpine

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev --force

# Install ts-node to run TypeScript server
RUN npm install -g ts-node typescript

# Copy built frontend from builder stage
COPY --from=frontend-builder /app/dist ./dist

# Copy backend server
COPY server.ts ./
COPY tsconfig.json ./ 

# Copy any source files the server needs
COPY src/ ./src/

# Environment variables
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=512"
ENV PORT=7860

# IMPORTANT: These will be overridden by Hugging Face secrets
ENV GEMINI_API_KEY=""
ENV DEEPSEEK_API_KEY=""
ENV DEEPSEEK_MODEL="deepseek-chat"
ENV DEEPSEEK_BASE_URL="https://api.deepseek.com/v1"

EXPOSE 7860

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD node -e "require('http').get('http://localhost:7860/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the server (same as your local dev, but in production)
CMD ["node", "--loader", "ts-node/esm", "server.ts"]