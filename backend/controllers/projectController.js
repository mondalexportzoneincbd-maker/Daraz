import dotenv from 'dotenv';
import transporter from '../config/nodemailer.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

dotenv.config();

// Enhanced multer configuration for multiple file types
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/projects/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024,
        files: 5
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = {
            'attachments': /jpeg|jpg|png|pdf|doc|docx|ppt|pptx|xls|xlsx|zip|rar|mp4|mov|avi|webm|mkv/,
            'videoOverview': /mp4|mov|avi|webm|mkv/
        };

        const fieldname = file.fieldname;
        const extname = path.extname(file.originalname).toLowerCase();
        const mimetype = file.mimetype;

        if (allowedTypes[fieldname]) {
            const isExtValid = allowedTypes[fieldname].test(extname);
            const isMimeValid = allowedTypes[fieldname].test(mimetype);

            if (isExtValid && isMimeValid) {
                cb(null, true);
            } else {
                cb(new Error(`Invalid file type for ${fieldname}`));
            }
        } else {
            cb(new Error('Invalid field name'));
        }
    },
});

// Rate limiting
let submissionCooldown = new Map();
const COOLDOWN_TIME = 60000;
const MAX_SUBMISSIONS_PER_HOUR = 5;

// Validation functions
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidPhone = (phone) => /^(\+8801\d{9}|01\d{9})$/.test(phone);
const isValidURL = (url) => {
    if (!url) return true;
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
};

// File upload middleware
export const uploadFiles = upload.fields([
    { name: 'attachments', maxCount: 5 },
    { name: 'videoOverview', maxCount: 1 }
]);

// Rate limiting middleware
const checkRateLimit = (email) => {
    const currentTimestamp = Date.now();
    const userSubmissions = submissionCooldown.get(email) || [];
    const recentSubmissions = userSubmissions.filter(
        timestamp => currentTimestamp - timestamp < 3600000
    );

    if (recentSubmissions.length >= MAX_SUBMISSIONS_PER_HOUR) {
        const oldestSubmission = Math.min(...recentSubmissions);
        const timeLeft = 3600000 - (currentTimestamp - oldestSubmission);
        return {
            allowed: false,
            message: `Too many project submissions. Please wait ${Math.ceil(timeLeft / 60000)} minutes.`
        };
    }

    const lastSubmission = recentSubmissions[recentSubmissions.length - 1];
    if (lastSubmission && currentTimestamp - lastSubmission < COOLDOWN_TIME) {
        const timeLeft = COOLDOWN_TIME - (currentTimestamp - lastSubmission);
        return {
            allowed: false,
            message: `Please wait ${Math.ceil(timeLeft / 1000)} seconds before submitting another project.`
        };
    }

    recentSubmissions.push(currentTimestamp);
    submissionCooldown.set(email, recentSubmissions);
    return { allowed: true };
};

// Enhanced validation middleware for Project Initiation - DEBUG VERSION
export const validateProject = (req, res, next) => {
    const {
        projectTitle,
        projectType,
        budgetRange,
        timeline,
        description,
        companyName,
        contactPerson,
        email,
        phone,
        website,
        priority,
        contactPreference,
        agreeToTerms
    } = req.body;

    console.log("🔍 VALIDATING PROJECT DATA:", {
        projectTitle, projectType, budgetRange,
        timeline, descriptionLength: description?.length,
        companyName, contactPerson, email, phone,
        priority, contactPreference, agreeToTerms
    });

    console.log("📎 FILES RECEIVED:", req.files);
    console.log("📎 ATTACHMENTS:", req.files?.attachments);
    console.log("📎 VIDEO OVERVIEW:", req.files?.videoOverview);

    const errors = [];

    // Required fields validation
    if (!projectTitle?.trim()) errors.push('Project title is required');
    if (!projectType?.trim()) errors.push('Project type is required');
    if (!budgetRange?.trim()) errors.push('Budget range is required');
    if (!timeline?.trim()) errors.push('Timeline is required');
    if (!description?.trim()) errors.push('Project description is required');
    else if (description.length < 50) errors.push('Project description must be at least 50 characters');

    if (!companyName?.trim()) errors.push('Company name is required');
    if (!contactPerson?.trim()) errors.push('Contact person is required');
    
    if (!email) errors.push('Email is required');
    else if (!isValidEmail(email)) errors.push('Valid email is required');

    if (phone && !isValidPhone(phone)) errors.push('Phone must be +8801XXXXXXXXX or 01XXXXXXXXX');
    if (website && !isValidURL(website)) errors.push('Valid website URL required');

    if (!priority) errors.push('Project priority is required');
    if (!contactPreference) errors.push('Contact preference is required');

    if (!agreeToTerms || agreeToTerms === 'false') errors.push('You must agree to terms and conditions');

    // TEMPORARILY DISABLE FILE VALIDATION FOR TESTING
    // if (!req.files?.attachments || req.files.attachments.length === 0) {
    //     errors.push('At least one project attachment is required');
    // }

    console.log("❌ PROJECT VALIDATION ERRORS:", errors);

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Project validation failed',
            errors: errors,
            receivedData: {
                projectTitle,
                projectType,
                budgetRange,
                timeline,
                descriptionLength: description?.length,
                companyName,
                contactPerson,
                email,
                phone,
                priority,
                contactPreference,
                agreeToTerms,
                filesCount: req.files ? Object.keys(req.files).length : 0
            }
        });
    }

    next();
};

// Main project initiation handler
export const createProject = async (req, res) => {
    try {
        const {
            projectTitle,
            projectType,
            budgetRange,
            timeline,
            description,
            requirements,
            companyName,
            contactPerson,
            email,
            phone,
            website,
            priority,
            contactPreference,
            subscribeUpdates
        } = req.body;

        // Check rate limiting
        const rateLimit = checkRateLimit(email);
        if (!rateLimit.allowed) {
            return res.status(429).json({
                success: false,
                message: rateLimit.message
            });
        }

        console.log("📧 SENDING PROJECT INITIATION EMAILS FOR:", projectTitle, companyName);

        // Priority styling
        const priorityStyles = {
            'low': { color: '#10B981', label: 'Low Priority' },
            'medium': { color: '#3B82F6', label: 'Medium Priority' },
            'high': { color: '#F59E0B', label: 'High Priority' },
            'urgent': { color: '#EF4444', label: 'Urgent' }
        };

        const priorityInfo = priorityStyles[priority] || { color: '#6B7280', label: priority };

        // Email to company
        const mailOptions = {
            from: `"Project Portal" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_RECEIVER,
            subject: `🚀 New Project Request: ${projectTitle} - ${companyName}`,
            html: `
<div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">🎯 New Project Request</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px;"><strong>Project:</strong> ${projectTitle}</p>
        <p style="margin: 5px 0 0 0; font-size: 14px;"><strong>Company:</strong> ${companyName}</p>
    </div>
    
    <div style="background: #f8fafc; padding: 25px; border-radius: 0 0 10px 10px;">
        <!-- Project Overview -->
        <div style="background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #667eea; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h3 style="color: #667eea; margin: 0 0 15px 0;">📋 Project Overview</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <p style="margin: 8px 0;"><strong>Project Title:</strong><br>${projectTitle}</p>
                    <p style="margin: 8px 0;"><strong>Project Type:</strong><br>${projectType}</p>
                    <p style="margin: 8px 0;"><strong>Budget Range:</strong><br>${budgetRange}</p>
                </div>
                <div>
                    <p style="margin: 8px 0;"><strong>Timeline:</strong><br>${timeline}</p>
                    <p style="margin: 8px 0;"><strong>Priority:</strong><br><span style="color: ${priorityInfo.color}; font-weight: bold;">${priorityInfo.label}</span></p>
                    <p style="margin: 8px 0;"><strong>Reference ID:</strong><br>TS-${Date.now().toString().slice(-8)}</p>
                </div>
            </div>
        </div>

        <!-- Company Information -->
        <div style="background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #10B981; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h3 style="color: #10B981; margin: 0 0 15px 0;">🏢 Company Information</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <p style="margin: 8px 0;"><strong>Company Name:</strong><br>${companyName}</p>
                    <p style="margin: 8px 0;"><strong>Contact Person:</strong><br>${contactPerson}</p>
                    <p style="margin: 8px 0;"><strong>Email:</strong><br>${email}</p>
                </div>
                <div>
                    <p style="margin: 8px 0;"><strong>Phone:</strong><br>${phone || 'Not provided'}</p>
                    <p style="margin: 8px 0;"><strong>Website:</strong><br>${website || 'Not provided'}</p>
                    <p style="margin: 8px 0;"><strong>Contact Preference:</strong><br>${contactPreference}</p>
                </div>
            </div>
        </div>

        <!-- Project Details -->
        <div style="background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #F59E0B; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h3 style="color: #F59E0B; margin: 0 0 15px 0;">📝 Project Description</h3>
            <p style="margin: 0; line-height: 1.6;">${description.replace(/\n/g, '<br>')}</p>
        </div>

        ${requirements ? `
        <div style="background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #8B5CF6; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h3 style="color: #8B5CF6; margin: 0 0 15px 0;">🎯 Specific Requirements</h3>
            <p style="margin: 0; line-height: 1.6;">${requirements.replace(/\n/g, '<br>')}</p>
        </div>
        ` : ''}

        <!-- Attachments Info -->
        <div style="background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #EF4444; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h3 style="color: #EF4444; margin: 0 0 15px 0;">📎 Attachments</h3>
            <p style="margin: 8px 0;"><strong>Total Files:</strong> ${req.files ? Object.values(req.files).flat().length : 0}</p>
            <p style="margin: 8px 0;"><strong>Includes:</strong> ${req.files?.videoOverview ? 'Video Overview + ' : ''}Project Documents</p>
        </div>
    </div>
</div>
            `,
        };

        // Add attachments
        if (req.files) {
            mailOptions.attachments = [];
            
            // Add all attachments
            if (req.files.attachments) {
                req.files.attachments.forEach((file, index) => {
                    mailOptions.attachments.push({
                        filename: `Project_Attachment_${index + 1}_${companyName}${path.extname(file.originalname)}`,
                        path: file.path,
                    });
                });
            }
            
            // Add video overview if exists
            if (req.files.videoOverview) {
                mailOptions.attachments.push({
                    filename: `Video_Overview_${companyName}${path.extname(req.files.videoOverview[0].originalname)}`,
                    path: req.files.videoOverview[0].path,
                });
            }
        }

        // Send email to company
        await transporter.sendMail(mailOptions);

        // Send confirmation to client
        await transporter.sendMail({
            from: `"TechSphere Solutions" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `✅ Project Request Received – ${projectTitle}`,
            html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">🚀 Project Request Received!</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px;">Thank you for choosing TechSphere Solutions</p>
    </div>
    
    <div style="padding: 30px; background: #f8fafc; border-radius: 0 0 10px 10px;">
        <h2 style="color: #374151;">Hi ${contactPerson},</h2>
        <p style="color: #6B7280; line-height: 1.6;">
            We've received your project request for <strong style="color: #374151;">${projectTitle}</strong> 
            and our team is excited to review your requirements.
        </p>
        
        <div style="background: white; padding: 25px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #10B981;">
            <h3 style="color: #374151; margin: 0 0 15px 0;">📋 Project Summary</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <p style="margin: 8px 0;"><strong>Project:</strong> ${projectTitle}</p>
                    <p style="margin: 8px 0;"><strong>Type:</strong> ${projectType}</p>
                    <p style="margin: 8px 0;"><strong>Budget:</strong> ${budgetRange}</p>
                </div>
                <div>
                    <p style="margin: 8px 0;"><strong>Timeline:</strong> ${timeline}</p>
                    <p style="margin: 8px 0;"><strong>Priority:</strong> ${priorityInfo.label}</p>
                    <p style="margin: 8px 0;"><strong>Reference ID:</strong> TS-${Date.now().toString().slice(-8)}</p>
                </div>
            </div>
        </div>
        
        <div style="background: #EFF6FF; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h4 style="color: #374151; margin: 0 0 10px 0;">📞 What's Next?</h4>
            <ul style="color: #6B7280; margin: 0; padding-left: 20px;">
                <li>Our project manager will review your requirements within <strong>24 hours</strong></li>
                <li>We'll contact you via your preferred method: <strong>${contactPreference}</strong></li>
                <li>You'll receive a detailed proposal with timeline and cost breakdown</li>
                <li>We'll schedule a kickoff meeting to discuss project details</li>
            </ul>
        </div>
        
        <p style="color: #6B7280; line-height: 1.6;">
            If you have any immediate questions, feel free to reply to this email or call us at 
            <strong>${process.env.COMPANY_PHONE || '+1 (555) 123-4567'}</strong>.
        </p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB;">
            <p style="color: #9CA3AF; font-size: 14px; margin: 0;">
                Best regards,<br>
                <strong>The TechSphere Solutions Team</strong>
            </p>
        </div>
    </div>
</div>
            `,
        });

        // Cleanup files
        if (req.files) {
            Object.values(req.files).forEach(fileArray => {
                fileArray.forEach(file => {
                    fs.unlink(file.path, (err) => {
                        if (err) console.error('Error deleting file:', err);
                    });
                });
            });
        }

        console.log("✅ PROJECT INITIATED SUCCESSFULLY");

        return res.status(200).json({
            success: true,
            message: 'Project request submitted successfully',
            referenceId: `TS-${Date.now().toString().slice(-8)}`,
            nextSteps: [
                'Project review within 24 hours',
                'Detailed proposal delivery',
                'Kickoff meeting scheduling'
            ]
        });

    } catch (error) {
        console.error('❌ PROJECT INITIATION ERROR:', error);

        // Cleanup files on error
        if (req.files) {
            Object.values(req.files).forEach(fileArray => {
                fileArray.forEach(file => {
                    fs.unlink(file.path, () => { });
                });
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Server error. Please try again.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Utility endpoints for projects
export const getProjectStatus = async (req, res) => {
    res.json({
        success: true,
        status: 'under_review',
        projectType: 'new_request',
        estimatedReviewTime: '24 hours',
        timestamp: new Date().toISOString()
    });
};

export const healthCheck = (req, res) => {
    res.json({
        success: true,
        message: 'Project initiation service is running',
        service: 'Project Initiation API',
        timestamp: new Date().toISOString()
    });
};