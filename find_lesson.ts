import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const course = await prisma.course.findFirst({
    select: {
      slug: true,
      chapter: { select: { lessons: { select: { id: true } } } },
    },
  });
  console.log(JSON.stringify(course, null, 2));
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
