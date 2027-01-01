/** The short name of a location, such as "BR". Show the full name nearby. */
export function LocationBadge({ shortName }: { shortName: string }) {
  return (
    <span
      aria-hidden
      className="shrink-0 rounded-sm bg-card px-1 text-xs leading-4 font-semibold text-foreground ring-1 ring-border"
    >
      {shortName}
    </span>
  );
}
