# BDS Remotion Renderer Microservice

> Dedicated Remotion Video Rendering Microservice for **BDS Video SEO** deployed on **Render.com**.

## Features
- **Headless Chromium & FFmpeg:** Packaged in Docker container for cloud rendering.
- **Remotion 9:16 Video Composition:** Ken Burns motion, Golden Karaoke Subtitle Pill, Property Badge overlay.
- **Cloudinary Integration:** Automatically uploads rendered MP4 to `beu6bc3t` and returns secure CDN URL.
- **MongoDB Atlas Integration:** Updates project status to `COMPLETED` directly.
- **Fast Render Pipeline:** Cached bundle location for sub-second start.

## Endpoints
- `GET /health`: Health check.
- `POST /api/render`: Render video from raw JSON props.
- `POST /api/render-project`: Render video by MongoDB `projectId`.
