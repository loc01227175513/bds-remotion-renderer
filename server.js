// server.js - Standalone Remotion Video Renderer Service for Render.com
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 1. Cấu hình Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'beu6bc3t',
  api_key: process.env.CLOUDINARY_API_KEY || '141789263726231',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'n77IceQzoa7KLL70rx3eiCkH9ZM',
  secure: true,
});

// 2. Cấu hình MongoDB Atlas
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://dloc4794_db_user:y36TvjV3xvDlyWoX@cluster0.ity1vz9.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const MONGODB_DB = process.env.MONGODB_DB || 'bds_video_seo';

let mongoClient = null;
async function getDb() {
  if (!mongoClient) {
    mongoClient = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoClient.connect();
  }
  return mongoClient.db(MONGODB_DB);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health Check Endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'BDS Remotion Video Renderer Microservice',
    status: 'ONLINE',
    env: process.env.NODE_ENV || 'production',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Cache bundle location để tái sử dụng, tăng tốc render lên 300%
const prebuiltBundle = path.join(__dirname, 'remotion-bundle');
let cachedBundleLocation = null;
async function getRemotionBundle() {
  if (cachedBundleLocation) return cachedBundleLocation;
  try {
    const stat = await fs.stat(prebuiltBundle);
    if (stat.isDirectory()) {
      cachedBundleLocation = prebuiltBundle;
      console.log(`[Remotion] Using pre-built bundle at ${prebuiltBundle}`);
      return cachedBundleLocation;
    }
  } catch {}
  console.log(`[Remotion] Pre-built bundle not found, bundling dynamically...`);
  const { bundle } = await import('@remotion/bundler');
  const entryPoint = path.join(__dirname, 'remotion', 'index.ts');
  cachedBundleLocation = await bundle({ entryPoint });
  console.log(`[Remotion] Dynamic bundle ready at ${cachedBundleLocation}`);
  return cachedBundleLocation;
}

// Khởi động warmup bundle
getRemotionBundle().catch((e) => console.warn('[Remotion] Bundle warmup warning:', e.message));

const DEFAULT_BDS_IMAGES = [
  'https://res.cloudinary.com/beu6bc3t/image/upload/v1795936607/luxury_vietnam_apartment_living_room_1795927234550.jpg',
  'https://res.cloudinary.com/beu6bc3t/image/upload/v1795936614/luxury_apartment_living_room_balcony_1795927235829.jpg',
  'https://res.cloudinary.com/beu6bc3t/image/upload/v1795936617/vietnam_luxury_villa_aerial_1795927234262.jpg',
];

/**
 * Endpoint chính: Render video từ props
 */
app.post('/api/render', async (req, res) => {
  const {
    projectId,
    title = 'Dự Án Bất Động Sản',
    price = 'Thoả thuận',
    address = 'Hồ Chí Minh',
    area = '80m²',
    images: rawImages = [],
    audioUrl = '',
    durationInSeconds = 15,
    subtitles = [],
    phoneContact = '0909.888.999',
    scale: rawScale,
  } = req.body;

  const renderScale = rawScale
    ? parseFloat(rawScale)
    : process.env.RENDER_SCALE
    ? parseFloat(process.env.RENDER_SCALE)
    : 0.5; // 540x960 (qHD vertical) giảm ~45% pixel so với 720p, tối ưu tải CPU & RAM cho Render free tier

  let images = (Array.isArray(rawImages) ? rawImages : [])
    .map((img) => (typeof img === 'string' ? img : img?.url || ''))
    .filter((u) => u && typeof u === 'string');

  if (images.length === 0) {
    images = DEFAULT_BDS_IMAGES;
  }

  const fps = 30;
  const durationInFrames = Math.ceil(durationInSeconds * fps);
  const tempOutput = path.join('/tmp', `remotion_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.mp4`);

  const isAsync = Boolean(req.body.isAsync || req.query.async === 'true');

  try {
    console.log(`[Render] Starting render for "${title}" (${durationInSeconds}s / ${durationInFrames} frames, ${images.length} images)...`);

    if (projectId) {
      try {
        const db = await getDb();
        await db.collection('projects').updateOne(
          { _id: new ObjectId(projectId) },
          { $set: { status: 'RENDERING', progress: 10, updatedAt: new Date() } }
        );
      } catch {}
    }

    if (isAsync) {
      res.json({
        success: true,
        status: 'RENDERING',
        message: 'Render job initiated in background',
        projectId,
      });
    }

    const inputProps = {
      title,
      price,
      address,
      area,
      images,
      audioUrl,
      durationInSeconds,
      subtitles,
      phoneContact,
    };

    const bundleLocation = await getRemotionBundle();
    const { renderMedia, selectComposition } = await import('@remotion/renderer');

    // Detect Chromium path in container
    const chromiumExecutable =
      process.env.CHROMIUM_PATH ||
      process.env.PUPPETEER_EXECUTABLE_PATH ||
      '/usr/bin/chromium';

    const chromiumArgs = [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu-rasterization',
      '--disable-gpu-compositing',
      '--disable-extensions',
      '--disable-default-apps',
      '--disable-background-networking',
      '--disable-sync',
      '--disable-translate',
      '--autoplay-policy=no-user-gesture-required',
      '--js-flags=--max-old-space-size=128',
    ];

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: 'RealEstatePromo',
      inputProps,
      browserExecutable: chromiumExecutable,
      chromiumOptions: {
        args: chromiumArgs,
      },
    });

    await renderMedia({
      composition: {
        ...composition,
        durationInFrames,
      },
      serveUrl: bundleLocation,
      codec: 'h264',
      outputLocation: tempOutput,
      inputProps,
      concurrency: 1,
      scale: renderScale,
      crf: 24,
      disallowParallelEncoding: true,
      browserExecutable: chromiumExecutable,
      chromiumOptions: {
        args: chromiumArgs,
      },
      onProgress: async ({ progress }) => {
        const pct = Math.round(progress * 100);
        if (pct % 25 === 0) {
          console.log(`[Render] Progress: ${pct}%`);
          if (projectId) {
            try {
              const db = await getDb();
              await db.collection('projects').updateOne(
                { _id: new ObjectId(projectId) },
                { $set: { progress: Math.min(95, pct), status: 'RENDERING', updatedAt: new Date() } }
              );
            } catch {}
          }
        }
      },
    });

    console.log(`[Render] Render completed. Uploading to Cloudinary...`);

    const uploadRes = await cloudinary.uploader.upload(tempOutput, {
      folder: 'bds_rendered_videos',
      resource_type: 'video',
    });

    const videoUrl = uploadRes.secure_url || uploadRes.url;
    console.log(`[Render] Uploaded successfully: ${videoUrl}`);

    // Dọn dẹp file tạm
    await fs.unlink(tempOutput).catch(() => {});

    // Nếu có projectId, cập nhật trực tiếp vào MongoDB Atlas
    if (projectId) {
      try {
        const db = await getDb();
        await db.collection('projects').updateOne(
          { _id: new ObjectId(projectId) },
          {
            $set: {
              status: 'COMPLETED',
              progress: 100,
              videoUrl,
              updatedAt: new Date(),
            },
          }
        );
        console.log(`[Render] Updated MongoDB project ${projectId} to COMPLETED`);
      } catch (dbErr) {
        console.warn(`[Render] MongoDB update warning:`, dbErr.message);
      }
    }

    if (!isAsync) {
      return res.json({
        success: true,
        videoUrl,
        duration: durationInSeconds,
        cloudinaryId: uploadRes.public_id,
      });
    }
  } catch (error) {
    console.error(`[Render] Render failed:`, error);
    await fs.unlink(tempOutput).catch(() => {});

    if (projectId) {
      try {
        const db = await getDb();
        await db.collection('projects').updateOne(
          { _id: new ObjectId(projectId) },
          {
            $set: {
              status: 'FAILED',
              error: error.message || 'Render failed on Render.com microservice',
              updatedAt: new Date(),
            },
          }
        );
      } catch {}
    }

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: error.message || 'Video rendering failed',
      });
    }
  }
});

/**
 * Endpoint tiện ích: Render trực tiếp theo Project ID
 */
app.post('/api/render-project', async (req, res) => {
  const { projectId, isAsync, scale } = req.body;
  if (!projectId) {
    return res.status(400).json({ error: 'Missing projectId' });
  }

  try {
    const db = await getDb();
    const project = await db.collection('projects').findOne({ _id: new ObjectId(projectId) });
    if (!project) {
      return res.status(404).json({ error: `Project ${projectId} not found` });
    }

    const projectImages = (project.images || [])
      .map((img) => (typeof img === 'string' ? img : img?.url || ''))
      .filter((u) => u && typeof u === 'string');

    // Forward to render logic
    const renderReq = {
      body: {
        projectId,
        title: project.title,
        price: project.price,
        address: project.address,
        area: project.area,
        images: projectImages.length > 0 ? projectImages : DEFAULT_BDS_IMAGES,
        audioUrl: project.audioUrl || '',
        durationInSeconds: project.audioDuration || 15,
        subtitles: project.subtitles || [],
        phoneContact: '0909.888.999',
        isAsync: Boolean(isAsync || req.query.async === 'true'),
        scale: scale || req.query.scale,
      },
    };

    return app._router.handle(
      { ...req, url: '/api/render', method: 'POST', body: renderReq.body },
      res
    );
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[BDS Remotion Renderer] Server listening on port ${PORT}`);
});
