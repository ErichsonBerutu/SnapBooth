import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guard";
import {
  isPrismaConnectionError,
  listAdminAssets,
} from "@/lib/admin/db-helpers";
import {
  isObjectStorageConfigured,
  uploadFrameAssetToStorage,
  validateUploadedFile,
  verifyImageMagicBytes,
} from "@/lib/object-storage";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  try {
    const assets = await listAdminAssets();
    return NextResponse.json({
      assets,
      storageConfigured: isObjectStorageConfigured(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to load frame assets.",
        storageConfigured: isObjectStorageConfigured(),
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}

export async function POST(req: Request) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  // Reject cleanly if persistent S3-compatible object storage isn't configured.
  // Never fall back to writing uploaded assets to the local server filesystem.
  if (!isObjectStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase Storage is not configured. Set SUPABASE_URL, SUPABASE_SECRET_KEY, and SUPABASE_STORAGE_BUCKET (or S3_* credentials) in your environment.",
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No image file provided." },
      { status: 400 }
    );
  }

  const fileCheck = validateUploadedFile(file);
  if (!fileCheck.ok) {
    return NextResponse.json({ error: fileCheck.error }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Verify real file magic bytes to block spoofed MIME types.
  if (!verifyImageMagicBytes(buffer, fileCheck.mimeType)) {
    return NextResponse.json(
      {
        error:
          "Uploaded file contents do not match a valid PNG, JPEG, or WebP image.",
      },
      { status: 400 }
    );
  }

  try {
    const safeFilename = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 120);

    const uploaded = await uploadFrameAssetToStorage({
      buffer,
      mimeType: fileCheck.mimeType,
      ext: fileCheck.ext,
      originalFilename: safeFilename,
    });

    const asset = await prisma.frameAsset.create({
      data: {
        filename: safeFilename,
        storageKey: uploaded.storageKey,
        url: uploaded.url,
        mimeType: fileCheck.mimeType,
        sizeBytes: buffer.byteLength,
        width: uploaded.width,
        height: uploaded.height,
        uploadedById: authCheck.user.id,
      },
      select: {
        id: true,
        filename: true,
        storageKey: true,
        url: true,
        mimeType: true,
        sizeBytes: true,
        width: true,
        height: true,
        createdAt: true,
        uploadedBy: { select: { email: true } },
      },
    });

    return NextResponse.json(
      {
        asset: {
          id: asset.id,
          filename: asset.filename,
          storageKey: asset.storageKey,
          url: asset.url,
          mimeType: asset.mimeType,
          sizeBytes: asset.sizeBytes,
          width: asset.width,
          height: asset.height,
          uploadedByEmail: asset.uploadedBy?.email ?? null,
          createdAt: asset.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "Asset uploaded, but PostgreSQL metadata save failed."
          : "Failed to upload asset to object storage.",
      },
      { status: 500 }
    );
  }
}
