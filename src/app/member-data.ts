export const familyMembers = [
  "Niloy",
  "Muku",
  "Mishu",
  "Mitul",
  "Ishrat",
  "Ammu",
  "Maiza",
] as const;

export const familyProfiles = familyMembers.map((name) => ({
  name,
  role: name === "Niloy" ? "Admin" : "Member",
})) as ReadonlyArray<{ name: (typeof familyMembers)[number]; role: "Admin" | "Member" }>;

/** Per-member login passwords. A member can only enter the portal with this password. */
export const memberPasswords: Record<string, string> = {
  Niloy: "niloy1602",
  Muku: "muku567",
  Mishu: "mishu567",
  Mitul: "mitul567",
  Ishrat: "ishrat567",
  Ammu: "ammu567",
  Maiza: "maiza567",
};

function hashToken(input: string): string {
  let hash = 5381;
  for (let index = 0; index < input.length; index += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(index)) | 0;
  }
  return (hash >>> 0).toString(36);
}

/**
 * A tamper-evident token for a member session. It is derived from the member name
 * and that member's password, so changing the stored member name without the matching
 * password produces an invalid token and forces a fresh login.
 */
export function memberSessionToken(name: string): string {
  const password = memberPasswords[name];
  if (!password) return "";
  return hashToken(`${name}::${password}`);
}

/** Returns true when the name is a known member that has a login password. */
export function canMemberLogin(name: string | null): name is string {
  return Boolean(name && memberPasswords[name]);
}

export const avatarOptions = [
  { id: "baby-girl", label: "Baby girl", background: "#fce7f3", hair: "#6b3f35", shirt: "#e879a8" },
  { id: "young-boy", label: "Young boy", background: "#dbeafe", hair: "#44352d", shirt: "#4f8edb" },
  { id: "young-girl", label: "Young girl", background: "#ede9fe", hair: "#49342d", shirt: "#9b7bea" },
  { id: "aunty", label: "Elderly woman (aunty)", background: "#dcfce7", hair: "#c5cbd3", shirt: "#55a77b" },
  { id: "uncle", label: "Elderly man (uncle)", background: "#ffedd5", hair: "#c5cbd3", shirt: "#d18750" },
  { id: "young-man", label: "Young man", background: "#cffafe", hair: "#3e3029", shirt: "#439bac" },
] as const;

export type AvatarId = (typeof avatarOptions)[number]["id"];
export type AvatarSelection = AvatarId | "default";

export const memberPhotoMap: Record<string, string> = {
  Niloy: "/family-tree/Hasibul%20Haque%20Niloy.jpg",
  "Hasibul Haque Niloy": "/family-tree/Hasibul%20Haque%20Niloy.jpg",
  Muku: "/family-tree/Jasmine%20Akter.jpg",
  "Boro Mama": "/family-tree/boromama.jpg",
  "Sabbir Hossain": "/family-tree/Sabbir%20Hossain.jpg",
  Mishu: "/family-tree/Farzana%20Haque%20Mishu.jpg",
  Mishapu: "/family-tree/Farzana%20Haque%20Mishu.jpg",
  "Farzana Haque Mishu": "/family-tree/Farzana%20Haque%20Mishu.jpg",
  Mitul: "/family-tree/Fouzia%20Mitul.jpg",
  "Fouzia Mitul": "/family-tree/Fouzia%20Mitul.jpg",
  Ishrat: "/family-tree/Ishrat%20Jahan.jpg",
  Isu: "/family-tree/Ishrat%20Jahan.jpg",
  "Ishrat Jahan": "/family-tree/Ishrat%20Jahan.jpg",
  Ammu: "/family-tree/Hasina%20Akter.jpg",
  "Hasina Akter": "/family-tree/Hasina%20Akter.jpg",
  Maiza: "/family-tree/Maiza%20Hasan.jpg",
  "Maiza Hasan": "/family-tree/Maiza%20Hasan.jpg",
  "Zahirul Haque": "/family-tree/Zahirul%20Haque.jpg",
  "Jasmine Akter": "/family-tree/Jasmine%20Akter.jpg",
  "Mehedi Hasan": "/family-tree/Mehedi%20Hasan.jpg",
};
