type AvatarProps = {
  imageUrl: string | null;
  initials: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
};

const SIZE_CLASSES: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "size-8 text-xs",
  md: "size-12 text-base",
  lg: "size-20 text-2xl",
};

export function Avatar({ imageUrl, initials, size = "sm", label, className = "" }: AvatarProps) {
  const accessibilityProps = label ? { role: "img" as const, "aria-label": label } : {};
  return (
    <span
      {...accessibilityProps}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-ink bg-mint font-display font-black leading-none text-ink ${SIZE_CLASSES[size]} ${className}`}
    >
      {imageUrl ? (
        // Signed storage URLs are dynamic; Next Image optimization is not used for them.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </span>
  );
}
