import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import DashboardClient from "./DashboardClient";

export default function DashboardPage() {
  const memoriesDirectory = join(process.cwd(), "public", "memories");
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

  return <DashboardClient familyPhotoAvailable={familyPhotoAvailable} memories={memories} />;
}
