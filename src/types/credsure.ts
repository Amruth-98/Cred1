export type UserRole = 'agency' | 'institution' | 'admin';

export type UserStatus = 'Active' | 'Suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  status: UserStatus;
  createdAt: string;
}

export interface Institution {
  id: string;
  name: string;
  code: string;
  location: string;
  accreditationStatus: 'Accredited' | 'Pending Review' | 'Inactive';
  contactEmail: string;
  createdAt: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  institution: string;
  status: 'Active' | 'Inactive';
  isDemoEntry: boolean;
}

export type AcademicRecordStatus = 'Graduated' | 'Pending' | 'Revoked';

export interface AcademicRecord {
  id: string;
  studentName: string;
  studentId: string;
  institutionName: string;
  course: string;
  graduationYear: string;
  awardYear: string;
  certificateNumber: string;
  ucid: string;
  facultyReference: string;
  recordStatus: AcademicRecordStatus;
  sourceType: 'manual' | 'uploaded';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type VerificationStatus =
  | 'VERIFIED'
  | 'NOT FOUND'
  | 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION';

export type InstitutionalDecisionStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'NOT_CONFIRMED';

export interface FieldComparison {
  field: 'Course' | 'Graduation Year' | 'Certificate Number';
  submittedValue: string;
  storedValue: string;
  matches: boolean;
}

export interface InstitutionalReview {
  decision: InstitutionalDecisionStatus;
  remarks: string;
  reviewedBy: string;
  reviewedAt: string;
  assignedFaculty?: string;
}

export interface VerificationRequest {
  id: string;
  requestId: string;
  submittedStudentName: string;
  submittedStudentId: string;
  submittedInstitutionName: string;
  submittedCourse: string;
  submittedGraduationYear: string;
  submittedCertificateNumber: string;
  uploadedFileName?: string;
  ocrUsed?: boolean;
  status: VerificationStatus;
  matchedRecordId?: string;
  matchedUcid?: string;
  matchedFacultyReference?: string;
  matchedRecordStatus?: AcademicRecordStatus;
  storedValues?: {
    studentName: string;
    studentId: string;
    institutionName: string;
    course: string;
    graduationYear: string;
    certificateNumber: string;
  };
  comparisons?: FieldComparison[];
  institutionalReview?: InstitutionalReview;
  submittedBy: string;
  submittedByName: string;
  createdAt: string;
}

export type AuditAction =
  | 'Login'
  | 'Logout'
  | 'Record Created'
  | 'Record Modified'
  | 'Verification Requested'
  | 'Result Generated'
  | 'Institutional Review'
  | 'Institutional Response'
  | 'User Management'
  | 'Institution Management';

export interface AuditLog {
  id: string;
  logId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: AuditAction;
  relatedId: string;
  timestamp: string;
  outcome: string;
  details?: string;
}

export interface VerificationInput {
  studentName: string;
  studentId: string;
  institutionName: string;
  course: string;
  graduationYear: string;
  certificateNumber: string;
}

export interface VerificationPrefill extends Partial<VerificationInput> {
  uploadedFileName?: string;
  ocrUsed?: boolean;
  rawExtractedText?: string;
}
