import { headers } from "next/headers";
import { PortfolioGame } from "@/components/game/portfolio-game";
import {
  type ExperienceItemType,
  WorkExperience,
} from "@/components/work-experience";

const WORK_EXPERIENCE: ExperienceItemType[] = [
  {
    id: "pjgjm40j3bcxb1sw4v2rttty",
    companyName: "Checktudo",
    companyLogo:
      "https://46g41g612x.ufs.sh/f/nRNuYSh7ziMI9GFWChjlFOYzd29bELsBputcDwUQS3f6HMGy",
    positions: [
      {
        id: "30d3a9fb-021d-452a-9d27-83655369b4b9",
        title: "Senior Software Engineer (Frontend)",
        employmentPeriod: "07.2025 — present",
        employmentType: "Part-time",
        icon: "code",
        description:
          "I build and maintain the frontend of Checktudo’s web apps with Next.js, Tailwind CSS, and TypeScript.",
        skills: [
          "Next.js",
          "Tailwind CSS",
          "TypeScript",
          "React",
          "Vercel",
          "PostgreSQL",
        ],
        isExpanded: true,
      },
    ],
    isCurrentEmployer: true,
  },
  {
    id: "m1i2qbfyht93ycga6hr6yre8",
    companyName: "Foozi",
    companyLogo:
      "https://46g41g612x.ufs.sh/f/nRNuYSh7ziMIvaAghKmJrqf0Su95PjMXek1pKbmR3CGAZncO",
    positions: [
      {
        id: "9a90cac3-a507-4e8a-94e1-876fdd22777b",
        title: "Senior Software Engineer",
        employmentPeriod: "12.2024 — present",
        employmentType: "Full-time",
        icon: "code",
        description:
          "I build and maintain the dashboard that Foozi’s team and clients use.",
        skills: [
          "React",
          "TypeScript",
          "Tailwind CSS",
          "Next.js",
          "Vercel",
          "Project Management",
          "Research",
          "PostgreSQL",
          "Docker",
          "Drizzle",
          "Zod",
          "React Query",
          "React Hook Form",
          "Lucide React",
          "NestJS",
          "PostHog",
          "Redis",
          "Shadcn UI",
        ],
      },
    ],
    isCurrentEmployer: true,
  },
  {
    id: "vanlb95ohggmq2jk678in06y",
    companyName: "Growth Venture",
    companyLogo:
      "https://46g41g612x.ufs.sh/f/nRNuYSh7ziMI3lleSj46F5VlIkhxOeH0GNTYLAMXaitSzn8f",
    positions: [
      {
        id: "81da36fe-21f7-440a-b593-8029310ca2c7",
        title: "Senior Software Engineer",
        employmentPeriod: "12.2022 — 12.2024",
        employmentType: "Full-time",
        icon: "code",
        description:
          "I built and maintained web apps with React, TypeScript, Tailwind CSS, and Next.js.",
        skills: [
          "React",
          "TypeScript",
          "Tailwind CSS",
          "Next.js",
          "Vercel",
          "PostgreSQL",
          "Docker",
          "Zod",
          "React Query",
          "React Hook Form",
          "Font Awesome",
          "Redis",
          "Shadcn UI",
          "Medusa.js",
          "Stripe",
          "Strapi",
          "AWS S3",
          "AWS IVS",
        ],
      },
      {
        id: "9d7a249f-4857-44a9-a5b4-a34f4e085bb9",
        title: "Mid-Level Software Engineer",
        employmentPeriod: "07.2022 — 12.2022",
        employmentType: "Full-time",
        icon: "code",
        description:
          "I built and maintained web apps with React, TypeScript, Tailwind CSS, and Next.js.",
        skills: [
          "React",
          "TypeScript",
          "Tailwind CSS",
          "Next.js",
          "Vercel",
          "PostgreSQL",
          "Docker",
          "Zod",
          "React Query",
          "React Hook Form",
          "Font Awesome",
          "Strapi",
          "AWS S3",
        ],
      },
    ],
    isCurrentEmployer: false,
  },
  {
    id: "tlfmghp3c4apnyue7kemlo6s",
    companyName: "Coopers Digital Production",
    companyLogo:
      "https://46g41g612x.ufs.sh/f/nRNuYSh7ziMIHrevdEs89QPRFU6mvnscaLijqr4SD3lbyXoM",
    positions: [
      {
        id: "9d7a249f-4857-44a9-a5b4-a34f4e085bb9",
        title: "Mid-Level Software Engineer",
        employmentPeriod: "07.2022 — 12.2022",
        employmentType: "Full-time",
        icon: "code",
        description:
          "I built websites for agency clients using WordPress, PHP, and MySQL.",
        skills: [
          "React",
          "TypeScript",
          "Tailwind CSS",
          "Next.js",
          "Vercel",
          "Zod",
          "React Query",
          "React Hook Form",
          "WordPress",
          "Headless WordPress",
          "PHP",
          "MySQL",
        ],
      },
    ],
    isCurrentEmployer: false,
  },
];

const linkedins = {
  pt: "https://www.linkedin.com/in/ylyra/",
  default: "https://www.linkedin.com/in/ylyra/?locale=en_US",
};

export default async function Page() {
  const h = await headers();
  const lang = (h.get("accept-language")?.split(",")[0] || "en")
    .toLocaleLowerCase()
    .split("-")[0];
  const linkedin =
    linkedins[lang as keyof typeof linkedins] || linkedins.default;

  return (
    <PortfolioGame linkedin={linkedin}>
      <WorkExperience experiences={WORK_EXPERIENCE} />
    </PortfolioGame>
  );
}
