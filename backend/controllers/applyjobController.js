import mongoose from 'mongoose';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import JobApplication from '../models/jobApplicationModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const positions = [
    { id: 'sales-associate', title: 'Sales Associate' },
    { id: 'operations-executive', title: 'Operations Executive' },
    { id: 'marketing-officer', title: 'Marketing Officer' },
];

const storage = multer.diskStorage({
    destination: (_, __, cb) => {
        const uploadDir = path.join(__dirname, '..', 'uploads', 'applyjob');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (_, file, cb) => cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`),
});

export const uploadJobDocuments = multer({ storage }).fields([
    { name: 'formalPhoto', maxCount: 1 },
    { name: 'certificate', maxCount: 1 },
    { name: 'idDocument', maxCount: 1 },
    { name: 'cv', maxCount: 1 },
]);

const toPublicUploadPath = (file) => {
    if (!file?.filename) return undefined;
    return `/uploads/applyjob/${file.filename}`;
};

// Get available positions
export const getPositions = (_, res) => res.json({ success: true, positions });

// Submit job application
export const submitApplication = async (req, res) => {
    try {
        const parseJSON = (v, fallback = {}) => {
            try {
                return JSON.parse(v);
            } catch {
                return fallback;
            }
        };

        const personalInfo = parseJSON(req.body.personalInfo);
        const contacts = parseJSON(req.body.contacts);
        const emergencyContact = parseJSON(req.body.emergencyContact);
        const education = parseJSON(req.body.education, []);

        const chosen = positions.find((p) => p.id === req.body.positionId);
        if (!chosen) {
            return res.status(400).json({
                success: false,
                message: 'Invalid position'
            });
        }

        const doc = await JobApplication.create({
            userId: req.userId,
            email: req.user?.email || req.body.email,
            positionId: chosen.id,
            positionTitle: chosen.title,
            personalInfo: {
                ...personalInfo,
                formalPhoto: toPublicUploadPath(req.files?.formalPhoto?.[0])
            },
            contacts,
            emergencyContact,
            education,
            motivation: req.body.motivation,
            documents: {
                certificate: toPublicUploadPath(req.files?.certificate?.[0]),
                idDocument: toPublicUploadPath(req.files?.idDocument?.[0]),
                cv: toPublicUploadPath(req.files?.cv?.[0]),
            }
        });

        res.status(201).json({
            success: true,
            application: doc
        });
    } catch (e) {
        console.error('Error submitting application:', e);
        res.status(500).json({
            success: false,
            message: e.message
        });
    }
};

// Get user's applications
export const getMyApplications = async (req, res) => {
    try {
        const apps = await JobApplication.find({ userId: req.userId }).sort({ createdAt: -1 });
        res.json({ success: true, applications: apps });
    } catch (e) {
        console.error('Error fetching applications:', e);
        res.status(500).json({
            success: false,
            message: e.message
        });
    }
};

// Get all applications for admin
export const getAdminApplications = async (req, res) => {
    try {
        // Verify admin authorization
        if (!req.isAdmin && req.user?.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }

        // Get all applications with optional filters
        const { status, positionId, startDate, endDate } = req.query;
        let filter = {};

        if (status) filter.status = status;
        if (positionId) filter.positionId = positionId;
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }

        const applications = await JobApplication.find(filter)
            .sort({ createdAt: -1 })
            .populate('userId', 'name email');

        const totalCount = await JobApplication.countDocuments(filter);
        const pendingCount = await JobApplication.countDocuments({ status: 'pending' });
        const reviewedCount = await JobApplication.countDocuments({ status: 'reviewed' });
        const shortlistedCount = await JobApplication.countDocuments({ status: 'shortlisted' });
        const rejectedCount = await JobApplication.countDocuments({ status: 'rejected' });
        const acceptedCount = await JobApplication.countDocuments({ status: 'accepted' });

        res.json({
            success: true,
            applications,
            stats: {
                total: totalCount,
                pending: pendingCount,
                reviewed: reviewedCount,
                shortlisted: shortlistedCount,
                rejected: rejectedCount,
                accepted: acceptedCount
            }
        });
    } catch (e) {
        console.error('Error fetching admin applications:', e);
        res.status(500).json({
            success: false,
            message: e.message
        });
    }
};

// Get single application details for admin
export const getApplicationById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid application ID'
            });
        }

        const application = await JobApplication.findById(id)
            .populate('userId', 'name email phone');

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        res.json({
            success: true,
            application
        });
    } catch (e) {
        console.error('Error fetching application details:', e);
        res.status(500).json({
            success: false,
            message: e.message
        });
    }
};

// Update application status
export const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes } = req.body;

        const validStatuses = ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status value'
            });
        }

        const application = await JobApplication.findByIdAndUpdate(
            id,
            {
                status,
                notes,
                reviewedAt: Date.now(),
                reviewedBy: req.userId
            },
            { new: true }
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        res.json({
            success: true,
            application,
            message: `Application status updated to ${status}`
        });
    } catch (e) {
        console.error('Error updating application status:', e);
        res.status(500).json({
            success: false,
            message: e.message
        });
    }
};

// Delete application (admin only)
export const deleteApplication = async (req, res) => {
    try {
        const { id } = req.params;

        const application = await JobApplication.findByIdAndDelete(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        // Optional: Delete associated files from storage
        if (application.documents) {
            const filesToDelete = [
                application.documents.certificate,
                application.documents.idDocument,
                application.documents.cv,
                application.personalInfo?.formalPhoto
            ].filter(Boolean);

            for (const filePath of filesToDelete) {
                const absolutePath = path.join(__dirname, '..', filePath.replace(/^\//, ''));
                if (fs.existsSync(absolutePath)) {
                    fs.unlinkSync(absolutePath);
                }
            }
        }

        res.json({
            success: true,
            message: 'Application deleted successfully'
        });
    } catch (e) {
        console.error('Error deleting application:', e);
        res.status(500).json({
            success: false,
            message: e.message
        });
    }
};

// Get application statistics
export const getApplicationStats = async (req, res) => {
    try {
        const stats = await JobApplication.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            },
            {
                $group: {
                    _id: null,
                    byStatus: {
                        $push: { k: '$_id', v: '$count' }
                    },
                    total: { $sum: '$count' }
                }
            },
            {
                $project: {
                    _id: 0,
                    total: 1,
                    byStatus: {
                        $arrayToObject: '$byStatus'
                    }
                }
            }
        ]);

        const positionStats = await JobApplication.aggregate([
            {
                $group: {
                    _id: '$positionTitle',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        res.json({
            success: true,
            stats: stats[0] || { total: 0, byStatus: {} },
            positionStats
        });
    } catch (e) {
        console.error('Error fetching stats:', e);
        res.status(500).json({
            success: false,
            message: e.message
        });
    }
};