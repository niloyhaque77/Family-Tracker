import { existsSync } from "node:fs";
import { join } from "node:path";
import DeveloperPortfolio from "./DeveloperPortfolio";

export default function DeveloperPage() {
  const hasPhoto = existsSync(join(process.cwd(), "public", "profile-photo.jpg"));
  const hasCv = existsSync(join(process.cwd(), "public", "Niloy-CV.pdf"));
  const linkedinUrl = "https://www.linkedin.com/in/hasibulhaqueniloy/";

  return (
    <DeveloperPortfolio
      hasPhoto={hasPhoto}
      hasCv={hasCv}
      linkedinUrl={linkedinUrl}
    />
  );
}
