import type {
  AcademicRecord,
  FieldComparison,
  VerificationInput,
  VerificationStatus,
} from '../types/credsure';

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof VerificationInput, string>>;
}

export interface VerificationEngineOutput {
  status: VerificationStatus;
  matchedRecord?: AcademicRecord;
  comparisons: FieldComparison[];
}

/**
 * Normalize text by trimming leading/trailing spaces and converting to lowercase.
 */
export function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Validate all required fields for verification or academic record entry.
 */
export function validateVerificationInput(
  input: VerificationInput
): ValidationResult {
  const errors: Partial<Record<keyof VerificationInput, string>> = {};

  if (!input.studentName || !input.studentName.trim()) {
    errors.studentName = 'Student Name is required.';
  }
  if (!input.studentId || !input.studentId.trim()) {
    errors.studentId = 'Student ID is required.';
  }
  if (!input.institutionName || !input.institutionName.trim()) {
    errors.institutionName = 'Institution Name is required.';
  }
  if (!input.course || !input.course.trim()) {
    errors.course = 'Course is required.';
  }
  if (!input.graduationYear || !input.graduationYear.trim()) {
    errors.graduationYear = 'Graduation Year is required.';
  } else if (!/^\d{4}$/.test(input.graduationYear.trim())) {
    errors.graduationYear = 'Enter a valid 4-digit graduation year (e.g. 2025).';
  }
  if (!input.certificateNumber || !input.certificateNumber.trim()) {
    errors.certificateNumber = 'Certificate Number is required.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Deterministic rule-based credential verification engine.
 *
 * Exact Algorithm:
 * STEP 1: Search the institutional database using ONLY Institution Name and Student ID.
 * STEP 2: If no matching record exists, return NOT FOUND.
 * STEP 3: If a record exists, compare Course, Graduation Year, and Certificate Number.
 * STEP 4: If all three fields match, return VERIFIED.
 * STEP 5: If any field differs, return REQUIRES FURTHER INSTITUTIONAL VERIFICATION.
 *
 * Note: Student Name is captured and displayed as an additional confirmation field
 * without altering the institution-name + student-ID lookup or 3-field comparison.
 */
export function runVerificationAlgorithm(
  input: VerificationInput,
  records: AcademicRecord[]
): VerificationEngineOutput {
  const validation = validateVerificationInput(input);
  if (!validation.valid) {
    throw new Error('All required fields must be valid before running verification.');
  }

  const targetInstitution = normalizeText(input.institutionName);
  const targetStudentId = normalizeText(input.studentId);

  // STEP 1: Lookup ONLY by Institution Name + Student ID
  const matchedRecord = records.find(
    (record) =>
      normalizeText(record.institutionName) === targetInstitution &&
      normalizeText(record.studentId) === targetStudentId
  );

  // STEP 2: No matching record -> NOT FOUND
  if (!matchedRecord) {
    return {
      status: 'NOT FOUND',
      comparisons: [],
    };
  }

  // STEP 3: Compare Course, Graduation Year, and Certificate Number
  const courseMatches =
    normalizeText(input.course) === normalizeText(matchedRecord.course);
  const yearMatches =
    normalizeText(input.graduationYear) ===
    normalizeText(matchedRecord.graduationYear);
  const certMatches =
    normalizeText(input.certificateNumber) ===
    normalizeText(matchedRecord.certificateNumber);

  const comparisons: FieldComparison[] = [
    {
      field: 'Course',
      submittedValue: input.course.trim(),
      storedValue: matchedRecord.course,
      matches: courseMatches,
    },
    {
      field: 'Graduation Year',
      submittedValue: input.graduationYear.trim(),
      storedValue: matchedRecord.graduationYear,
      matches: yearMatches,
    },
    {
      field: 'Certificate Number',
      submittedValue: input.certificateNumber.trim(),
      storedValue: matchedRecord.certificateNumber,
      matches: certMatches,
    },
  ];

  // STEP 4 & STEP 5
  if (courseMatches && yearMatches && certMatches) {
    return {
      status: 'VERIFIED',
      matchedRecord,
      comparisons,
    };
  }

  return {
    status: 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION',
    matchedRecord,
    comparisons,
  };
}

/**
 * Generates a unique certificate identifier (e.g. UCID-8A4C1F).
 */
export function generateUcid(existingUcids: string[] = []): string {
  const existingSet = new Set(existingUcids.map((u) => u.toUpperCase()));
  const chars = '0123456789ABCDEF';
  let candidate = '';

  do {
    let hex = '';
    for (let i = 0; i < 6; i++) {
      hex += chars[Math.floor(Math.random() * chars.length)];
    }
    candidate = `UCID-${hex}`;
  } while (existingSet.has(candidate));

  return candidate;
}

/**
 * Suggests the next sequential VTU certificate number (e.g. VTU27641).
 */
export function generateNextCertificateNumber(
  existingCertNumbers: string[]
): string {
  let maxNum = 27630;
  for (const cert of existingCertNumbers) {
    const match = cert.trim().toUpperCase().match(/^VTU(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  }
  return `VTU${maxNum + 1}`;
}
