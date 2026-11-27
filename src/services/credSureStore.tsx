import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_ACADEMIC_RECORDS,
  SEED_AUDIT_LOGS,
  SEED_FACULTY,
  SEED_INSTITUTIONS,
  SEED_USERS,
  SEED_VERIFICATION_REQUESTS,
} from '../data/seedData';
import {
  generateUcid,
  runVerificationAlgorithm,
} from './verificationEngine';
import type {
  AcademicRecord,
  AcademicRecordStatus,
  AuditAction,
  AuditLog,
  FacultyMember,
  Institution,
  InstitutionalDecisionStatus,
  User,
  UserRole,
  UserStatus,
  VerificationInput,
  VerificationPrefill,
  VerificationRequest,
} from '../types/credsure';

const STORAGE_KEY = 'credsure_trust_vault_veltech_v2';
const LEGACY_STORAGE_KEY = 'credsure_trust_vault_state_v1';

interface PersistedState {
  currentUserId: string | null;
  users: User[];
  institutions: Institution[];
  faculty: FacultyMember[];
  records: AcademicRecord[];
  requests: VerificationRequest[];
  auditLogs: AuditLog[];
}

function getInitialState(): PersistedState {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.institutions) &&
        Array.isArray(parsed.faculty) &&
        Array.isArray(parsed.records) &&
        Array.isArray(parsed.requests) &&
        Array.isArray(parsed.auditLogs)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fall back cleanly to seed data if storage is corrupted
  }

  return {
    currentUserId: null,
    users: SEED_USERS,
    institutions: SEED_INSTITUTIONS,
    faculty: SEED_FACULTY,
    records: SEED_ACADEMIC_RECORDS,
    requests: SEED_VERIFICATION_REQUESTS,
    auditLogs: SEED_AUDIT_LOGS,
  };
}

function nextId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${Date.now().toString().slice(-4)}${rand}`;
}

function nextSequentialCode(prefix: string, count: number): string {
  return `${prefix}-${(1000 + count + 1).toString()}`;
}

interface CredSureContextValue {
  currentUser: User | null;
  users: User[];
  institutions: Institution[];
  faculty: FacultyMember[];
  records: AcademicRecord[];
  requests: VerificationRequest[];
  auditLogs: AuditLog[];
  verificationPrefill: VerificationPrefill | null;
  setVerificationPrefill: (prefill: VerificationPrefill | null) => void;
  loginWithEmail: (
    email: string,
    password: string
  ) => { ok: boolean; user?: User; error?: string };
  logout: () => void;
  addAcademicRecord: (
    input: VerificationInput & {
      facultyReference?: string;
      recordStatus?: AcademicRecordStatus;
      awardYear?: string;
      sourceType?: 'manual' | 'uploaded';
    }
  ) => AcademicRecord;
  updateAcademicRecord: (
    recordId: string,
    updates: VerificationInput & {
      facultyReference?: string;
      recordStatus?: AcademicRecordStatus;
    }
  ) => AcademicRecord | null;
  submitVerificationRequest: (
    input: VerificationInput,
    options?: { uploadedFileName?: string; ocrUsed?: boolean }
  ) => VerificationRequest;
  submitInstitutionalReview: (
    requestId: string,
    decision: Exclude<InstitutionalDecisionStatus, 'PENDING'>,
    remarks: string
  ) => VerificationRequest | null;
  addDemoUser: (data: {
    name: string;
    email: string;
    role: UserRole;
    organization: string;
  }) => { ok: boolean; user?: User; error?: string };
  updateUserRoleOrStatus: (
    userId: string,
    updates: { role?: UserRole; status?: UserStatus; organization?: string }
  ) => void;
  addInstitution: (data: {
    name: string;
    code: string;
    location: string;
    accreditationStatus: Institution['accreditationStatus'];
    contactEmail: string;
  }) => Institution;
  updateInstitution: (
    id: string,
    updates: Partial<Omit<Institution, 'id' | 'createdAt'>>
  ) => void;
  resetDemoEnvironment: () => void;
}

const CredSureContext = createContext<CredSureContextValue | null>(null);

export function CredSureProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => getInitialState());
  const [verificationPrefill, setVerificationPrefill] =
    useState<VerificationPrefill | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  const currentUser = state.currentUserId
    ? state.users.find((u) => u.id === state.currentUserId) ?? null
    : null;

  const createAuditEntry = (
    actor: User,
    action: AuditAction,
    relatedId: string,
    outcome: string,
    details?: string,
    existingCount = state.auditLogs.length
  ): AuditLog => ({
    id: nextId('aud'),
    logId: `LOG-${9041 + existingCount}`,
    userId: actor.id,
    userName: actor.name,
    userRole: actor.role,
    action,
    relatedId,
    timestamp: new Date().toISOString(),
    outcome,
    details,
  });

  const loginWithEmail = (
    email: string,
    password: string
  ): { ok: boolean; user?: User; error?: string } => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { ok: false, error: 'Please enter an email address.' };
    }
    if (!password.trim()) {
      return { ok: false, error: 'Please enter a password.' };
    }

    const foundUser = state.users.find(
      (u) => u.email.trim().toLowerCase() === cleanEmail
    );
    if (!foundUser) {
      return {
        ok: false,
        error:
          'Account not found. Select one of the demo roles or enter a registered demo email.',
      };
    }
    if (foundUser.status === 'Suspended') {
      return {
        ok: false,
        error: 'This user account is suspended. Contact an administrator.',
      };
    }

    const loginLog = createAuditEntry(
      foundUser,
      'Login',
      foundUser.id,
      `Authenticated as ${foundUser.role}`,
      undefined,
      state.auditLogs.length
    );

    setState((prev) => ({
      ...prev,
      currentUserId: foundUser.id,
      auditLogs: [loginLog, ...prev.auditLogs],
    }));

    return { ok: true, user: foundUser };
  };

  const logout = () => {
    if (!currentUser) return;
    const logoutLog = createAuditEntry(
      currentUser,
      'Logout',
      currentUser.id,
      'Signed out cleanly',
      undefined,
      state.auditLogs.length
    );
    setState((prev) => ({
      ...prev,
      currentUserId: null,
      auditLogs: [logoutLog, ...prev.auditLogs],
    }));
  };

  const addAcademicRecord = (
    input: VerificationInput & {
      facultyReference?: string;
      recordStatus?: AcademicRecordStatus;
      awardYear?: string;
      sourceType?: 'manual' | 'uploaded';
    }
  ): AcademicRecord => {
    const actor = currentUser ?? state.users[1];
    const now = new Date().toISOString();
    const ucid = generateUcid(state.records.map((r) => r.ucid));

    const newRecord: AcademicRecord = {
      id: nextId('rec-vtu'),
      studentName: input.studentName.trim(),
      studentId: input.studentId.trim(),
      institutionName: input.institutionName.trim(),
      course: input.course.trim(),
      graduationYear: input.graduationYear.trim(),
      awardYear: (input.awardYear || input.graduationYear).trim(),
      certificateNumber: input.certificateNumber.trim(),
      ucid,
      facultyReference:
        input.facultyReference?.trim() || 'Dr. Rajashekaran (Demo Assignment)',
      recordStatus: input.recordStatus || 'Graduated',
      sourceType: input.sourceType ?? 'manual',
      createdBy: actor.email,
      createdAt: now,
      updatedAt: now,
    };

    const auditEntry = createAuditEntry(
      actor,
      'Record Created',
      ucid,
      `${newRecord.institutionName} record stored (${newRecord.studentName} · ${newRecord.certificateNumber})`,
      `${newRecord.studentId} · ${newRecord.course}`,
      state.auditLogs.length
    );

    setState((prev) => ({
      ...prev,
      records: [newRecord, ...prev.records],
      auditLogs: [auditEntry, ...prev.auditLogs],
    }));

    return newRecord;
  };

  const updateAcademicRecord = (
    recordId: string,
    updates: VerificationInput & {
      facultyReference?: string;
      recordStatus?: AcademicRecordStatus;
    }
  ): AcademicRecord | null => {
    const existing = state.records.find((r) => r.id === recordId);
    if (!existing) return null;

    const actor = currentUser ?? state.users[1];
    const updated: AcademicRecord = {
      ...existing,
      studentName: updates.studentName.trim(),
      studentId: updates.studentId.trim(),
      institutionName: updates.institutionName.trim(),
      course: updates.course.trim(),
      graduationYear: updates.graduationYear.trim(),
      awardYear: updates.graduationYear.trim(),
      certificateNumber: updates.certificateNumber.trim(),
      facultyReference:
        updates.facultyReference?.trim() || existing.facultyReference,
      recordStatus: updates.recordStatus || existing.recordStatus,
      updatedAt: new Date().toISOString(),
    };

    const auditEntry = createAuditEntry(
      actor,
      'Record Modified',
      updated.ucid,
      `Updated record (${updated.studentName} · ${updated.certificateNumber})`,
      `${updated.institutionName} · ${updated.course}`,
      state.auditLogs.length
    );

    setState((prev) => ({
      ...prev,
      records: prev.records.map((r) => (r.id === recordId ? updated : r)),
      auditLogs: [auditEntry, ...prev.auditLogs],
    }));

    return updated;
  };

  const submitVerificationRequest = (
    input: VerificationInput,
    options?: { uploadedFileName?: string; ocrUsed?: boolean }
  ): VerificationRequest => {
    const actor = currentUser ?? state.users[0];
    const engineResult = runVerificationAlgorithm(input, state.records);
    const reqCode = nextSequentialCode('REQ-2026', 8414 + state.requests.length);
    const now = new Date().toISOString();

    const matchedFacultyName = engineResult.matchedRecord?.facultyReference
      ? engineResult.matchedRecord.facultyReference.replace(
          /\s*\(Demo Assignment\)\s*/i,
          ''
        )
      : undefined;

    const newRequest: VerificationRequest = {
      id: nextId('req-vtu'),
      requestId: reqCode,
      submittedStudentName: input.studentName.trim(),
      submittedStudentId: input.studentId.trim(),
      submittedInstitutionName: input.institutionName.trim(),
      submittedCourse: input.course.trim(),
      submittedGraduationYear: input.graduationYear.trim(),
      submittedCertificateNumber: input.certificateNumber.trim(),
      uploadedFileName: options?.uploadedFileName,
      ocrUsed: options?.ocrUsed,
      status: engineResult.status,
      matchedRecordId: engineResult.matchedRecord?.id,
      matchedUcid: engineResult.matchedRecord?.ucid,
      matchedFacultyReference: engineResult.matchedRecord?.facultyReference,
      matchedRecordStatus: engineResult.matchedRecord?.recordStatus,
      storedValues: engineResult.matchedRecord
        ? {
            studentName: engineResult.matchedRecord.studentName,
            studentId: engineResult.matchedRecord.studentId,
            institutionName: engineResult.matchedRecord.institutionName,
            course: engineResult.matchedRecord.course,
            graduationYear: engineResult.matchedRecord.graduationYear,
            certificateNumber: engineResult.matchedRecord.certificateNumber,
          }
        : undefined,
      comparisons: engineResult.comparisons,
      institutionalReview:
        engineResult.status === 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION'
          ? {
              decision: 'PENDING',
              remarks: '',
              reviewedBy: '',
              reviewedAt: '',
              assignedFaculty: matchedFacultyName || 'Dr. Rajashekaran',
            }
          : undefined,
      submittedBy: actor.email,
      submittedByName: actor.name,
      createdAt: now,
    };

    const reqAudit = createAuditEntry(
      actor,
      'Verification Requested',
      reqCode,
      `Submitted for ${newRequest.submittedStudentName} (${newRequest.submittedInstitutionName})`,
      `Student ID: ${newRequest.submittedStudentId}`,
      state.auditLogs.length
    );

    const resAudit = createAuditEntry(
      actor,
      'Result Generated',
      reqCode,
      `${newRequest.status} (${newRequest.submittedStudentName})`,
      newRequest.matchedUcid
        ? `Matched ${newRequest.matchedUcid} · ${newRequest.submittedCertificateNumber}`
        : `No matching record for ${newRequest.submittedStudentId}`,
      state.auditLogs.length + 1
    );

    setState((prev) => ({
      ...prev,
      requests: [newRequest, ...prev.requests],
      auditLogs: [resAudit, reqAudit, ...prev.auditLogs],
    }));

    return newRequest;
  };

  const submitInstitutionalReview = (
    requestId: string,
    decision: Exclude<InstitutionalDecisionStatus, 'PENDING'>,
    remarks: string
  ): VerificationRequest | null => {
    const existing = state.requests.find((r) => r.id === requestId);
    if (!existing) return null;

    const actor = currentUser ?? state.users[1];
    const now = new Date().toISOString();

    const updated: VerificationRequest = {
      ...existing,
      institutionalReview: {
        decision,
        remarks: remarks.trim(),
        reviewedBy: `${actor.name} (${actor.organization})`,
        reviewedAt: now,
        assignedFaculty: existing.institutionalReview?.assignedFaculty,
      },
    };

    const reviewLog = createAuditEntry(
      actor,
      'Institutional Review',
      existing.requestId,
      `Manual inspection for ${existing.submittedStudentName}`,
      `Automated status preserved: ${existing.status}`,
      state.auditLogs.length
    );

    const responseLog = createAuditEntry(
      actor,
      'Institutional Response',
      existing.requestId,
      decision === 'CONFIRMED'
        ? `Institutionally Confirmed (${existing.submittedStudentName})`
        : `Not Confirmed by Institution (${existing.submittedStudentName})`,
      remarks.trim() || undefined,
      state.auditLogs.length + 1
    );

    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => (r.id === requestId ? updated : r)),
      auditLogs: [responseLog, reviewLog, ...prev.auditLogs],
    }));

    return updated;
  };

  const addDemoUser = (data: {
    name: string;
    email: string;
    role: UserRole;
    organization: string;
  }): { ok: boolean; user?: User; error?: string } => {
    const cleanEmail = data.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'A user with this email already exists.' };
    }

    const actor = currentUser ?? state.users[2];
    const newUser: User = {
      id: nextId('usr'),
      name: data.name.trim(),
      email: cleanEmail,
      role: data.role,
      organization: data.organization.trim(),
      status: 'Active',
      createdAt: new Date().toISOString(),
    };

    const auditEntry = createAuditEntry(
      actor,
      'User Management',
      newUser.id,
      `Created user (${newUser.role})`,
      newUser.email,
      state.auditLogs.length
    );

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      auditLogs: [auditEntry, ...prev.auditLogs],
    }));

    return { ok: true, user: newUser };
  };

  const updateUserRoleOrStatus = (
    userId: string,
    updates: { role?: UserRole; status?: UserStatus; organization?: string }
  ) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;

    const actor = currentUser ?? state.users[2];
    const updatedUser: User = {
      ...target,
      ...(updates.role ? { role: updates.role } : {}),
      ...(updates.status ? { status: updates.status } : {}),
      ...(updates.organization !== undefined
        ? { organization: updates.organization.trim() }
        : {}),
    };

    const summaryParts: string[] = [];
    if (updates.role && updates.role !== target.role) {
      summaryParts.push(`Role assigned: ${updates.role}`);
    }
    if (updates.status && updates.status !== target.status) {
      summaryParts.push(`Status: ${updates.status}`);
    }

    const auditEntry = createAuditEntry(
      actor,
      'User Management',
      target.id,
      summaryParts.join(' · ') || 'Updated user profile',
      target.email,
      state.auditLogs.length
    );

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? updatedUser : u)),
      auditLogs: [auditEntry, ...prev.auditLogs],
    }));
  };

  const addInstitution = (data: {
    name: string;
    code: string;
    location: string;
    accreditationStatus: Institution['accreditationStatus'];
    contactEmail: string;
  }): Institution => {
    const actor = currentUser ?? state.users[2];
    const newInst: Institution = {
      id: nextId('inst'),
      name: data.name.trim(),
      code: data.code.trim().toUpperCase(),
      location: data.location.trim(),
      accreditationStatus: data.accreditationStatus,
      contactEmail: data.contactEmail.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    };

    const auditEntry = createAuditEntry(
      actor,
      'Institution Management',
      newInst.code,
      `Registered institution: ${newInst.name}`,
      newInst.location,
      state.auditLogs.length
    );

    setState((prev) => ({
      ...prev,
      institutions: [newInst, ...prev.institutions],
      auditLogs: [auditEntry, ...prev.auditLogs],
    }));

    return newInst;
  };

  const updateInstitution = (
    id: string,
    updates: Partial<Omit<Institution, 'id' | 'createdAt'>>
  ) => {
    const existing = state.institutions.find((i) => i.id === id);
    if (!existing) return;

    const actor = currentUser ?? state.users[2];
    const updated: Institution = {
      ...existing,
      ...updates,
    };

    const auditEntry = createAuditEntry(
      actor,
      'Institution Management',
      updated.code,
      `Updated institution: ${updated.name}`,
      `Status: ${updated.accreditationStatus}`,
      state.auditLogs.length
    );

    setState((prev) => ({
      ...prev,
      institutions: prev.institutions.map((i) => (i.id === id ? updated : i)),
      auditLogs: [auditEntry, ...prev.auditLogs],
    }));
  };

  const resetDemoEnvironment = () => {
    const fresh: PersistedState = {
      currentUserId: state.currentUserId,
      users: SEED_USERS,
      institutions: SEED_INSTITUTIONS,
      faculty: SEED_FACULTY,
      records: SEED_ACADEMIC_RECORDS,
      requests: SEED_VERIFICATION_REQUESTS,
      auditLogs: SEED_AUDIT_LOGS,
    };
    setState(fresh);
  };

  return (
    <CredSureContext.Provider
      value={{
        currentUser,
        users: state.users,
        institutions: state.institutions,
        faculty: state.faculty,
        records: state.records,
        requests: state.requests,
        auditLogs: state.auditLogs,
        verificationPrefill,
        setVerificationPrefill,
        loginWithEmail,
        logout,
        addAcademicRecord,
        updateAcademicRecord,
        submitVerificationRequest,
        submitInstitutionalReview,
        addDemoUser,
        updateUserRoleOrStatus,
        addInstitution,
        updateInstitution,
        resetDemoEnvironment,
      }}
    >
      {children}
    </CredSureContext.Provider>
  );
}

export function useCredSure() {
  const ctx = useContext(CredSureContext);
  if (!ctx) {
    throw new Error('useCredSure must be used inside CredSureProvider');
  }
  return ctx;
}
