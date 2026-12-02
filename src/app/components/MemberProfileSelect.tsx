"use client";

import MemberAvatar from "./MemberAvatar";
import { useMemberAvatars } from "./AvatarProvider";

export default function MemberProfileSelect({
  label = "Posting as",
  id = "member-profile-select",
  className = "",
}: {
  label?: string;
  id?: string;
  className?: string;
}) {
  const { currentMember } = useMemberAvatars();

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[11px] font-medium uppercase tracking-wider text-gray-500">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#070a13] px-3 py-2">
        <MemberAvatar name={currentMember ?? "Family member"} size="sm" />
        <span id={id} className="min-w-0 flex-1 truncate text-sm font-medium text-white">
          {currentMember ?? "Family member"}
        </span>
      </div>
    </div>
  );
}