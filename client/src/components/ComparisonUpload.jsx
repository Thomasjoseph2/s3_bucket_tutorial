import React, { useState } from 'react';
import axios from 'axios';

/**
 * This component demonstrates two different upload strategies:
 * 1. Pre-signed URL: Frontend uploads directly to S3
 * 2. Backend Upload: File goes through server first
 */
const ComparisonUpload = () => {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setMessage('');
    };

    // Method 1: Pre-signed URL (What we taught earlier)
    const uploadViaPresignedURL = async () => {
        if (!file) return;

        setLoading(true);
        setMessage('🔵 Using Pre-signed URL method...');

        try {
            // Step 1: Get the pre-signed URL from backend
            const { data } = await axios.get('http://localhost:3000/api/upload-url', {
                params: {
                    fileName: file.name,
                    fileType: file.type
                }
            });

            // Step 2: Upload directly to S3 using that URL
            await axios.put(data.uploadURL, file, {
                headers: { 'Content-Type': file.type }
            });

            setMessage('✅ Method 1: Upload successful! (File went: Browser → S3)');
        } catch (error) {
            setMessage('❌ Upload failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    // Method 2: Backend Upload (Alternative approach)
    const uploadViaBackend = async () => {
        if (!file) return;

        setLoading(true);
        setMessage('🟣 Using Backend Upload method...');

        try {
            // Create FormData to send file to backend
            const formData = new FormData();
            formData.append('file', file);

            // Send the file to our backend
            const { data } = await axios.post(
                'http://localhost:3000/api/upload-direct',
                formData,
                {
                    headers: { 'Content-Type': 'multipart/form-data' }
                }
            );

            setMessage(`✅ Method 2: ${data.message} (File went: Browser → Backend → S3)`);
        } catch (error) {
            setMessage('❌ Upload failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
            <h2>Upload Method Comparison</h2>

            <input
                type="file"
                onChange={handleFileChange}
                style={{ marginBottom: '1rem', display: 'block' }}
            />

            {file && (
                <p>Selected: <strong>{file.name}</strong></p>
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button
                    onClick={uploadViaPresignedURL}
                    disabled={!file || loading}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: file ? 'pointer' : 'not-allowed'
                    }}
                >
                    Upload via Pre-signed URL
                </button>

                <button
                    onClick={uploadViaBackend}
                    disabled={!file || loading}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#8b5cf6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: file ? 'pointer' : 'not-allowed'
                    }}
                >
                    Upload via Backend
                </button>
            </div>

            {message && (
                <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    backgroundColor: message.includes('✅') ? '#d1fae5' : '#fee2e2',
                    borderRadius: '5px'
                }}>
                    {message}
                </div>
            )}

            <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '5px' }}>
                <h3>Key Differences:</h3>
                <ul>
                    <li><strong>Pre-signed URL:</strong> Faster, no server bandwidth used, file never touches your server</li>
                    <li><strong>Backend Upload:</strong> Slower, uses server bandwidth, but you can process/validate the file</li>
                </ul>
            </div>
        </div>
    );
};

export default ComparisonUpload;
