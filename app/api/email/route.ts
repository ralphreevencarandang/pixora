import nodemailer from "nodemailer";
import { auth } from "@/lib/auth/server";

// This route runs on the Node.js runtime by default (Nodemailer needs Node APIs).
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Please log in to email your strip." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const recipient = String(formData.get("email") ?? "").trim();

  if (!EMAIL_PATTERN.test(recipient) || recipient.length > 254) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return Response.json({ error: "A photo file is required." }, { status: 400 });
  }
  if (file.type !== "image/png") {
    return Response.json({ error: "Your strip must be a PNG image." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    return Response.json({ error: "Image must be between 1 byte and 5 MB." }, { status: 400 });
  }

  const host = process.env.SMTP_HOST ?? "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT ?? "465");
  const user = process.env.SMTP_USER;
  const pass = (process.env.SMTP_PASS ?? process.env.SMTP_PASSWORD)?.replace(/\s+/g, "");
  if (!user || !pass || !Number.isFinite(port)) {
    console.error("SMTP_USER, SMTP_PASS, or SMTP_PORT is not set.");
    return Response.json(
      { error: "Email is not available right now. Please try again later." },
      { status: 503 },
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    const from = process.env.SMTP_FROM ?? `Pixora <${user}>`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    await transporter.sendMail({
      from,
      to: recipient,
      subject: "Your Pixora photo strip",
      text: "Here is your Pixora photo strip. Save it to your laptop and share it with friends.",
      html: "<p>Here is your Pixora photo strip.</p><p>Save it to your laptop and share it with friends.</p>",
      attachments: [
        {
          filename: "pixora-strip.png",
          content: Buffer.from(bytes),
          contentType: "image/png",
        },
      ],
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not email the photo strip.", error);
    return Response.json(
      { error: "We could not send your email. Please try again." },
      { status: 502 },
    );
  }
}
