import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateNextCertificateNumber,
  generateUcid,
  normalizeText,
  runVerificationAlgorithm,
  validateVerificationInput,
} from './verificationEngine';
import { extractCertificateFields } from './ocrParser';
import type { AcademicRecord } from '../types/credsure';

const veltechRecords: AcademicRecord[] = [
  {
    id: 'rec-vtu-1',
    studentName: 'Amruthreddy',
    studentId: 'VTU-2025-1001',
    institutionName: 'Veltech University',
    course: 'B.Tech Computer Science and Engineering',
    graduationYear: '2025',
    awardYear: '2025',
    certificateNumber: 'VTU27631',
    ucid: 'UCID-8A4C1F',
    facultyReference: 'Dr. Rajashekaran (Demo Assignment)',
    recordStatus: 'Graduated',
    sourceType: 'manual',
    createdBy: 'institution@credsure.demo',
    createdAt: '2026-06-15T10:00:00.000Z',
    updatedAt: '2026-06-15T10:00:00.000Z',
  },
  {
    id: 'rec-vtu-2',
    studentName: 'Gouse',
    studentId: 'VTU-2025-1002',
    institutionName: 'Veltech University',
    course: 'B.Tech Artificial Intelligence and Machine Learning',
    graduationYear: '2025',
    awardYear: '2025',
    certificateNumber: 'VTU27632',
    ucid: 'UCID-3E9B2D',
    facultyReference: 'Dr. Thiyagu (Demo Assignment)',
    recordStatus: 'Graduated',
    sourceType: 'manual',
    createdBy: 'institution@credsure.demo',
    createdAt: '2026-06-15T10:15:00.000Z',
    updatedAt: '2026-06-15T10:15:00.000Z',
  },
];

test('normalizeText trims whitespace and lowercases', () => {
  assert.equal(normalizeText('  Veltech University  '), 'veltech university');
});

test('validateVerificationInput requires studentName and all credential fields', () => {
  const res = validateVerificationInput({
    studentName: '',
    studentId: ' ',
    institutionName: 'Veltech University',
    course: 'B.Tech Computer Science and Engineering',
    graduationYear: '25',
    certificateNumber: '',
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.studentName);
  assert.ok(res.errors.studentId);
  assert.ok(res.errors.graduationYear);
  assert.ok(res.errors.certificateNumber);
  assert.equal(res.errors.institutionName, undefined);
});

test('Amruthreddy record returns VERIFIED when exact details match (ignoring casing and whitespace)', () => {
  const output = runVerificationAlgorithm(
    {
      studentName: 'Amruthreddy',
      studentId: ' vtu-2025-1001 ',
      institutionName: 'VELTECH UNIVERSITY',
      course: ' b.tech computer science and engineering ',
      graduationYear: '2025',
      certificateNumber: 'vtu27631',
    },
    veltechRecords
  );

  assert.equal(output.status, 'VERIFIED');
  assert.equal(output.matchedRecord?.ucid, 'UCID-8A4C1F');
  assert.equal(output.comparisons.every((c) => c.matches), true);
});

test('Unknown Student (VTU-DEMO-9999) returns NOT FOUND', () => {
  const output = runVerificationAlgorithm(
    {
      studentName: 'Unknown Student',
      studentId: 'VTU-DEMO-9999',
      institutionName: 'Veltech University',
      course: 'B.Tech Computer Science and Engineering',
      graduationYear: '2025',
      certificateNumber: 'VTU99999',
    },
    veltechRecords
  );

  assert.equal(output.status, 'NOT FOUND');
  assert.equal(output.matchedRecord, undefined);
  assert.equal(output.comparisons.length, 0);
});

test('Gouse record with differing Course returns REQUIRES FURTHER INSTITUTIONAL VERIFICATION and highlights Course mismatch', () => {
  const output = runVerificationAlgorithm(
    {
      studentName: 'Gouse',
      studentId: 'VTU-2025-1002',
      institutionName: 'Veltech University',
      course: 'B.Tech Information Technology',
      graduationYear: '2025',
      certificateNumber: 'VTU27632',
    },
    veltechRecords
  );

  assert.equal(output.status, 'REQUIRES FURTHER INSTITUTIONAL VERIFICATION');
  assert.equal(output.matchedRecord?.id, 'rec-vtu-2');
  const courseCmp = output.comparisons.find((c) => c.field === 'Course');
  const yearCmp = output.comparisons.find((c) => c.field === 'Graduation Year');
  const certCmp = output.comparisons.find((c) => c.field === 'Certificate Number');

  assert.equal(courseCmp?.matches, false);
  assert.equal(courseCmp?.submittedValue, 'B.Tech Information Technology');
  assert.equal(
    courseCmp?.storedValue,
    'B.Tech Artificial Intelligence and Machine Learning'
  );
  assert.equal(yearCmp?.matches, true);
  assert.equal(certCmp?.matches, true);
});

test('generateNextCertificateNumber continues VTU276xx sequence', () => {
  assert.equal(
    generateNextCertificateNumber(['VTU27631', 'VTU27636']),
    'VTU27637'
  );
});

test('generateUcid generates unique UCID-XXXXXX identifier', () => {
  const ucid = generateUcid(['UCID-8A4C1F']);
  assert.match(ucid, /^UCID-[0-9A-F]{6}$/);
});

test('extractCertificateFields parses Veltech demonstration certificate OCR text', () => {
  const text = `
    DEMO CERTIFICATE RECORD - NOT AN OFFICIAL UNIVERSITY DOCUMENT
    Institution Name: Veltech University
    Student Name: Amruthreddy
    Student ID: VTU-2025-1001
    Course: B.Tech Computer Science and Engineering
    Graduation Year: 2025
    Certificate Number: VTU27631
  `;
  const parsed = extractCertificateFields(text);
  assert.equal(parsed.studentName, 'Amruthreddy');
  assert.equal(parsed.studentId, 'VTU-2025-1001');
  assert.equal(parsed.institutionName, 'Veltech University');
  assert.equal(parsed.course, 'B.Tech Computer Science and Engineering');
  assert.equal(parsed.graduationYear, '2025');
  assert.equal(parsed.certificateNumber, 'VTU27631');
});
