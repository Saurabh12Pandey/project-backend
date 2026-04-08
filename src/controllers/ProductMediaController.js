import { productImageModel, productVideoModel, productSpecificationModel } from '../models/Product.js';
import { errorResponse, successResponse, createdResponse, deletedResponse } from '../utils/response.js';
import { validateYoutubeUrl, validateVimeoUrl, getYoutubeVideoId } from '../utils/validation.js';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import fs from 'fs';
import path from 'path';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export const productMediaController = {
  async uploadImages(req, res) {
    try {
      const { productId } = req.params;
      const { altText, titleTag } = req.body;

      if (!req.files || req.files.length === 0) {
        return errorResponse(res, 'No files uploaded', 400);
      }

      const uploadedImages = [];
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        let imageUrl = `/uploads/products/${file.filename}`;

        // Handle Video Compression for Gallery
        if (file.mimetype.startsWith('video/')) {
          const originalPath = file.path;
          const ext = path.extname(file.filename);
          const finalFilename = file.filename.replace(ext, '_gallery_compressed.mp4');
          const compressedPath = path.join(file.destination, finalFilename);
          imageUrl = `/uploads/products/${finalFilename}`;

          // Perform compression
          await new Promise((resolve, reject) => {
            ffmpeg(originalPath)
              .videoCodec('libx264')
              .outputOptions(['-preset fast', '-crf 28'])
              .audioCodec('aac')
              .audioBitrate('128k')
              .size('?x720').withoutEnlargement()
              .toFormat('mp4')
              .on('end', () => {
                fs.unlink(originalPath, (err) => {
                  if (err) console.error('Failed to delete raw product gallery video:', err);
                });
                resolve();
              })
              .on('error', (err) => {
                console.error('Gallery Video compression error:', err);
                // Fallback to original file
                imageUrl = `/uploads/products/${file.filename}`;
                resolve();
              })
              .save(compressedPath);
          });
        }

        const imageId = await productImageModel.create({
          productId,
          imageUrl,
          altText: altText ? (Array.isArray(altText) ? altText[i] || '' : altText) : '',
          titleTag: titleTag ? (Array.isArray(titleTag) ? titleTag[i] || '' : titleTag) : '',
          displayOrder: i,
          isPrimary: i === 0,
        });

        uploadedImages.push({
          id: imageId,
          imageUrl,
          altText: altText ? (Array.isArray(altText) ? altText[i] || '' : altText) : '',
          titleTag: titleTag ? (Array.isArray(titleTag) ? titleTag[i] || '' : titleTag) : '',
        });
      }

      return successResponse(res, uploadedImages);
    } catch (error) {
      console.error('Upload product images error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async addVideo(req, res) {
    try {
      const { productId } = req.params;
      const { videoUrl, videoType, title, description } = req.body;

      if (!videoUrl) {
        return errorResponse(res, 'Video URL is required', 400);
      }

      // Validate YouTube/Vimeo URLs
      if (videoType === 'youtube' && !validateYoutubeUrl(videoUrl)) {
        return errorResponse(res, 'Invalid YouTube URL', 400);
      }

      if (videoType === 'vimeo' && !validateVimeoUrl(videoUrl)) {
        return errorResponse(res, 'Invalid Vimeo URL', 400);
      }

      const videoId = await productVideoModel.create({
        productId,
        videoUrl,
        videoType: videoType || 'youtube',
        title,
        description,
      });

      const video = {
        id: videoId,
        videoUrl,
        videoType,
        title,
        description,
      };

      return createdResponse(res, video);
    } catch (error) {
      console.error('Add product video error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async addSpecifications(req, res) {
    try {
      const { productId } = req.params;
      const { specifications } = req.body;

      if (!Array.isArray(specifications) || specifications.length === 0) {
        return errorResponse(res, 'Specifications array is required', 400);
      }

      // Clear existing specifications to avoid duplicates
      await productSpecificationModel.deleteByProduct(productId);

      const addedSpecs = [];
      for (let i = 0; i < specifications.length; i++) {
        const spec = specifications[i];
        if (!spec.specName || !spec.specValue) {
          return errorResponse(res, 'Each specification must have specName and specValue', 400);
        }

        const specId = await productSpecificationModel.create({
          productId,
          specName: spec.specName,
          specValue: spec.specValue,
          displayOrder: i,
        });

        addedSpecs.push({
          id: specId,
          specName: spec.specName,
          specValue: spec.specValue,
        });
      }

      return createdResponse(res, addedSpecs);
    } catch (error) {
      console.error('Add product specifications error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async deleteImage(req, res) {
    try {
      const { imageId } = req.params;

      await productImageModel.delete(imageId);
      return deletedResponse(res, 'Image deleted successfully');
    } catch (error) {
      console.error('Delete product image error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async deleteVideo(req, res) {
    try {
      const { videoId } = req.params;

      await productVideoModel.delete(videoId);
      return deletedResponse(res, 'Video deleted successfully');
    } catch (error) {
      console.error('Delete product video error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async deleteSpecification(req, res) {
    try {
      const { specId } = req.params;

      await productSpecificationModel.delete(specId);
      return deletedResponse(res, 'Specification deleted successfully');
    } catch (error) {
      console.error('Delete specification error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async updateSpecification(req, res) {
    try {
      const { specId } = req.params;
      const { specName, specValue, displayOrder } = req.body;

      if (!specName || !specValue) {
        return errorResponse(res, 'Specification name and value are required', 400);
      }

      await productSpecificationModel.update(specId, {
        specName,
        specValue,
        displayOrder,
      });

      return successResponse(res, { id: specId, specName, specValue, displayOrder });
    } catch (error) {
      console.error('Update specification error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
