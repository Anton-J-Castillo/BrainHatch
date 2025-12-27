import "server-only";
import { prisma } from "@/lib/db";

interface GetCoursesParams {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  query?: string;
  types?: string[];
}

export async function getAllCourses(params: GetCoursesParams = {}) {
  const { category, minPrice, maxPrice, sort, query, types } = params;

  // Build where clause
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {
    status: "Published",
  };

  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { category: { contains: query, mode: "insensitive" } },
    ];
  }

  if (category && category !== "all") {
    where.category = category;
  }

  if (types && types.length > 0) {
    // Map string values to Enum likely (ORIGINAL, USER_MADE)
    const validTypes = types
      .map((t) => t.toUpperCase())
      .filter((t) => t === "ORIGINAL" || t === "USER_MADE");

    if (validTypes.length > 0) {
      where.type = { in: validTypes };
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  // Build orderBy
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let orderBy: any = { createdAt: "desc" };

  if (sort) {
    switch (sort) {
      case "price-asc":
        orderBy = { price: "asc" };
        break;
      case "price-desc":
        orderBy = { price: "desc" };
        break;
      case "title-asc":
        orderBy = { title: "asc" };
        break;
      case "title-desc":
        orderBy = { title: "desc" };
        break;
      case "duration-asc":
        orderBy = { duration: "asc" };
        break;
      case "duration-desc":
        orderBy = { duration: "desc" };
        break;
      default:
        orderBy = { createdAt: "desc" };
    }
  }

  const data = await prisma.course.findMany({
    where,
    orderBy,
    select: {
      title: true,
      price: true,
      smallDescription: true,
      slug: true,
      fileKey: true,
      id: true,
      level: true,
      duration: true,
      category: true,
      type: true,
      user: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  });

  return data;
}

export async function getCourseFilterData() {
  const [categories, priceAgg] = await Promise.all([
    prisma.course.findMany({
      where: { status: "Published" },
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.course.aggregate({
      where: { status: "Published" },
      _max: { price: true },
    }),
  ]);

  return {
    categories: categories.map((c) => c.category),
    maxPrice: priceAgg._max.price || 100,
  };
}

export type PublicCourseType = Awaited<ReturnType<typeof getAllCourses>>[0];
