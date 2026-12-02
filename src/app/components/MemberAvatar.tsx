"use client";

import Image from "next/image";
import { avatarOptions, memberPhotoMap } from "../member-data";
import { useMemberAvatars } from "./AvatarProvider";

const defaultPalettes: Record<string, { background: string; hair: string; shirt: string }> = {
  Niloy: { background: "#dbeafe", hair: "#40362e", shirt: "#4f8edb" },
  Muku: { background: "#ede9fe", hair: "#49342d", shirt: "#9b7bea" },
  Mishu: { background: "#fce7f3", hair: "#6b3f35", shirt: "#e879a8" },
  Mitul: { background: "#dcfce7", hair: "#44352d", shirt: "#55a77b" },
  Ishrat: { background: "#ffedd5", hair: "#4b3832", shirt: "#d18750" },
  Ammu: { background: "#e0f2fe", hair: "#48404a", shirt: "#438caa" },
  Maiza: { background: "#fce7f3", hair: "#6b3f35", shirt: "#e879a8" },
};

export default function MemberAvatar({
  name,
  size = "md",
  avatarId: avatarOverride,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  avatarId?: string;
}) {
  const { avatars } = useMemberAvatars();
  const dimensions = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-16 w-16" : "h-11 w-11";
  const photoSrc = !avatarOverride ? memberPhotoMap[name] : undefined;

  if (photoSrc) {
    const pixelSize = size === "sm" ? "32px" : size === "lg" ? "64px" : "44px";
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-[#0e1526] ${dimensions}`}
      >
        <Image
          src={photoSrc}
          alt={name}
          fill
          sizes={pixelSize}
          className="object-cover object-top"
        />
      </span>
    );
  }

  const avatarId = avatarOverride ?? avatars[name] ?? (name === "Maiza" ? "baby-girl" : "default");
  const option = avatarOptions.find((avatar) => avatar.id === avatarId);
  const palette = defaultPalettes[name] ?? { background: "#312e4b", hair: "#312e3b", shirt: "#a78bfa" };
  const background = option?.background ?? palette.background;
  const hair = option?.hair ?? palette.hair;
  const shirt = option?.shirt ?? palette.shirt;
  const isBaby = avatarId === "baby-girl";
  const isGirl = avatarId === "young-girl" || isBaby || avatarId === "aunty";
  const isElder = avatarId === "aunty" || avatarId === "uncle";

  return (
    <span
      role="img"
      aria-label={`${name} profile avatar${option ? `: ${option.label}` : ""}`}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${dimensions}`}
      style={{ backgroundColor: background }}
    >
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-full w-full">
        {isGirl && !isBaby && (
          <path d="M15 31c0-17 7-24 17-24s17 8 17 24v16H15V31Z" fill={hair} />
        )}
        {isBaby && <><circle cx="16" cy="21" r="6" fill={hair} /><circle cx="48" cy="21" r="6" fill={hair} /></>}
        {isElder && <circle cx="46" cy="13" r="7" fill={hair} />}
        {!isGirl && !isBaby && <path d="M16 27c0-15 7-21 16-21s16 6 16 21c-5-5-10-7-16-7s-11 2-16 7Z" fill={hair} />}
        <ellipse cx="32" cy="28" rx="13" ry="15" fill="#f2c7a8" />
        {isBaby && <path d="M19 25c2-11 7-16 13-16s11 5 13 16c-4-4-8-6-13-6s-9 2-13 6Z" fill={hair} />}
        {isGirl && !isBaby && <path d="M19 20c3-10 8-14 13-14 7 0 12 5 14 14-5-4-9-6-14-6s-9 2-13 6Z" fill={hair} />}
        {avatarId === "young-boy" && <path d="M19 23c1-11 6-17 13-17s12 6 13 17c-4-4-8-6-13-6s-9 2-13 6Z" fill={hair} />}
        {avatarId === "young-man" && <path d="M19 22c1-12 7-17 15-17 6 0 11 4 12 12-7-3-15-2-27 5Z" fill={hair} />}
        <circle cx="27" cy="28" r="1" fill="#3d302d" />
        <circle cx="37" cy="28" r="1" fill="#3d302d" />
        <path d="M29 35c2 1.5 4 1.5 6 0" fill="none" stroke="#a45f58" strokeWidth="1.5" strokeLinecap="round" />
        {avatarId === "aunty" && <><circle cx="27" cy="29" r="4" fill="none" stroke="#69616a" strokeWidth="1.2" /><circle cx="37" cy="29" r="4" fill="none" stroke="#69616a" strokeWidth="1.2" /><path d="M31 29h2" stroke="#69616a" strokeWidth="1.2" /></>}
        {avatarId === "uncle" && <path d="M25 34c2-2 4-2 7 0 3-2 5-2 7 0" fill="none" stroke={hair} strokeWidth="2" strokeLinecap="round" />}
        <path d={isBaby ? "M8 64c1-13 10-20 24-20s23 7 24 20H8Z" : "M9 64c1-15 9-22 23-22s22 7 23 22H9Z"} fill={shirt} />
      </svg>
    </span>
  );
}
