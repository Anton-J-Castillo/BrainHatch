// Run this script to seed initial forum categories
// npx tsx scripts/seed-forums.ts

import { prisma } from "@/lib/db";

const categories = [
  {
    name: "General Discussion",
    description: "General topics about courses, learning, and the Brain Hatch community",
    slug: "general-discussion",
    icon: "IconMessage",
    order: 1,
  },
  {
    name: "Course Questions",
    description: "Ask questions about specific courses and lessons",
    slug: "course-questions",
    icon: "IconHelp",
    order: 2,
  },
  {
    name: "Feature Requests",
    description: "Suggest new features or improvements for Brain Hatch",
    slug: "feature-requests",
    icon: "IconBulb",
    order: 3,
  },
  {
    name: "Bug Reports",
    description: "Report technical issues or bugs you've encountered",
    slug: "bug-reports",
    icon: "IconBug",
    order: 4,
  },
  {
    name: "Success Stories",
    description: "Share your learning achievements and success stories",
    slug: "success-stories",
    icon: "IconTrophy",
    order: 5,
  },
];

async function main() {
  console.log("🌱 Seeding forum categories...");

  for (const category of categories) {
    const existing = await prisma.forumCategory.findUnique({
      where: { slug: category.slug },
    });

    if (existing) {
      console.log(`⏭️  Category "${category.name}" already exists, skipping...`);
      continue;
    }

    await prisma.forumCategory.create({
      data: category,
    });

    console.log(`✅ Created category: ${category.name}`);
  }

  console.log("🎉 Forum categories seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding forums:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });