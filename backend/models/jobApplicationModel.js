import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema({
    stage: { type: String, enum: ['secondary', 'higher_secondary'], required: true },
    levelOfEducation: String,
    institutionName: String,
    programmeName: String,
    awardedQualification: String,
    diplomaName: String,
    diplomaIssueDate: Date,
    diplomaIssuedBy: String,
    diplomaIssueLocation: String,
    statusOfStudies: String,
    startOfStudies: Date,
    expectedGraduation: Date,
    country: String,
    city: String,
    studyLocation: String,
    studyLanguage: String,
}, { _id: false });

const jobApplicationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    email: { type: String, required: true },
    positionId: { type: String, required: true },
    positionTitle: { type: String, required: true },
    personalInfo: {
        givenName: String, middleName: String, familyName: String,
        gender: String, citizenship: String, doubleCitizenship: String,
        countryOfResidence: String, govtIdType: String, govtIdNumber: String,
        govtIdIssueDate: Date, govtIdExpiryDate: Date, govtIdCountryOfIssue: String,
        dateOfBirth: Date, maritalStatus: String, countryOfBirth: String, placeOfBirth: String,
        formalPhoto: String,
    },
    contacts: {
        streetAddress: String, houseNumber: String, city: String, village: String,
        postalCode: String, country: String, telephone: String, mobile: String,
    },
    emergencyContact: { name: String, email: String, phone: String, relation: String },
    education: [educationSchema],
    motivation: String,
    documents: {
        certificate: String,
        idDocument: String,
        cv: String,
    },
    status: { type: String, enum: ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'], default: 'pending' },
    notes: { type: String, default: '' },
    reviewedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
}, { timestamps: true });

export default mongoose.models.jobApplication || mongoose.model('jobApplication', jobApplicationSchema);
