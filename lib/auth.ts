import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";
import { env } from "./env";
import { emailOTP, username } from "better-auth/plugins";
import { admin } from "better-auth/plugins";
import { sendOTPEmail } from "./email";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "postgresql", ...etc
  }),
  socialProviders: {
    github: {
      clientId: env.AUTH_GITHUB_CLIENT_ID,
      clientSecret: env.AUTH_GITHUB_SECRET,
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              name: user.name || user.email?.split("@")[0] || "User",
              image:
                user.image ||
                `https://avatar.vercel.sh/${user.email || "default"}`,
            },
          };
        },
      },
    },
  },
  user: {
    additionalFields: {
      canCreateCourses: {
        type: "boolean",
        defaultValue: false,
      },
      equippedBorderId: {
        type: "string",
        required: false,
      },
      equippedBorderUrl: {
        type: "string",
        required: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        await sendOTPEmail(email, otp);
      },
    }),
    admin(),
    username(),
  ],
});
