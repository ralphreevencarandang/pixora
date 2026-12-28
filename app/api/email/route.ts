import { scheduleServerAnalytics } from "@/lib/analytics-server";
import { auth } from "@/lib/auth/server";
import { readSmtpConfig, sendSmtpMail } from "@/lib/mailer";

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

  const smtpConfig = readSmtpConfig();
  if (!smtpConfig) {
    console.error("SMTP_USER, SMTP_PASS, or SMTP_PORT is not set.");
    return Response.json(
      { error: "Email is not available right now. Please try again later." },
      { status: 503 },
    );
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());

    await sendSmtpMail(smtpConfig, {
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

    scheduleServerAnalytics(request, "email_sent");
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not email the photo strip.", error);
    return Response.json(
      { error: "We could not send your email. Please try again." },
      { status: 502 },
    );
  }
}
