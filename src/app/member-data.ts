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
