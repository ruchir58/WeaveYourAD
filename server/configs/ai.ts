const geminiConfig = {
    apiKey: process.env.GOOGLE_CLOUD_API_KEY || 'not_configured',
    imageModel: process.env.GOOGLE_IMAGE_MODEL || 'gemini-2.5-flash-image',
    videoModel: process.env.GOOGLE_VIDEO_MODEL || 'gemini-omni-1.2-flash',
};

export default geminiConfig;
