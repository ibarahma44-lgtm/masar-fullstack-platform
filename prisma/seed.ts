import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! }),
});

// Every demo account shares this password. Documented in the README.
const DEMO_PASSWORD = "masar-demo-2026";

const talents = [
  {
    name: "Layla Haddad", slug: "layla-haddad", discipline: "Illustration",
    headline: "Editorial illustrator & children's book artist",
    bio: "I draw warm, textured illustrations for magazines, picture books and brand campaigns. My work mixes gouache with digital colour.",
    skills: "Illustration, Procreate, Gouache, Character design, Storyboarding",
    city: "Bologna", country: "Italy", remote: true, availability: "OPEN", years: 6,
    works: [
      ["The Olive Keeper", "A 32-page picture book about a grandmother's olive grove, published in Arabic and Italian.", "Book", 2025],
      ["Market Mornings", "Series of six editorial spreads for a food magazine's autumn issue.", "Editorial", 2024],
    ],
  },
  {
    name: "Omar Nassar", slug: "omar-nassar", discipline: "Photography",
    headline: "Documentary and portrait photographer",
    bio: "Long-form photo stories about people and places. I work with NGOs, newsrooms and cultural institutions.",
    skills: "Documentary, Portrait, Lightroom, Photo editing, Video",
    city: "Milan", country: "Italy", remote: false, availability: "LIMITED", years: 9,
    works: [
      ["Hands of the Old City", "Portrait series of craftspeople in historic workshops.", "Documentary", 2025],
      ["Night Shift", "Photo essay on hospital night staff for a national newspaper.", "Editorial", 2023],
    ],
  },
  {
    name: "Sara Bianchi", slug: "sara-bianchi", discipline: "UI/UX Design",
    headline: "Product designer focused on accessible interfaces",
    bio: "I design clear, accessible products, from research and wireframes to design systems and handoff.",
    skills: "Figma, User research, Design systems, Prototyping, Accessibility",
    city: "Ferrara", country: "Italy", remote: true, availability: "OPEN", years: 4,
    works: [
      ["Clinic Booking App", "Redesign of a patient booking flow that cut drop-off at the payment step.", "Product", 2025],
      ["Museum Wayfinding Kiosk", "Touch-screen interface for a city museum, tested with older visitors.", "Product", 2024],
    ],
  },
  {
    name: "Youssef Khalil", slug: "youssef-khalil", discipline: "Video & Motion",
    headline: "Motion designer and video editor",
    bio: "Short-form video, explainer animation and title sequences for brands and documentaries.",
    skills: "After Effects, Premiere Pro, Motion graphics, Color grading, Storytelling",
    city: "Rome", country: "Italy", remote: true, availability: "OPEN", years: 5,
    works: [
      ["Water Stories", "Animated explainer for an environmental NGO campaign.", "Animation", 2025],
      ["Festival Opening Titles", "Title sequence for an independent film festival.", "Motion", 2024],
    ],
  },
  {
    name: "Giulia Romano", slug: "giulia-romano", discipline: "Writing",
    headline: "Copywriter and content strategist (IT / EN)",
    bio: "I help cultural and tech brands find their voice: websites, campaigns and long-form content in Italian and English.",
    skills: "Copywriting, Content strategy, SEO, Editing, Translation",
    city: "Bologna", country: "Italy", remote: true, availability: "LIMITED", years: 7,
    works: [
      ["Theatre Season Campaign", "Bilingual copy and taglines for a regional theatre's season launch.", "Campaign", 2025],
    ],
  },
  {
    name: "Nour Saleh", slug: "nour-saleh", discipline: "Music & Sound",
    headline: "Sound designer for film, games and podcasts",
    bio: "Field recording, sound design and mixing. I build soundscapes that serve the story.",
    skills: "Sound design, Mixing, Field recording, Reaper, Podcast production",
    city: "Turin", country: "Italy", remote: true, availability: "OPEN", years: 3,
    works: [
      ["City Noise Archive", "A library of 200 field recordings from Turin's markets and trams.", "Sound", 2024],
    ],
  },
  {
    name: "Marco Esposito", slug: "marco-esposito", discipline: "Graphic Design",
    headline: "Brand identity and type designer",
    bio: "Logos, visual identities and custom lettering for restaurants, festivals and start-ups.",
    skills: "Branding, Typography, Illustrator, InDesign, Packaging",
    city: "Naples", country: "Italy", remote: false, availability: "UNAVAILABLE", years: 11,
    works: [
      ["Pizzeria Forno Identity", "Full identity, menu and packaging system for a Neapolitan pizzeria.", "Branding", 2023],
      ["Jazz by the Sea", "Poster series and signage for a summer jazz festival.", "Poster", 2024],
    ],
  },
  {
    name: "Rania Aziz", slug: "rania-aziz", discipline: "Acting & Theatre",
    headline: "Stage actor and drama facilitator",
    bio: "Theatre performer and workshop leader. I run drama workshops for young people and community groups.",
    skills: "Stage acting, Improvisation, Workshop facilitation, Voice, Arabic & English",
    city: "Ferrara", country: "Italy", remote: false, availability: "OPEN", years: 5,
    works: [
      ["Voices Across the Sea", "Devised theatre piece performed with young refugees.", "Theatre", 2025],
    ],
  },
] as const;

const organizations = [
  {
    name: "Studio Arcobaleno", slug: "studio-arcobaleno", industry: "Publishing",
    about: "Independent children's publisher producing illustrated books in five languages.",
    city: "Bologna", country: "Italy", size: "11-50",
  },
  {
    name: "Fondazione Luce", slug: "fondazione-luce", industry: "Culture & Arts",
    about: "Non-profit foundation supporting emerging artists through residencies, grants and open calls.",
    city: "Ferrara", country: "Italy", size: "1-10",
  },
  {
    name: "Pixel Forge", slug: "pixel-forge", industry: "Technology",
    about: "Digital product studio building web and mobile apps for healthcare and education.",
    city: "Milan", country: "Italy", size: "51-200",
  },
  {
    name: "Teatro Nuovo", slug: "teatro-nuovo", industry: "Performing Arts",
    about: "City theatre with a year-round programme of drama, dance and community projects.",
    city: "Ferrara", country: "Italy", size: "11-50",
  },
] as const;

type Opp = {
  org: string; title: string; type: "JOB" | "INTERNSHIP" | "FREELANCE" | "OPEN_CALL";
  discipline: string; description: string; requirements: string; city: string;
  remote: boolean; compensation: string; daysToDeadline: number | null; status?: "OPEN" | "CLOSED";
};

const opportunities: Opp[] = [
  {
    org: "studio-arcobaleno", title: "Illustrator for a bilingual picture book", type: "FREELANCE",
    discipline: "Illustration",
    description: "We are looking for an illustrator for a 24-page picture book about friendship between two cities. Warm, hand-made style preferred.",
    requirements: "Portfolio with children's book work\nAvailable for 3 months\nComfortable with feedback rounds",
    city: "Bologna", remote: true, compensation: "€3,500 flat fee", daysToDeadline: 21,
  },
  {
    org: "pixel-forge", title: "Junior UI/UX Designer", type: "JOB", discipline: "UI/UX Design",
    description: "Join our product team designing patient-facing apps. You will work closely with developers and researchers.",
    requirements: "Strong Figma skills\nUnderstanding of accessibility (WCAG)\nA portfolio showing your process",
    city: "Milan", remote: false, compensation: "€28,000–32,000 / year", daysToDeadline: 30,
  },
  {
    org: "pixel-forge", title: "Motion Design Intern", type: "INTERNSHIP", discipline: "Video & Motion",
    description: "Six-month paid internship creating onboarding animations and product videos.",
    requirements: "After Effects basics\nA showreel (even student work)\nCuriosity",
    city: "Milan", remote: true, compensation: "€800 / month", daysToDeadline: 14,
  },
  {
    org: "fondazione-luce", title: "Open call: Artist residency 2027", type: "OPEN_CALL", discipline: "Illustration",
    description: "A four-week residency in Ferrara for visual artists, with studio space, accommodation and a final exhibition.",
    requirements: "Artists under 35\nProject proposal (max 2 pages)\nPortfolio",
    city: "Ferrara", remote: false, compensation: "Grant €1,500 + accommodation", daysToDeadline: 45,
  },
  {
    org: "fondazione-luce", title: "Documentary photographer for annual report", type: "FREELANCE",
    discipline: "Photography",
    description: "Photograph our residency artists and events across the year for the foundation's annual report.",
    requirements: "Documentary portfolio\nBased in Emilia-Romagna",
    city: "Ferrara", remote: false, compensation: "€250 / day", daysToDeadline: 10,
  },
  {
    org: "teatro-nuovo", title: "Drama workshop facilitator (youth programme)", type: "JOB",
    discipline: "Acting & Theatre",
    description: "Lead weekly drama workshops for teenagers from September to June, ending with a public performance.",
    requirements: "Experience working with young people\nItalian at B1 level or above",
    city: "Ferrara", remote: false, compensation: "Part-time contract", daysToDeadline: 25,
  },
  {
    org: "teatro-nuovo", title: "Sound designer for spring production", type: "FREELANCE",
    discipline: "Music & Sound",
    description: "Create the soundscape and live cues for a new production opening in April.",
    requirements: "Theatre or film sound experience\nQLab knowledge is a plus",
    city: "Ferrara", remote: false, compensation: "€2,000", daysToDeadline: null,
  },
  {
    org: "studio-arcobaleno", title: "Bilingual copy editor (IT/EN)", type: "FREELANCE", discipline: "Writing",
    description: "Edit and proofread English translations of our Italian catalogue.",
    requirements: "Native-level English or Italian\nPublishing experience",
    city: "Bologna", remote: true, compensation: "€25 / hour", daysToDeadline: null, status: "CLOSED",
  },
];

async function main() {
  console.log("Resetting data…");
  await prisma.application.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.work.deleteMany();
  await prisma.talentProfile.deleteMany();
  await prisma.organizationProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const talentIds: Record<string, string> = {};
  const orgIds: Record<string, string> = {};

  for (const t of talents) {
    const user = await prisma.user.create({
      data: {
        email: `${t.slug}@demo.masar.app`, name: t.name, role: "TALENT", passwordHash,
        talent: {
          create: {
            slug: t.slug, headline: t.headline, bio: t.bio, discipline: t.discipline, skills: t.skills,
            city: t.city, country: t.country, remote: t.remote, availability: t.availability,
            yearsExperience: t.years, onboarded: true,
            works: {
              create: t.works.map(([title, description, category, year]) => ({ title, description, category, year })),
            },
          },
        },
      },
      include: { talent: true },
    });
    talentIds[t.slug] = user.talent!.id;
  }

  for (const o of organizations) {
    const user = await prisma.user.create({
      data: {
        email: `${o.slug}@demo.masar.app`, name: o.name, role: "ORGANIZATION", passwordHash,
        organization: { create: { ...o, onboarded: true } },
      },
      include: { organization: true },
    });
    orgIds[o.slug] = user.organization!.id;
  }

  const day = 24 * 60 * 60 * 1000;
  const oppIds: string[] = [];
  for (const [i, o] of opportunities.entries()) {
    const opp = await prisma.opportunity.create({
      data: {
        organizationId: orgIds[o.org], title: o.title, type: o.type, discipline: o.discipline,
        description: o.description, requirements: o.requirements, city: o.city, remote: o.remote,
        compensation: o.compensation, status: o.status ?? "OPEN",
        deadline: o.daysToDeadline ? new Date(Date.now() + o.daysToDeadline * day) : null,
        createdAt: new Date(Date.now() - i * 2 * day),
      },
    });
    oppIds.push(opp.id);
  }

  await prisma.application.createMany({
    data: [
      { opportunityId: oppIds[0], talentId: talentIds["layla-haddad"], status: "SHORTLISTED",
        message: "I'd love to illustrate this story. My picture book 'The Olive Keeper' uses a similar warm palette." },
      { opportunityId: oppIds[1], talentId: talentIds["sara-bianchi"], status: "PENDING",
        message: "Accessible healthcare products are exactly what I enjoy designing. Portfolio attached on my profile." },
      { opportunityId: oppIds[2], talentId: talentIds["youssef-khalil"], status: "PENDING",
        message: "I've made explainer animations for NGOs and would like to grow in product motion." },
      { opportunityId: oppIds[5], talentId: talentIds["rania-aziz"], status: "ACCEPTED",
        message: "I run youth drama workshops in Ferrara and would be happy to lead this programme." },
    ],
  });

  console.log(`Seeded ${talents.length} talents, ${organizations.length} organizations, ${opportunities.length} opportunities.`);
  console.log(`Demo password for every account: ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
