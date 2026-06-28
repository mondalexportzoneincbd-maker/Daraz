import { v2 as cloudinary } from 'cloudinary';

const DEFAULT_TRANSFORMATION = [
    { quality: 'auto:good', fetch_format: 'auto' }
];

export const uploadOptimizedImage = async (filePath, folder = 'products') => {
    if (!filePath) {
        throw new Error('Image path is required for upload');
    }

    const result = await cloudinary.uploader.upload(filePath, {
        folder,
        resource_type: 'image',
        transformation: DEFAULT_TRANSFORMATION,
        eager_async: true,
        eager: [{ format: 'webp', quality: 'auto:good' }]
    });

    return {
        secureUrl: cloudinary.url(result.public_id, {
            secure: true,
            transformation: DEFAULT_TRANSFORMATION
        }),
        webpUrl: cloudinary.url(result.public_id, {
            secure: true,
            format: 'webp',
            transformation: [{ quality: 'auto:good' }]
        }),
        publicId: result.public_id
    };
};