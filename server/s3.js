import {
  S3Client, PutObjectCommand,
  CreateBucketCommand, HeadBucketCommand,
  PutBucketCorsCommand
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import dotenv from 'dotenv';

dotenv.config();
// Initialize S3 Client directly with environment variables
// Note: dotenv.config() is called in server.js (the entry point)

// Initialize S3 Client directly with environment variables
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

/**
 * Ensures the S3 bucket exists and is configured correctly.
 */
export async function initializeS3() {

  const bucketName = process.env.S3_BUCKET_NAME;

  if (!bucketName) {
    console.error('❌ Error: S3_BUCKET_NAME is missing in .env');
    process.exit(1); // Exit if critical config is missing
  }

  try {
    // Check if bucket exists
    await s3Client.send(new HeadBucketCommand({ Bucket: bucketName }));

    console.log(`✅ Bucket "${bucketName}" exists.`);

  } catch (error) {

    if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {

      console.log(`ℹ️ Bucket "${bucketName}" not found. Creating...`);

      try {

        await s3Client.send(new CreateBucketCommand({

          Bucket: bucketName,
          // Only add LocationConstraint if NOT in us-east-1

          ...(process.env.AWS_REGION !== 'us-east-1' && {

            CreateBucketConfiguration: { LocationConstraint: process.env.AWS_REGION }

          })
        }));
        console.log(`✅ Bucket "${bucketName}" created successfully.`);
      } catch (createError) {
        console.error('❌ Error creating bucket:', createError);
        return;
      }
    } else {
      console.error('❌ Error checking bucket:', error);
      return;
    }
  }

  // Determine allowed origins (Use .env for production, default to localhost for dev)
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ["http://localhost:5173", "http://localhost:3000"];

  // Configure CORS
  try {
    await s3Client.send(new PutBucketCorsCommand({
      Bucket: bucketName,
      CORSConfiguration: {
        CORSRules: [{
          AllowedHeaders: ["*"],
          AllowedMethods: ["PUT", "POST", "DELETE", "GET", "HEAD"],
          AllowedOrigins: allowedOrigins,
          ExposeHeaders: ["ETag"]
        }]
      }
    }));
    console.log(`✅ CORS configured for origins: ${allowedOrigins.join(', ')}`);
  } catch (corsError) {
    console.error('❌ Error configuring CORS:', corsError);
  }
}

/**
 * METHOD 1: Generate Pre-signed URL (Frontend uploads directly to S3)
 */
export async function generateUploadURL(fileName, fileType) {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: `${Date.now()}-${fileName}`,
    ContentType: fileType
  });

  return await getSignedUrl(s3Client, command, { expiresIn: 60 });
}

/**
 * METHOD 2: Direct Backend Upload (Backend uploads to S3)
 * This method is useful when you need to:
 * - Process the file before uploading (resize images, scan for viruses, etc.)
 * - Validate file contents on the server
 * - Keep upload logic completely server-side
 */
export async function uploadFileToS3(fileBuffer, fileName, fileType) {
  const uniqueFileName = `${Date.now()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: uniqueFileName,
    Body: fileBuffer,  // The actual file data
    ContentType: fileType
  });

  try {
    await s3Client.send(command);

    // Return the public URL of the uploaded file
    const fileUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${uniqueFileName}`;

    return {
      success: true,
      fileName: uniqueFileName,
      url: fileUrl
    };
  } catch (error) {
    console.error('Error uploading to S3:', error);
    throw error;
  }
}
