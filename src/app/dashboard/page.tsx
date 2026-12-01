import { existsSync } from "node:fs";
import { join } from "node:path";
import DashboardClient from "./DashboardClient";

export default function DashboardPage() {
  const familyPhotoAvailable = existsSync(
    join(process.cwd(), "public", "family-inside.jpg"),
  );
  return <DashboardClient familyPhotoAvailable={familyPhotoAvailable} />;
}
