import axios from 'axios';
import fs from 'fs/promises';
import https from 'https';
import os from 'os';
import path from 'path';
import logger from '../configs/logger.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const ipv4Agent = new https.Agent({ family: 4 });

const getApiKey = (): string => {
    const apiKey = (process.env.GOOGLE_CLOUD_API_KEY || process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        throw new Error('GOOGLE_CLOUD_API_KEY is not configured in server/.env');
    }
    return apiKey;
};

const getImageModel = (): string => (process.env.GOOGLE_IMAGE_MODEL || 'gemini-2.5-flash-image').trim();
const getVideoModel = (): string => (process.env.GOOGLE_VIDEO_MODEL || 'gemini-omni-1.2-flash').trim();

const parseGeminiError = (err: any): string => {
    const status = err?.response?.status;
    const data = err?.response?.data;
    const apiMessage = data?.error?.message || (typeof data === 'string' ? data : err?.message) || 'Unknown error';

    if (status === 401 || status === 403) {
        return `Gemini API error (${status}): ${apiMessage}`;
    }
    if (status === 402 || status === 429) {
        return `Gemini API quota/billing error (${status}): ${apiMessage}`;
    }
    return status ? `Gemini API error (${status}): ${apiMessage}` : String(apiMessage);
};

const downloadReference = async (url: string): Promise<{ data: string; mimeType: string }> => {
    const response = await axios.get<ArrayBuffer>(url, {
        responseType: 'arraybuffer',
        httpsAgent: ipv4Agent,
        timeout: 30000,
    });
    const contentType = String(response.headers['content-type'] || 'image/jpeg').split(';')[0];
    return {
        data: Buffer.from(response.data).toString('base64'),
        mimeType: contentType,
    };
};

export const generateGoogleImages = async (params: {
    prompt: string;
    imageUrls: string[];
    imageCount: number;
    aspectRatio?: string;
}): Promise<{ paths: string[]; directory: string }> => {
    const apiKey = getApiKey();
    const model = getImageModel();
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'gemini-ai-images-'));
    const references = await Promise.all((params.imageUrls || []).map(downloadReference));
    const paths: string[] = [];

    const parts = [
        { text: params.prompt },
        ...references.map((image) => ({
            inlineData: {
                mimeType: image.mimeType,
                data: image.data,
            },
        })),
    ];

    const generationConfig: Record<string, any> = {
        responseModalities: ['IMAGE', 'TEXT'],
    };
    if (params.aspectRatio && ['1:1', '9:16', '16:9', '3:4', '4:3'].includes(params.aspectRatio)) {
        generationConfig.imageConfig = { aspectRatio: params.aspectRatio };
    }

    logger.info('[GeminiAI] Generating images', {
        model,
        imageCount: params.imageCount,
        aspectRatio: params.aspectRatio,
        referenceCount: references.length,
    });

    for (let index = 0; index < params.imageCount; index += 1) {
        try {
            const response = await axios.post(
                `${GEMINI_API_BASE}/models/${model}:generateContent`,
                {
                    contents: [{ parts }],
                    generationConfig,
                },
                {
                    headers: {
                        'x-goog-api-key': apiKey,
                        'Content-Type': 'application/json',
                    },
                    httpsAgent: ipv4Agent,
                    timeout: 90000,
                }
            );

            const responseParts = response.data?.candidates?.[0]?.content?.parts || [];
            const imagePart = responseParts.find((part: any) => part?.inlineData?.data);

            if (!imagePart?.inlineData?.data) {
                const textFallback = responseParts.find((part: any) => part?.text)?.text;
                throw new Error(
                    textFallback
                        ? `Gemini returned text instead of an image: ${textFallback}`
                        : 'Gemini returned no generated image.'
                );
            }

            const outputPath = path.join(directory, `image-${index + 1}.png`);
            await fs.writeFile(outputPath, Buffer.from(imagePart.inlineData.data, 'base64'));
            paths.push(outputPath);

            logger.info('[GeminiAI] Generated image saved', { index: index + 1 });
        } catch (err: any) {
            const message = parseGeminiError(err);
            logger.error('[GeminiAI] Image generation failed', { index: index + 1, error: message });
            throw new Error(message);
        }
    }

    return { paths, directory };
};

export const generateGoogleVideo = async (params: {
    imageUrl: string;
    prompt: string;
    aspectRatio?: string;
    durationSeconds: number;
}): Promise<{ path: string; directory: string }> => {
    const apiKey = getApiKey();
    const model = getVideoModel();
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'gemini-ai-video-'));
    const reference = await downloadReference(params.imageUrl);
    const clampedDuration = Math.max(3, Math.min(Math.round(params.durationSeconds || 5), 15));
    const aspectRatio = params.aspectRatio === '16:9' ? '16:9' : '9:16';

    logger.info('[GeminiAI] Starting Omni video generation via Interactions API', {
        model,
        aspectRatio,
        durationSeconds: clampedDuration,
    });

    try {
        const startRes = await axios.post(
            `${GEMINI_API_BASE}/interactions`,
            {
                model,
                input: [
                    {
                        type: 'text',
                        text: params.prompt,
                    },
                    {
                        type: 'image',
                        mime_type: reference.mimeType,
                        data: reference.data,
                    },
                ],
                background: true,
                response_format: {
                    type: 'video',
                    duration: `${clampedDuration}s`,
                    resolution: '720p',
                    aspect_ratio: aspectRatio,
                    delivery: 'uri',
                },
            },
            {
                headers: {
                    'x-goog-api-key': apiKey,
                    'Content-Type': 'application/json',
                },
                httpsAgent: ipv4Agent,
                timeout: 60000,
            }
        );

        let interaction = startRes.data;
        const interactionId = interaction?.id;

        if (!interactionId && interaction?.status !== 'completed') {
            throw new Error('Gemini Omni did not return an interaction ID.');
        }

        const deadline = Date.now() + 300000;
        while (interaction?.status && interaction.status !== 'completed' && Date.now() < deadline) {
            if (interaction.status === 'failed' || interaction.status === 'cancelled') {
                const errDetail = interaction?.error?.message || `status: ${interaction.status}`;
                throw new Error(`Gemini Omni video generation failed (${errDetail}).`);
            }

            await new Promise((resolve) => setTimeout(resolve, 10000));
            const pollRes = await axios.get(`${GEMINI_API_BASE}/interactions/${interactionId}`, {
                headers: { 'x-goog-api-key': apiKey },
                httpsAgent: ipv4Agent,
                timeout: 30000,
            });
            interaction = pollRes.data;
        }

        if (interaction?.status && interaction.status !== 'completed') {
            throw new Error('Gemini Omni video generation timed out.');
        }

        const outputs: any[] = Array.isArray(interaction?.outputs) ? interaction.outputs : [];
        const videoOutput = outputs.find((item: any) => item?.type === 'video' || item?.uri || item?.data);
        const outputPath = path.join(directory, 'video.mp4');

        if (videoOutput?.data) {
            await fs.writeFile(outputPath, Buffer.from(videoOutput.data, 'base64'));
            return { path: outputPath, directory };
        }

        if (!videoOutput?.uri) {
            throw new Error('Gemini Omni returned no generated video.');
        }

        const downloadRes = await axios.get<ArrayBuffer>(videoOutput.uri, {
            headers: { 'x-goog-api-key': apiKey },
            responseType: 'arraybuffer',
            httpsAgent: ipv4Agent,
            timeout: 120000,
        });

        await fs.writeFile(outputPath, Buffer.from(downloadRes.data));
        return { path: outputPath, directory };
    } catch (err: any) {
        const message = parseGeminiError(err);
        logger.error('[GeminiAI] Video generation failed', { error: message });
        throw new Error(message);
    }
};

export const cleanupGoogleDirectory = async (directory: string): Promise<void> => {
    await fs.rm(directory, { recursive: true, force: true });
};
