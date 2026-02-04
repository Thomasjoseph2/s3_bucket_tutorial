import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { generateUploadURL, initializeS3, uploadFileToS3 } from './s3.js';

dotenv.config();

const app = express();
const PORT = 3000;

// Configure multer to store files in memory
const upload = multer({ storage: multer.memoryStorage() });



// Enable CORS for frontend requests
app.use(cors());
app.use(express.json());

// METHOD 1: Pre-signed URL (Frontend uploads directly to S3)
app.get('/api/upload-url', async (req, res) => {
    const { fileName, fileType } = req.query;

    if (!fileName || !fileType) {
        return res.status(400).json({ error: 'Missing fileName or fileType' });
    }

    try {
        const url = await generateUploadURL(fileName, fileType);
        res.json({ uploadURL: url });
    } catch (err) {
        console.error('Error generating upload URL:', err);
        res.status(500).json({ error: 'Failed to generate upload URL' });
    }
});














// METHOD 2: Backend Upload (File goes through server first)
// This endpoint receives the file, then uploads it to S3 from the backend
app.post('/api/upload-direct', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        const result = await uploadFileToS3(
            req.file.buffer,      // The file data
            req.file.originalname, // Original filename
            req.file.mimetype     // File type
        );

        res.json({
            message: 'File uploaded successfully via backend',
            ...result
        });
    } catch (err) {
        console.error('Error uploading file:', err);
        res.status(500).json({ error: 'Failed to upload file' });
    }
});

const startServer = async () => {
    await initializeS3();
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
};

startServer();
