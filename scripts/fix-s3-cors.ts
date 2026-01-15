import { S3Client, PutBucketCorsCommand } from "@aws-sdk/client-s3";
import * as dotenv from "dotenv";
import path from "path";

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const env = {
  AWS_REGION: process.env.AWS_REGION || "auto",
  AWS_ENDPOINT_URL_S3: process.env.AWS_ENDPOINT_URL_S3,
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES:
    process.env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES,
};

async function fixCors() {
  if (
    !env.AWS_ACCESS_KEY_ID ||
    !env.AWS_SECRET_ACCESS_KEY ||
    !env.AWS_ENDPOINT_URL_S3 ||
    !env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES
  ) {
    console.error(
      "Missing required environment variables. Please check your .env file."
    );
    process.exit(1);
  }

  console.log(
    `Configuring CORS for bucket: ${env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES}`
  );
  console.log(`Endpoint: ${env.AWS_ENDPOINT_URL_S3}`);

  const s3Client = new S3Client({
    region: env.AWS_REGION,
    endpoint: env.AWS_ENDPOINT_URL_S3,
    credentials: {
      accessKeyId: env.AWS_ACCESS_KEY_ID as string,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY as string,
    },
    forcePathStyle: false, // Tigris usually works better with this false, or depends on setup
  });

  const corsConfiguration = {
    CORSRules: [
      {
        AllowedHeaders: ["*"],
        AllowedMethods: ["GET", "PUT", "POST", "DELETE", "HEAD"],
        AllowedOrigins: [
          "https://brainhatchacademy.vercel.app",
          "http://localhost:3000",
        ],
        ExposeHeaders: ["ETag"],
        MaxAgeSeconds: 3000,
      },
    ],
  };

  try {
    const command = new PutBucketCorsCommand({
      Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES,
      CORSConfiguration: corsConfiguration,
    });

    await s3Client.send(command);
    console.log("Successfully updated CORS configuration.");
  } catch (error) {
    console.error("Error updating CORS configuration:", error);
  }
}

fixCors();
