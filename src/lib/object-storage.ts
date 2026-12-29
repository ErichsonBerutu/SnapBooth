import "server-only";
import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  ALLOWED_ASSET_MIME_TYPES,
  MAX_ASSET_BYTES,
} from "@/lib/validators/admin";

type AllowedMime = (typeof ALLOWED_ASSET_MIME_TYPES)[number];

const MIME_TO_EXT: Record<AllowedMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

interface SupabaseStorageConfig {
  mode: "supabase";
  url: string;
  secretKey: string;
  bucket: string;
}

export interface ObjectStorageConfig {
  mode: "s3";
  bucket: string;
  region: string;
  endpoint?: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
  forcePathStyle: boolean;
}

function getSupabaseStorageConfig(): SupabaseStorageConfig | null {
  const url = (
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    ""
  ).replace(/\/+$/, "");

  // Server-only secret key (supports modern sb_secret_... and legacy service_role JWT).
  // Never read NEXT_PUBLIC_ keys here.
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "";

  const bucket =
    process.env.SUPABASE_STORAGE_BUCKET?.trim() || "snapbooth-assets";

  if (!url || !secretKey || !bucket) {
    return null;
  }

  return { mode: "supabase", url, secretKey, bucket };
}

export function getObjectStorageConfig(): ObjectStorageConfig | null {
  const bucket = process.env.S3_BUCKET?.trim();
  const region = process.env.S3_REGION?.trim() || "us-east-1";
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL?.trim()?.replace(
    /\/+$/,
    ""
  );
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;
  const forcePathStyle = process.env.S3_FORCE_PATH_STYLE === "true";

  if (!bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
    return null;
  }

  return {
    mode: "s3",
    bucket,
    region,
    endpoint,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl,
    forcePathStyle,
  };
}

export function getActiveStorageProvider(): "supabase" | "s3" | null {
  if (getSupabaseStorageConfig()) return "supabase";
  if (getObjectStorageConfig()) return "s3";
  return null;
}

export function isObjectStorageConfigured(): boolean {
  return getActiveStorageProvider() !== null;
}

function createS3Client(config: ObjectStorageConfig): S3Client {
  return new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    forcePathStyle: config.forcePathStyle,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
}

/**
 * Verifies real binary file signatures (magic bytes) so renamed malicious files
 * cannot bypass MIME-type validation.
 */
export function verifyImageMagicBytes(
  buffer: Buffer,
  declaredMime: string
): boolean {
  if (buffer.length < 12) return false;

  if (declaredMime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (declaredMime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (declaredMime === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }

  return false;
}

export function extractImageDimensions(
  buffer: Buffer,
  mimeType: AllowedMime
): { width: number | null; height: number | null } {
  try {
    if (mimeType === "image/png" && buffer.length >= 24) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }

    if (mimeType === "image/jpeg") {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) break;
        const marker = buffer[offset + 1];
        const length = buffer.readUInt16BE(offset + 2);
        if (marker >= 0xc0 && marker <= 0xc3) {
          return {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7),
          };
        }
        offset += 2 + length;
      }
    }

    if (mimeType === "image/webp" && buffer.length >= 30) {
      const chunk = buffer.subarray(12, 16).toString("ascii");
      if (chunk === "VP8X" && buffer.length >= 30) {
        const w = 1 + buffer.readUIntLE(24, 3);
        const h = 1 + buffer.readUIntLE(27, 3);
        return { width: w, height: h };
      }
    }
  } catch {
    // Dimension extraction is optional metadata; never fail upload on parse quirks.
  }

  return { width: null, height: null };
}

export function validateUploadedFile(
  file: File
):
  | {
      ok: true;
      mimeType: AllowedMime;
      ext: string;
    }
  | { ok: false; error: string } {
  if (!file || file.size === 0) {
    return { ok: false, error: "File is empty." };
  }

  if (file.size > MAX_ASSET_BYTES) {
    return {
      ok: false,
      error: `File exceeds the ${MAX_ASSET_BYTES / (1024 * 1024)} MB maximum size.`,
    };
  }

  if (!ALLOWED_ASSET_MIME_TYPES.includes(file.type as AllowedMime)) {
    return {
      ok: false,
      error: "Only PNG, JPEG, and WebP frame assets are allowed.",
    };
  }

  const mimeType = file.type as AllowedMime;
  return { ok: true, mimeType, ext: MIME_TO_EXT[mimeType] };
}

async function uploadToSupabaseStorage(
  config: SupabaseStorageConfig,
  params: {
    buffer: Buffer;
    mimeType: AllowedMime;
    storageKey: string;
  }
): Promise<string> {
  const endpoint = `${config.url}/storage/v1/object/${encodeURIComponent(config.bucket)}/${params.storageKey}`;

  const headers: Record<string, string> = {
    apikey: config.secretKey,
    "Content-Type": params.mimeType,
    "cache-control": "31536000",
    "x-upsert": "false",
  };

  // Legacy JWT service_role keys require Authorization Bearer; modern sb_secret_* keys work with apikey + Bearer.
  headers.Authorization = `Bearer ${config.secretKey}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: new Uint8Array(params.buffer),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `SUPABASE_STORAGE_UPLOAD_FAILED:${response.status}:${detail.slice(0, 180)}`
    );
  }

  return `${config.url}/storage/v1/object/public/${encodeURIComponent(config.bucket)}/${params.storageKey}`;
}

export async function uploadFrameAssetToStorage(params: {
  buffer: Buffer;
  mimeType: AllowedMime;
  ext: string;
  originalFilename: string;
}): Promise<{
  storageKey: string;
  url: string;
  width: number | null;
  height: number | null;
}> {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const storageKey = `frames/${yyyy}/${mm}/${crypto.randomUUID()}.${params.ext}`;
  const dims = extractImageDimensions(params.buffer, params.mimeType);

  const supabaseCfg = getSupabaseStorageConfig();
  if (supabaseCfg) {
    const url = await uploadToSupabaseStorage(supabaseCfg, {
      buffer: params.buffer,
      mimeType: params.mimeType,
      storageKey,
    });
    return {
      storageKey,
      url,
      width: dims.width,
      height: dims.height,
    };
  }

  const s3Cfg = getObjectStorageConfig();
  if (!s3Cfg) {
    throw new Error("OBJECT_STORAGE_NOT_CONFIGURED");
  }

  const client = createS3Client(s3Cfg);
  await client.send(
    new PutObjectCommand({
      Bucket: s3Cfg.bucket,
      Key: storageKey,
      Body: params.buffer,
      ContentType: params.mimeType,
      CacheControl: "public, max-age=31536000, immutable",
      Metadata: {
        originalFilename: params.originalFilename
          .replace(/[^a-zA-Z0-9._-]/g, "_")
          .slice(0, 80),
      },
    })
  );

  return {
    storageKey,
    url: `${s3Cfg.publicBaseUrl}/${storageKey}`,
    width: dims.width,
    height: dims.height,
  };
}

export async function deleteFrameAssetFromStorage(
  storageKey: string
): Promise<boolean> {
  if (!storageKey) return false;

  const supabaseCfg = getSupabaseStorageConfig();
  if (supabaseCfg) {
    const endpoint = `${supabaseCfg.url}/storage/v1/object/${encodeURIComponent(supabaseCfg.bucket)}/${storageKey}`;
    try {
      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: {
          apikey: supabaseCfg.secretKey,
          Authorization: `Bearer ${supabaseCfg.secretKey}`,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  const s3Cfg = getObjectStorageConfig();
  if (!s3Cfg) return false;

  const client = createS3Client(s3Cfg);
  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: s3Cfg.bucket,
        Key: storageKey,
      })
    );
    return true;
  } catch {
    return false;
  }
}
