FROM node:20-bookworm-slim

# Install Chromium, FFmpeg, and fonts for Remotion cloud rendering
RUN apt-get update && apt-get install -y \
    chromium \
    ffmpeg \
    fonts-liberation \
    fonts-noto-cjk \
    fonts-noto-color-emoji \
    ca-certificates \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV CHROMIUM_PATH=/usr/bin/chromium
ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .
RUN node bundle.js
RUN npx remotion browser ensure

EXPOSE 3000

CMD ["node", "server.js"]
