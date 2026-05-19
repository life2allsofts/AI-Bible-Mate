# Multi-stage build for AI-Bible-Mate (Node.js + React)
# Stage 1: Build the React frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --force

# Copy source code
COPY . .

# Build React app
RUN npm run build

# Stage 2: Production server
FROM node:20-alpine AS production

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm ci --only=production --force

# Copy built frontend from builder stage
COPY --from=frontend-builder /app/dist ./dist

# Copy server and backend code
COPY server.ts ./
COPY src/services ./src/services/
COPY src/middleware ./src/middleware/
COPY src/routes ./src/routes/
COPY src/types ./src/types/
COPY tsconfig.json ./

# Copy bible data
COPY src/data ./src/data/
COPY src/bibleData.ts ./src/bibleData/

# Copy public assets
COPY public ./public

# Environment variables
ENV NODE_ENV=production
ENV PORT=7860

# Expose the port
EXPOSE 7860

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:7860/api/health', (r) => {r.statusCode === 200 ? process.exit(0) : process.exit(1)})"

# Run the server
CMD ["node", "-r", "ts-node/register", "server.ts"]