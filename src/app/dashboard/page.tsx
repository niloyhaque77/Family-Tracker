import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import DashboardClient from "./DashboardClient";

const familyTreeAliases: Record<string, string[]> = {
  boromama: ["boro mama", "boromama"],
  zahirul: ["zahirul haque", "zahirul"],
  hasina: ["hasina akter", "hasina"],
  fouzia: ["fouzia mitul", "fouzia", "mitul"],
  jasmine: ["jasmine akter", "jasmine"],
  mehedi: ["mehedi hasan", "mehedi"],
  mishu: ["farzana haque mishu", "farzana", "mishu"],
  sabbir: ["sabbir hossain", "sabbir", "hossain"],
  ishrat: ["ishrat jahan", "ishrat", "jahan"],
  niloy: ["hasibul haque niloy", "hasibul", "niloy"],
  maiza: ["maiza hasan", "maiza"],
};

function normalizeName(value: string) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function DashboardPage() {
  const memoriesDirectory = join(process.cwd(), "public", "memories");
  const familyTreeDirectory = join(process.cwd(), "public", "family-tree");
  const familyPhotoAvailable = existsSync(
    join(process.cwd(), "public", "family-inside.jpg"),
  );
  const memories = existsSync(memoriesDirectory)
    ? readdirSync(memoriesDirectory, { withFileTypes: true })
        .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name))
        .map((entry) => ({
          src: `/memories/${encodeURIComponent(entry.name)}`,
          title: entry.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        }))
        .sort((first, second) => first.title.localeCompare(second.title, undefined, { numeric: true }))
    : [];

  const treeFiles = existsSync(familyTreeDirectory)
    ? readdirSync(familyTreeDirectory, { withFileTypes: true })
        .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name))
        .map((entry) => ({
          src: `/family-tree/${encodeURIComponent(entry.name)}`,
          normalized: normalizeName(entry.name),
          compact: normalizeName(entry.name).replace(/\s+/g, ""),
        }))
    : [];

  const familyTreePhotos: Record<string, string> = {};
  for (const [memberId, aliases] of Object.entries(familyTreeAliases)) {
    const match = aliases.reduce<string | undefined>((found, alias) => {
      if (found) return found;
      const compactAlias = alias.replace(/\s+/g, "");
      const file = treeFiles.find(
        (item) => item.normalized === alias || item.compact === compactAlias,
      );
      return file?.src;
    }, undefined);
    if (match) {
      familyTreePhotos[memberId] = match;
    }
  }

  return (
    <DashboardClient
      familyPhotoAvailable={familyPhotoAvailable}
      memories={memories}
      familyTreePhotos={familyTreePhotos}
    />
  );
}
