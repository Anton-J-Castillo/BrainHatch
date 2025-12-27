"use server";

import { requireCreator } from "@/app/data/auth/require-creator";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zodSchemas";
import { request } from "@arcjet/next";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 3,
  })
);

export async function createCourseAction(
  values: CourseSchemaType
): Promise<ApiResponse> {
  const session = await requireCreator();

  try {
    const req = await request();
    const decision = await aj.protect(req, {
      fingerprint: session.user.id,
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return {
          status: "error",
          message: "You have been blocked due to rate limiting",
        };
      } else {
        return {
          status: "error",
          message: "You are a bot! If this is a mistake, contact our support.",
        };
      }
    }

    const validation = courseSchema.safeParse(values);

    if (!validation.success) {
      return {
        status: "error",
        message: "Invalid Form Data",
      };
    }

    // Only create Stripe product for paid courses
    let stripePriceId: string | null = null;

    if (validation.data.price > 0) {
      const stripeProduct = await stripe.products.create({
        name: validation.data.title,
        description: validation.data.smallDescription,
        default_price_data: {
          currency: "usd",
          unit_amount: validation.data.price * 100,
        },
      });

      stripePriceId = stripeProduct.default_price as string;
    }

    // Determine Course Type
    const isAdmin = session.user.role === "admin";

    // Admins create ORIGINAL, verified creators create USER_MADE
    const type = isAdmin ? "ORIGINAL" : "USER_MADE";

    // Append unique ID for community courses if not already unique
    let finalSlug = validation.data.slug;
    if (type === "USER_MADE") {
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      finalSlug = `${validation.data.slug}-${uniqueSuffix}`;
    }

    await prisma.course.create({
      data: {
        ...validation.data,
        slug: finalSlug,
        userId: session.user.id,
        stripePriceId: stripePriceId,
        type: type,
      },
    });

    return {
      status: "success",
      message: "Course created successfully",
      // Return type to help redirection if needed
    };
  } catch (error) {
    console.error("Create course error:", error);
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to create course",
    };
  }
}
