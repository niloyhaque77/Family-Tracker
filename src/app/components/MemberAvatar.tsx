const avatarBackgrounds: Record<string, string> = {
  Muku: "bg-sky-500/20",
  Mishapu: "bg-pink-500/20",
  Isu: "bg-cyan-500/20",
  Borapu: "bg-amber-500/20",
  Niloy: "bg-orange-500/20",
  Maiza: "bg-violet-500/20",
  Ammu: "bg-rose-500/20",
};

export default function MemberAvatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "md" | "lg";
}) {
  const dimensions = size === "lg" ? "h-16 w-16" : "h-11 w-11";

  return (
    <span
      role="img"
      aria-label={`${name} profile avatar`}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${dimensions} ${avatarBackgrounds[name] ?? "bg-violet-500/20"}`}
    >
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-full w-full">
        <circle cx="32" cy="23" r="11" fill="#f5d0b5" />
        <path d="M11 60c1-13 8-21 21-21s20 8 21 21H11Z" fill="#c4b5fd" />
        <path d="M21 21c0-9 5-14 12-14s12 5 12 14c-3-3-7-5-12-5s-9 2-12 5Z" fill="#312e3b" />
        <path d="M27 31c1.5 2 3.2 3 5 3s3.5-1 5-3" fill="none" stroke="#9a5d52" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}
