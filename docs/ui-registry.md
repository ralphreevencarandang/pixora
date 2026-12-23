# Pixora — UI Registry

One place to list every screen and reusable piece. Before you make a new button, check here and reuse one that already exists.

## Screens
| Screen | Route (concept) | What it shows |
|--------|-----------------|---------------|
| Landing | `/` | Title, "Open the booth" button |
| Camera booth | `/booth` | Live camera, countdown, capture button |
| Edit | `/edit` | Strip preview, frames, stickers, download, save to gallery, email strip, retake |
| Login | `/login?next=…` | Log in or sign up for gallery/email, then return to the next screen |
| Gallery | `/gallery` | Grid of the user's saved photos, empty state, log out |
| Email | Inline step on Edit | Send the strip as a PNG attachment to an email address |

## Reusable components
| Component | Used on | Notes |
|-----------|---------|-------|
| PrimaryButton | Landing, booth, edit, login | Accent, 44px |
| SecondaryButton | Edit, gallery | Outlined |
| GhostButton | Edit, gallery | Text-only |
| Countdown | Booth | 3…2…1… snap |
| CameraView | Booth | Live preview + countdown overlay |
| CameraBooth | Booth | Camera permission, states, and 4-shot capture |
| PhotoStrip | Edit | The stitched 4-shot strip; drag/keyboard sticker placement; PNG snapshot used for download, gallery, and email |
| StickerPicker | Edit | Themed retro + cute sticker sheets |
| FramePicker | Edit | Themed frames with live detail previews |
| FramePreview | Edit | Square zoomed preview of a frame's border and paper |
| ThemeTabs | Edit | Shared underline tabs for frame and sticker collections |
| RetakeButton | Edit | Restart the booth |
| DownloadButton | Edit | Save strip to laptop |
| StripAccountActions | Edit | Login prompt, save to gallery, and email strip actions |
| SaveToGalleryButton | Edit | Uploads the rendered strip to `/api/photos` |
| EmailStripForm | Edit | Sends the rendered strip to `/api/email` via Resend |
| LoginForm | Login | Email + password, log in or sign up, redirects back to `?next=` |
| EmptyState | Edit, Gallery | Friendly empty state + action |
| ErrorNotice | Booth, login, edit | Friendly error + retry |
| CameraBlockedNotice | Booth | Permission help |
| Spinner | Buttons, loading | Loading indicator |

Rule: if a button appears on two screens, it is a shared component. Do not copy-paste it.
