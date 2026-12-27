import { AccountChangePassword } from "@/components/account-change-password";
import { AccountProfilePicture } from "@/components/account-profile-picture";
import type { AccountProfile } from "@/lib/profile";
import { getDisplayName, getInitials } from "@/lib/profile-display";

type AccountPanelProps = {
  profile: AccountProfile;
};

export function AccountPanel({ profile }: AccountPanelProps) {
  const displayName = getDisplayName(profile.fullName, profile.email);
  const initials = getInitials(profile.fullName, profile.email);

  return (
    <div className="flex flex-col gap-10">
      <section
        aria-labelledby="personal-info-heading"
        className="flex flex-col gap-4 border-t-2 border-ink pt-5"
      >
        <div className="flex flex-col gap-1">
          <p className="font-mono text-[11px] uppercase tracking-widest text-booth-green">
            01 / Details
          </p>
          <h2 id="personal-info-heading" className="text-2xl font-black leading-none">
            Personal Information
          </h2>
        </div>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1 border-b border-line pb-3">
            <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">
              First Name
            </dt>
            <dd className="text-base font-semibold">{profile.firstName || "Not set"}</dd>
          </div>
          <div className="flex flex-col gap-1 border-b border-line pb-3">
            <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">
              Last Name
            </dt>
            <dd className="text-base font-semibold">{profile.lastName || "Not set"}</dd>
          </div>
          <div className="flex flex-col gap-1 border-b border-line pb-3 sm:col-span-2">
            <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">Email</dt>
            <dd className="break-all text-base font-semibold">{profile.email}</dd>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">
              Sign-in method
            </dt>
            <dd className="flex flex-wrap gap-2">
              {profile.signInMethods.map((method) => (
                <span
                  key={method}
                  className="inline-flex h-7 items-center rounded-[2px] border border-ink bg-mint px-2 text-xs font-semibold text-ink"
                >
                  {method}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </section>

      <AccountProfilePicture
        displayName={displayName}
        initials={initials}
        initialAvatarUrl={profile.avatarUrl}
      />

      <AccountChangePassword
        hasPassword={profile.hasPassword}
        oauthProviders={profile.oauthProviders}
      />
    </div>
  );
}
