# How to Connect React Node.js to AWS S3
_A complete guide for beginners to upload images and videos directly to S3._

## 📋 Prerequisites
- **Node.js** installed.
- An **AWS Account**.

---

## 🚀 Step 1: AWS Configuration (Critical!)

### 1. Create an S3 Bucket
1. Go to AWS Console > S3.
2. Click **Create bucket**.
3. Give it a unique name (e.g., `my-app-uploads-2026`).
4. **Uncheck** "Block all public access" (if you want these files to be viewable publicly, otherwise keep it blocked and we only strictly use signed URLs). *For this tutorial, uncheck it but acknowledge the warning.*
5. Create the bucket.

### 2. Configure CORS (Cross-Origin Resource Sharing)
*This is the most common reason uploads fail.* You must tell AWS to allow your React app (`http://localhost:5173`) to send data to it.

1. Go to your Bucket > **Permissions** tab.
2. Scroll to **Cross-origin resource sharing (CORS)**.
3. Click **Edit** and paste this JSON:
```json
[
    {
        "AllowedHeaders": [
            "*"
        ],
        "AllowedMethods": [
            "PUT",
            "POST",
            "DELETE",
            "GET"
        ],
        "AllowedOrigins": [
            "http://localhost:5173"
        ],
        "ExposeHeaders": []
    }
]
```
*(Note: If your React app runs on a different port, update `AllowedOrigins`)*

### 3. Get IAM Credentials
1. Go to IAM > Users > **Create User**.
2. Name it `s3-uploader`.
3. Attach policies directly > Search for **AmazonS3FullAccess** (For production, you should create a stricter policy, but this is fine for learning).
4. Create User.
5. Go to the user > **Security credentials** > **Create access key**.
6. Select **Local code**.
7. **COPY THE ACCESS KEY AND SECRET KEY IMMEDIATELY.** You won't see them again.

---

## 🛠️ Step 2: Project Setup

I have already created the project structure for you:
- **Root**: Node.js Backend
- **client/**: React Frontend

### 1. Environment Variables
Rename `.env.example` to `.env` and fill in your details:
```env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1 (or your region)
S3_BUCKET_NAME=your_bucket_name
```

---

## 🧠 Step 3: Understanding the Code

### How it works (The "Pre-signed URL" Pattern)
Instead of sending the file to your Node server (which is slow and uses your server's RAM), we use a smarter approach:
1. **Frontend** asks Backend: "I want to upload `cat.png`."
2. **Backend** asks IAM/S3: "Hey, can I get a temporary secure link for `cat.png`?"
3. **S3** gives a **Pre-signed URL**.
4. **Backend** gives this URL to Frontend.
5. **Frontend** uploads the file **DIRECTLY** to S3 using that URL.

### Backend (`server.js` & `s3.js`)
We use `@aws-sdk/s3-request-presigner`.
```javascript
const command = new PutObjectCommand(params);
const uploadURL = await getSignedUrl(s3Client, command, { expiresIn: 60 });
```
This URL is valid for only 60 seconds! Secure and fast.

### Frontend (`UploadSection.jsx`)
1. We get the file from the user (drag & drop).
2. We call our backend: `GET /api/upload-url`
3. We use `axios.put(uploadURL, file)` to send it to S3.

---

## ▶️ Step 4: Running the App

You can now run both the backend and frontend with a single command!

**In the root folder (s3):**
```bash
npm run dev
```
*This will start the backend on port 3000 and the frontend on port 5173.*

---

🎉 **Done!** Open the React app, drag an image or video, and watch it upload directly to your S3 bucket!
