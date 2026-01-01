import { prisma } from "./lib/db";

async function main() {
  try {
    const userCount = await prisma.user.count();
    console.log("DB Connection Success! User count:", userCount);
  } catch (error) {
    console.error("DB Connection Failed!", error);
  }
}

main();
