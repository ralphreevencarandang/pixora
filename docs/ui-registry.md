# Pixora — UI Registry

One place to list every screen and reusable piece. Before you make a new button, check here and reuse one that already exists.

## Screens
| Screen | Route (concept) | What it shows |
|--------|-----------------|---------------|
| Landing | `/` | Retro booth hero, "Open the booth" button, 4-frame strip poster, booth facts band, 3-step how-it-works |
| Camera booth | `/booth` | Layout picker first (no camera until Start camera), then aspect-framed live camera, countdown/instant capture for 1, 2, or 4 shots depending on the chosen layout, Change layout confirmation |
| Edit | `/edit` | Phone: larger sticky compact preview (55dvh cap, no mobile `PRINT` bar, 44px **Enlarge** button on tall layouts that opens a full-screen preview with Done) + single tabbed bottom dock (Frame, Filter, Stickers, Text, Layout) + sticky action bar (Start Over, Save, Download, Share sheet with Instagram + Email). Desktop/tablet: side-by-side workspace with preview/actions left and all sections right. Preview of the chosen layout (Single 840×900, 2 Cuts Horizontal 1240×740, 2 Cuts Vertical 600×920, 2x2 Grid 1040×880, or Classic 4-Cut Strip 600×1664), frame categories, border colors/text/date, filters, stickers, editable text overlays, download, share to Instagram, save to gallery, email strip, start over, confirmed layout change |
| Login | `/login?next=…` | Log in or sign up for gallery/email, then return to the next screen; Google/GitHub buttons, verified notice, OAuth error notice, prefilled email after verification; `/login?oauth=1` finishes an OAuth return |
| Verify code | `/verify-code?email=…&next=…` | Enter the 6-digit email code, resend code with 60s cooldown, honest wrong/expired/too-many errors |
| Forgot password | `/forgot-password` | Email form, inline validation, explicit "No account found" error, sent notice, rate-limit/error states |
| Reset password | `/reset-password?token=…` | New password + confirm form with Show/Hide toggles; friendly invalid/used/expired link problem card with Request a new link |
| Gallery | `/gallery` | Grid of the user's saved photos, download, delete with modal confirmation, empty state (account + logout live in the header profile menu) |
| My Account | `/my-account` | Personal Information, profile picture upload/preview with initials fallback, Change Password form (or managed-by-Google/GitHub note for OAuth-only accounts), friendly logged-out state |
| About / FAQ | `/about` | Honest short explanation of Pixora and common questions; header nav is the way back (no page action buttons) |
| Not found | Any unknown URL | Branded 404 inside the shared header/footer: `404 · Not found` kicker, plain-English message, one primary "Back to the booth" button, real 404 status |
| Email | Inline step on Edit | Send the strip as a PNG attachment to an email address |

## Reusable components
| Component | Used on | Notes |
|-----------|---------|-------|
| PrimaryButton | Landing, booth, edit, login | Accent, 44px; `compact` variant for the mobile edit dock |
| SecondaryButton | Edit, gallery | Outlined, 44px; `compact` variant for the mobile edit dock |
| GhostButton | Edit, gallery | Text-only |
| Countdown | Booth | 3…2…1… snap |
| BoothFlow | Booth | Two-step state machine: layout picker first (shows the page intro), then camera for the chosen layout (intro kept `sr-only` so camera/actions come first); warns before discarding photos from another layout; resets to picker on hide |
| LayoutPicker | Booth | Five tap-friendly layout cards with visual thumbnails, shot counts, selected state, saved-session discard notice, one primary Start camera button; phones get a sticky safe-area bottom action dock (static from `sm` up) |
| LayoutThumbnail | LayoutPicker | SVG miniature of a layout's exact slots and footer in paper/ink/mint tokens |
| ConfirmModal | Booth | Portal alert dialog with focus trap, Escape/backdrop cancel, Keep/Confirm actions for discarding photos on layout change; safe-area padding and max-height scroll on short screens |
| CameraView | Booth | Live preview framed to the layout's slot aspect ratio + countdown overlay; centered `object-cover` center-crop keeps portrait/landscape phone streams unstretched; dynamic-height cap (`55dvh`, `34dvh` short landscape) keeps shutter controls reachable |
| CameraBooth | Booth | Camera permission, states, exact layout shot count (1/2/4) countdown capture, instant 1-shot/Snap now/Spacebar capture, Change layout confirmation, stream cleanup and ended-track retry |
| PhotoStrip | Edit | The stitched layout preview (size depends on `layoutId`, kept at natural ratio via `h-auto w-full`); Pointer Events drag, two-finger pinch/twist, tap-to-deselect, and keyboard placement for stickers and text overlays; composes `StripSelectionOverlay`; PNG snapshot used for download, gallery, and email |
| StripSelectionOverlay | Edit (over PhotoStrip) | Editor-only DOM layer for the selected sticker or text: dashed accent selection box, four 44px corner resize handles, top rotate handle, bottom delete handle; `touch-action: none`, pointer capture gestures, arrow-key resize/rotate, clamped inside the preview; never drawn into exported images |
| StripPrintSlot | Edit | Controlled ink print-slot header + skip control; slides the strip preview down out of the slot, reports when printing ends so the editor UI reveals afterward, and shows it instantly under `prefers-reduced-motion`; on phones the PRINT bar is hidden after printing and the paper padding is tightened; supports an `isExpanded` full-screen preview width |
| StickerPicker | Edit | Themed retro + cute + line-art sticker sheets, resize/rotate controls |
| TextPicker | Edit | New text input (40-char cap + counter, max 5 layers, 16px), selected-text editor, 3 font tiles, color swatches in a mobile snap-scroll row + custom color, Delete text / Clear all |
| FramePicker | Edit | Category pills with icons + counts (Retro/Love/Spooky/Merry/Arcade + Newspaper/Patterns/Scrapbook/Christmas and drop-in categories) in a calm snap-scroll row on phones and wrapped on desktop; frame cards with Recolorable/Fixed art tag, previews rendered for the chosen layout, loads drop-in templates from `/frames/manifest.json` |
| FramePreview | Edit | Legacy frames: zoomed strip preview or full non-strip layout preview; template frames: layout-sized preview with white photo placeholder slots, adapted clip shapes, and aligned header/footer frame typography + art |
| FrameColorPicker | Edit | Background + border preset swatches in calm horizontal snap-scroll rows on phones (6-column grid from `sm` up), custom color wheel, reset; shows a fixed-art note instead of controls for non-recolorable frames |
| FrameTextControls | Edit | 44px "Show date on border" checkbox + 16px "Border text" input (26-char cap) for date/custom border wording |
| FilterPicker | Edit | Compact filter chips (Original through Soft Film) in a calm horizontal snap-scroll row |
| ThemeTabs | Edit | Shared underline tabs for sticker collections in a mobile snap-scroll row (wraps on desktop) |
| EditorTabBar | Edit (phones) | Single calm bottom tab toolbar: Frame, Filter, Stickers, Text, Layout; only one panel visible; proper tab ARIA + arrow/Home/End keyboard navigation; active tab uses ink/mint/accent underline |
| EditorLayoutPanel | Edit (Layout panel) | Current layout thumbnail, shot label, PNG size, description; Back to home; Change layout with confirm that clears the session and returns to `/booth` |
| EditorShareSheet | Edit (phones) | Bottom-sheet dialog opened by the mobile Share action: Share to Instagram + Email strip (or Log in to email); mounted hidden so share pre-render stays warm; focus trap, Escape/backdrop close, scroll lock, focus return |
| StartOverButton | Edit | Clears the session and returns to `/booth` layout picker (label: Start Over); double-click locked; confirms first when the strip has edits (Keep editing focused first); compact mobile variant |
| DownloadButton | Edit | Save strip to laptop; compact mobile variant ("Download" / "Saved.") |
| InstagramShareButton | Edit | Secondary "Share to Instagram" button below Download strip; native file share on supported phones, helper modal otherwise |
| InstagramShareModal | Edit | Portal helper dialog with finished strip preview, 3 short steps, 1-click Download, Copy caption with fallback, focus trap, Escape/X/backdrop close; safe-area padding and max-height scroll on short screens |
| StripAccountActions | Edit | Login prompt, save to gallery, and email strip actions |
| SaveToGalleryButton | Edit | Uploads the rendered strip to `/api/photos`; locks per version and handles already-saved/failed states; compact mobile variant ("Save" / "Save new" / "Saved") |
| GalleryDownloadButton | Gallery | Downloads a saved strip via `/api/photos/[id]/download` with clean filename + iOS share fallback |
| GalleryPhotoList | Gallery | Client list of saved photo cards; removes a card locally after delete and swaps to the "No photos yet." empty state when the last one goes |
| GalleryPhotoCard | Gallery | One saved strip: image (`h-auto w-full`, keeps each PNG's natural ratio for old strips and new layouts), caption/date, Download + Delete buttons; opens the DeletePhotoModal confirmation and handles delete/error/loading state |
| DeletePhotoModal | Gallery | Portal centered modal over a dim ink backdrop: "Delete this photo?" with Keep photo (focused first) and Delete buttons, focus trap, Escape/backdrop close, scroll lock, Deleting… loading state, friendly error inside the modal; safe-area padding and max-height scroll on short screens |
| EmailStripForm | Edit | Sends the rendered strip to `/api/email` via Nodemailer + Gmail SMTP |
| LoginForm | Login | Log in / Sign up with inline validation, SocialLoginButtons on top, First + Last Name on sign-up, Show/Hide password toggles, "Forgot password?" link in Log in mode, friendly server errors, sends sign-up to `/api/otp/start` then `/verify-code`, unverified-login notice with verify link, reset-success notice with prefilled email, redirects back to `?next=` |
| ForgotPasswordForm | Forgot password | Email field, one "Send reset link" primary button, inline errors (including "No account found with that email"), mint sent notice |
| ResetPasswordForm | Reset password | New + confirm password fields with Show/Hide, password rules, one "Reset password" primary button, friendly token/error states + Request a new link |
| SocialLoginButtons | Login | "Continue with Google" / "Continue with GitHub" secondary buttons with inline monochrome icon + label on one centered row, loading/disabled states while redirecting, and friendly inline error notice; "or use email" divider |
| OAuthCallbackHandler | Login (OAuth return) | "Finishing sign-in…" step on `/login?oauth=1` that exchanges the OAuth verifier through `authClient.getSession()` and routes to the safe `next` page; friendly error + Back to log in on failure |
| VerifyCodeForm | Verify code | 6-digit code field, Verify email primary button, Resend code secondary button with live cooldown + status/error notices |
| AuthField | Login, Verify code, Forgot password, Reset password, My Account | Accessible label + input + inline error/helper + optional 44px Show/Hide password button; supports numeric input mode + max length |
| AuthModeTabs | Login | Log in / Sign up mode tabs |
| EmptyState | Edit, Gallery | Friendly empty state + action |
| ErrorNotice | Booth, login, edit | Friendly error + retry |
| CameraBlockedNotice | Booth | Permission help |
| SpaceCue | Booth | Desktop-only `Space` keycap badge + state-aware shot hint (active vs paused); hidden on touch-only screens |
| SoundToggle | Booth | 44px secondary toggle above the camera card: speaker / slashed-speaker icon + "Sound On" or "Muted"; remembers the choice and unlocks audio on first interaction |
| Spinner | Buttons, loading | Loading indicator |
| PageIntro | Booth, Edit, Gallery, Login, About | Shared editorial page header: mono kicker, single fluid `clamp()` `<h1>`, short description, ink top rule |
| BoothPoster | Landing | Decorative 4-frame photo-strip poster with awning stripes and ticket tag |
| SiteHeader | All screens (layout) | Awning stripe, text-only PIXORA wordmark + Booth / Saved Photos / About-FAQ links with active state; mobile Menu toggle that auto-closes on navigation; safe-top notch padding; profile menu slot when signed in |
| HeaderProfile | All screens (layout, server) | Streams signed-in user's name/email + photo or initials into the header profile trigger; renders nothing when signed out |
| HeaderProfileMenu | Header | Avatar/initials + name trigger (name truncates on phones, full width from `sm` up); dropdown with My Account and Logout; full-width safe panel inside 320px screens on phones, right-aligned `w-60` from `sm` up; click/tap/Escape/outside close; loading/error states on logout |
| Avatar | Header, My Account | Ink-bordered square avatar with photo or initials fallback (`sm`/`lg` sizes) |
| AccountPanel | My Account | Personal Information grid + sign-in method chips; composes profile picture and password sections |
| AccountProfilePicture | My Account | File type + 2 MB validation, live blob preview, initials fallback, Save photo primary action, success/error notices |
| AccountChangePassword | My Account | Current/New/Confirm password fields with Show/Hide, inline errors, success notice, OAuth-only managed-by-provider note |
| SiteFooter | All screens (layout) | Booth-green footer with PIXORA wordmark, auto-year copyright, four social icons from `lib/site-config.ts` |
| SocialIcon | Footer | Clean inline SVG marks for Facebook, Instagram, GitHub, TikTok |

Rule: if a button appears on two screens, it is a shared component. Do not copy-paste it.
