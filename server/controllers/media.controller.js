import { uploadOnCloudinary } from "../utils/cloudinary.js";
import Media from "../models/MediaAsset.model.js";
import MediaViewLog from "../models/MediaViewLog.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { AsyncHandler } from "../utils/asyncHandler.js";
import { v2 as cloudinary } from 'cloudinary';


const getClientIP = (req) => {
    if (!req) return null;
    const header = req.headers && (req.headers['x-forwarded-for'] || req.headers['X-Forwarded-For']);
    const remote = req.connection?.remoteAddress || req.socket?.remoteAddress || req.ip || null;
    const source = header || remote;
    if (!source) return null;
    const first = String(source).split(',')[0].trim();
    return first.replace(/^::ffff:/, '');
};

// POST /media - to Upload media and create metadata
const uploadMedia = AsyncHandler(async (req, res) => {
    try {
        const { title, type } = req.body;
        const uploaderIP = getClientIP(req);

        console.log(uploaderIP)
        
        if (!title || !type) {
            throw new ApiError(400, "Title and type are required");
        }
        
        if (!['video', 'audio'].includes(type)) {
            throw new ApiError(400, "Media type must be either 'video' or 'audio'");
        }
        
        if (!req.file) {
            throw new ApiError(400, "Media file is required");
        }
        
        // Uploading file to Cloudinary
        const cloudinaryResponse = await uploadOnCloudinary(req.file.path);
        
        if (!cloudinaryResponse) {
            throw new ApiError(500, "Failed to upload file to Cloudinary");
        }
        
        // Generating a signed URL that expires in 10 minutes
        const expirationTime = Math.round(Date.now() / 1000) + (10 * 60); // 10 minutes from now
        
        const signedUrl = cloudinary.url(cloudinaryResponse.public_id, {
            resource_type: cloudinaryResponse.resource_type,
            type: 'upload',
            sign_url: true,
            expires_at: expirationTime,
            secure: true
        });
        
        
        const media = await Media.create({
            title,
            type,
            file_url: signedUrl,
            cloudinary_public_id: cloudinaryResponse.public_id
        });
        
        
        try {
            const fs = await import('fs/promises');
            await fs.unlink(req.file.path);
        } catch (unlinkError) {
            console.error("Failed to delete local file:", unlinkError);
        }
        
        return res.status(201).json(
            new ApiResponse(201, media, "Media uploaded successfully")
        );
        
    } catch (error) {
        throw new ApiError(500, error?.message || "Failed to upload media");
    }
});

// GET /media/:id/stream-url - Get secure streaming URL
const getStreamingUrl = AsyncHandler(async (req, res) => {
    try {
        const { id } = req.params;
        const viewerIP = getClientIP(req);

        console.log(viewerIP);
        
        const media = await Media.findById(id);
        if (!media) {
            throw new ApiError(404, "Media not found");
        }
        
        
        const expirationTime = Math.round(Date.now() / 1000) + (10 * 60); // 10 minutes from now
        
        const newSignedUrl = cloudinary.url(media.cloudinary_public_id, {
            resource_type: media.type, 
            type: 'upload',
            sign_url: true,
            expires_at: expirationTime,
            secure: true
        });
        
        
        media.file_url = newSignedUrl;
        await media.save();
        
        
        await logViewerIP(id, viewerIP);
        
        return res.status(200).json(
            new ApiResponse(200, { 
                streamingUrl: newSignedUrl,
                message: "New signed URL generated, expires in 10 minutes"
            }, "Streaming URL generated successfully")
        );
        
    } catch (error) {
        throw new ApiError(500, error?.message || "Failed to get streaming URL");
    }
});

// Helper function to log viewer IP
const logViewerIP = async (mediaId, viewerIP) => {
    try {
        if (!viewerIP) return; 
        
        let viewLog = await MediaViewLog.findOne({ media_id: mediaId });
        
        if (viewLog) {
            
            viewLog.viewed_by_ip = Array.isArray(viewLog.viewed_by_ip) ? viewLog.viewed_by_ip : [];
            
            if (!viewLog.viewed_by_ip.includes(viewerIP)) {
                viewLog.viewed_by_ip.push(viewerIP);
                await viewLog.save();
            }
        } else {
            await MediaViewLog.create({
                media_id: mediaId,
                viewed_by_ip: [viewerIP]
            });
        }
    } catch (error) {
        console.error("Failed to log viewer IP:", error);
    }
};

export {
    uploadMedia,
    getStreamingUrl
};
