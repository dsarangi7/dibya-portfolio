import type { Metadata } from "next";
import ProjectDetailLayout from "@/app/components/project-detail-layout";
import { BookingPanel } from "@/app/components/booking-panel";

const title = "Let's hangout";
const description =
  "Book a one-to-one session: a working session on SaaS and analytics tools for battery and energy companies, or mentoring for PhD students and researchers moving into industry.";

export const metadata: Metadata = {
  title: `${title} | Dibya Jyoti Sarangi`,
  description,
  alternates: { canonical: "/book" },
  openGraph: { type: "website", url: "/book", title: `${title} | Dibya Jyoti Sarangi`, description },
};

export default function BookPage() {
  return (
    <ProjectDetailLayout
      title={title}
      category="Consulting · Mentoring"
      description={description}
      note="Sessions run on video. Times are shown in your timezone. Company tools are described at summary level only."
    >
      <BookingPanel />
    </ProjectDetailLayout>
  );
}
