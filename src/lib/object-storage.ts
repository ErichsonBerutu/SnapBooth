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

export interface ObjectStorageConfig {
  bucket: string;
  region: string;
  endpoint?: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
  forcePathStyle: boolean;
}

export function getObjectStorageConfig(): ObjectStorageConfig | null {
  const bucket = process.env.S3_BUCKET?.trim();
  const region = process.env.S3_REGION?.trim() || "us-east-1";
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL?.trim()?.replace(/\/+$/, "");
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;
  const forcePathStyle = process.env.S3_FORCE_PATH_STYLE === "true";

  if (!bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
    return null;
  }

  return {
    bucket,
    region,
    endpoint,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl,
    forcePathStyle,
  };
}

export function isObjectStorageConfigured(): boolean {
  return getObjectStorageConfig() !== null;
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

export function validateUploadedFile(file: File): {
  ok: true;
  mimeType: AllowedMime;
  ext: string;
} | { ok: false; error: string } {
  if (!file || file.size === 0) {
    return { ok: false, error: "File is empty." };
  }

  if (file.size > MAX_ASSET_BYTES) {
    return {
      ok: false,
      error: `File exceeds the ${MAX_ASSET_BYTES / (1024 * 1024)} MB maximum size.`,
    };
  }

  if (
    !ALLOWED_ASSET_MIME_TYPES.includes(file.type as AllowedMime)
  ) {
    return {
      ok: false,
      error: "Only PNG, JPEG, and WebP frame assets are allowed.",
    };
  }

  const mimeType = file.type as AllowedMime;
  return { ok: true, mimeType, ext: MIME_TO_EXT[mimeType] };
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
  const config = getObjectStorageConfig();
  if (!config) {
    throw new Error("OBJECT_STORAGE_NOT_CONFIGURED");
  }

  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const storageKey = `frames/${yyyy}/${mm}/${crypto.randomUUID()}.${params.ext}`;

  const client = createS3Client(config);

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: storageKey,
      Body: params.buffer,
      ContentType: params.mimeType,
      CacheControl: "public, max-age=31536000, immutable",
      Metadata: {
        originalFilename: params.originalFilename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80),
      },
    })
  );

  const dims = extractImageDimensions(params.buffer, params.mimeType);
  const url = `${config.publicBaseUrl}/${storageKey}`;

  return {
    storageKey,
    url,
    width: dims.width,
    height: dims.height,
  };
}

export async function deleteFrameAssetFromStorage(
  storageKey: string
): Promise<boolean> {
  const config = getObjectStorageConfig();
  if (!config || !storageKey) return false;

  const client = createS3Client(config);
  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: config.bucket,
        Key: storageKey,
      })
    );
    return true;
  } catch {
    return false;
  }
}
