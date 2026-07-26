const path = require('path');
const fs = require('fs');
const Media = require('../models/Media');
const { successResponse, errorResponse, paginate, getPaginationMeta } = require('../utils/helpers');
const logger = require('../utils/logger');

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(errorResponse('No file uploaded'));
    }

    const file = req.file;
    const fileType = file.mimetype.startsWith('image/') ? 'image' : 'document';

    let width = null;
    let height = null;
    if (fileType === 'image') {
      const sharp = require('sharp');
      try {
        const metadata = await sharp(file.path).metadata();
        width = metadata.width;
        height = metadata.height;
      } catch (e) {
        // Not a processable image
      }
    }

    const media = await Media.create({
      filename: file.filename,
      original_name: file.originalname,
      file_path: `/uploads/${file.filename}`,
      file_type: fileType,
      file_size: file.size,
      mime_type: file.mimetype,
      uploaded_by: req.user.user_id,
      width,
      height
    });

    logger.info(`File uploaded: ${media.original_name} by user ${req.user.user_id}`);
    res.status(201).json(successResponse({ media }, 'File uploaded successfully'));
  } catch (error) {
    logger.error('File upload error:', error);
    res.status(500).json(errorResponse('Failed to upload file'));
  }
};

const getMedia = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media) {
      return res.status(404).json(errorResponse('Media not found'));
    }
    res.json(successResponse({ media }));
  } catch (error) {
    logger.error('Get media error:', error);
    res.status(500).json(errorResponse('Failed to fetch media'));
  }
};

const getAllMedia = async (req, res) => {
  try {
    const { page, limit, file_type, uploaded_by, search } = req.query;
    const { page: pageNum, limit: limitNum, offset } = paginate(page, limit);

    const result = await Media.findAll({
      page: pageNum, limit: limitNum, offset,
      file_type: file_type || undefined,
      uploaded_by: uploaded_by || undefined,
      search: search || undefined
    });

    const pagination = getPaginationMeta(result.total, pageNum, limitNum);
    res.json(successResponse({ media: result.media, pagination }));
  } catch (error) {
    logger.error('Get all media error:', error);
    res.status(500).json(errorResponse('Failed to fetch media'));
  }
};

const updateMedia = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media) {
      return res.status(404).json(errorResponse('Media not found'));
    }

    const { alt_text, caption } = req.body;
    const updates = {};
    if (alt_text !== undefined) updates.alt_text = alt_text;
    if (caption !== undefined) updates.caption = caption;

    const updatedMedia = await Media.update(req.params.id, updates);
    res.json(successResponse({ media: updatedMedia }, 'Media updated successfully'));
  } catch (error) {
    logger.error('Update media error:', error);
    res.status(500).json(errorResponse('Failed to update media'));
  }
};

const deleteMedia = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media) {
      return res.status(404).json(errorResponse('Media not found'));
    }

    // Delete file from disk
    const filePath = path.resolve(UPLOAD_DIR, media.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Media.delete(req.params.id);
    logger.info(`Media deleted: ${media.original_name}`);
    res.json(successResponse(null, 'Media deleted successfully'));
  } catch (error) {
    logger.error('Delete media error:', error);
    res.status(500).json(errorResponse('Failed to delete media'));
  }
};

const getMediaStatistics = async (req, res) => {
  try {
    const statistics = await Media.getStatistics();
    res.json(successResponse({ statistics }));
  } catch (error) {
    logger.error('Get media statistics error:', error);
    res.status(500).json(errorResponse('Failed to fetch media statistics'));
  }
};

module.exports = { uploadFile, getMedia, getAllMedia, updateMedia, deleteMedia, getMediaStatistics };
