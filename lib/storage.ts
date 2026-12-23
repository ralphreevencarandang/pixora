import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const UPLOADS_BUCKET = "uploads";

export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function uploadToStorage(key: string, body: Uint8Array, contentType: string) {
  await s3.send(
    new PutObjectCommand({
      Bucket: UPLOADS_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}

export async function deleteFromStorage(key: string) {
  await s3.send(
    new DeleteObjectCommand({
      Bucket: UPLOADS_BUCKET,
      Key: key,
    }),
  );
}

export async function getStorageSignedUrl(key: string) {
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }),
    { expiresIn: 3600 },
  );
}

export async function getStorageBytes(key: string) {
  const result = await s3.send(
    new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }),
  );
  if (!result.Body) {
    throw new Error("The photo file could not be read.");
  }
  return result.Body.transformToByteArray();
}
