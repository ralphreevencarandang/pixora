import { randomUUID } from "node:crypto";
import { auth } from "@/lib/auth/server";
import {
  detectAvatarImageType,
  getAvatarExtension,
  MAX_AVATAR_BYTES,
} from "@/lib/profile-avatar";
import { replaceAvatarStorageKey } from "@/lib/profile";
import {
  deleteFromStorage,
  getStorageSignedUrl,
  uploadToStorage,
} from "@/lib/storage";

export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Log in to update your profile picture." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Choose a photo to upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Choose a photo first." }, { status: 400 });
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return Response.json({ error: "Your photo must be 2 MB or smaller." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedType = detectAvatarImageType(bytes);
  if (!detectedType) {
    return Response.json({ error: "Choose a JPEG, PNG, or WebP image." }, { status: 400 });
  }

  const storageKey = `avatars/${session.user.id}/${randomUUID()}.${getAvatarExtension(detectedType)}`;
  try {
    await uploadToStorage(storageKey, bytes, detectedType);
  } catch (error) {
    console.error("Could not upload profile picture.", error);
    return Response.json(
      { error: "We could not save your photo. Please try again." },
      { status: 502 },
    );
  }

  let previousKey: string | null = null;
  try {
    previousKey = await replaceAvatarStorageKey(session.user.id, storageKey);
  } catch (error) {
    console.error("Could not record profile picture.", error);
    await deleteFromStorage(storageKey).catch(() => undefined);
    return Response.json(
      { error: "We could not save your photo. Please try again." },
      { status: 500 },
    );
  }

  if (previousKey && previousKey !== storageKey) {
    await deleteFromStorage(previousKey).catch((error) => {
      console.error("Could not remove the old profile picture.", error);
    });
  }

  try {
    const avatarUrl = await getStorageSignedUrl(storageKey);
    return Response.json({ ok: true, avatarUrl });
  } catch (error) {
    console.error("Could not create a profile picture preview URL.", error);
    return Response.json({ ok: true, avatarUrl: null });
  }
}
