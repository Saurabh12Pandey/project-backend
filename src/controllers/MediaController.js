import { errorResponse, successResponse } from '../utils/response.js';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import fs from 'fs';
import path from 'path';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export const mediaController = {
  async uploadMedia(req, res) {
    try {
      if (!req.file) {
        return errorResponse(res, 'No file uploaded', 400);
      }

      const isVideo = req.file.mimetype.startsWith('video/');
      const originalPath = req.file.path;
      let mediaPath = `/uploads/media/${req.file.filename}`;

      if (isVideo) {
        const ext = path.extname(req.file.filename);
        const finalFilename = req.file.filename.replace(ext, '_compressed.mp4');
        const compressedPath = path.join(req.file.destination, finalFilename);
        mediaPath = `/uploads/media/${finalFilename}`;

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
                if (err) console.error('Failed to delete raw video file:', err);
              });
              resolve();
            })
            .on('error', (err) => {
              console.error('Video compression error:', err);
              mediaPath = `/uploads/media/${req.file.filename}`;
              resolve(); 
            })
            .save(compressedPath);
        });
      }

      return successResponse(res, {
        message: 'Media uploaded successfully',
        url: mediaPath,
      });
    } catch (error) {
      console.error('Upload media error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  }
};
