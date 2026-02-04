import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const UploadSection = ({ type }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [message, setMessage] = useState(null);

    const onDrop = useCallback(acceptedFiles => {
        const selectedFile = acceptedFiles[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setMessage(null);
            setProgress(0);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: type === 'image' ? { 'image/*': [] } : { 'video/*': [] },
        multiple: false
    });

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setMessage(null);

        try {
            // 1. Get Pre-signed URL
            const { data } = await axios.get(`http://localhost:3000/api/upload-url`, {
                params: {
                    fileName: file.name,
                    fileType: file.type
                }
            });

            const { uploadURL } = data;

            // 2. Upload to S3 directly
            await axios.put(uploadURL, file, {
                headers: {
                    'Content-Type': file.type
                },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setProgress(percentCompleted);
                }
            });

            setMessage({ type: 'success', text: 'Upload successful!' });
        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: 'Upload failed. check console for details.' });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="glass-panel" style={{ flex: 1 }}>
            <h2 style={{ marginBottom: '1rem', textTransform: 'capitalize' }}>
                {type} Upload
            </h2>

            <div
                {...getRootProps()}
                className={`upload-container ${isDragActive ? 'active' : ''}`}
                style={{ cursor: 'pointer' }}
            >
                <input {...getInputProps()} />
                <AnimatePresence mode="wait">
                    {!file ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            style={{ textAlign: 'center', color: 'var(--text-secondary)' }}
                        >
                            <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                                Drag & drop your {type} here
                            </p>
                            <p style={{ fontSize: '0.9rem' }}>or click to browse</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                        >
                            {type === 'image' ? (
                                <img src={preview} alt="Preview" style={{ maxHeight: '200px', borderRadius: '0.5rem', maxWidth: '100%' }} />
                            ) : (
                                <video src={preview} controls style={{ maxHeight: '200px', borderRadius: '0.5rem', maxWidth: '100%' }} />
                            )}
                            <p style={{ marginTop: '1rem', color: 'var(--text-primary)' }}>{file.name}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {uploading && (
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                </div>
            )}

            {message && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        marginTop: '1rem',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: message.type === 'success' ? 'var(--success-color)' : 'var(--error-color)',
                        textAlign: 'center'
                    }}
                >
                    {message.text}
                </motion.div>
            )}

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    className="btn-primary"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleUpload();
                    }}
                    disabled={!file || uploading}
                >
                    {uploading ? 'Uploading...' : 'Upload to S3'}
                </button>
            </div>
        </div>
    );
};

export default UploadSection;
