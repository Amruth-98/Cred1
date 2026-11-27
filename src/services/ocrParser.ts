import type { VerificationInput } from '../types/credsure';

export interface ParsedOcrFields extends Partial<VerificationInput> {
  confidenceNotes: string[];
}

/**
 * Extracts structured academic credential fields from raw OCR text.
 * OCR is strictly assistive: it never determines authenticity.
 */
export function extractCertificateFields(rawText: string): ParsedOcrFields {
  const cleanText = rawText.replace(/\r\n/g, '\n').trim();
  const lines = cleanText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const result: ParsedOcrFields = {
    confidenceNotes: [],
  };

  // 1. Student Name
  const nameMatch = cleanText.match(
    /(?:^|\n)\s*(?:student\s*name|candidate\s*name|awarded\s*to|name)\s*[:\-]\s*([^\n]{2,60})/i
  );
  if (nameMatch?.[1]) {
    result.studentName = nameMatch[1].trim();
  }

  // 2. Student ID
  const studentIdMatch =
    cleanText.match(
      /(?:student\s*(?:id|no|number|#)|roll\s*(?:no|number)|registration\s*(?:id|no))\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/]{3,24})/i
    ) || cleanText.match(/\b(VTU-(?:DEMO|\d{4})-\d{3,6}|STU-\d{4}-\d{3,6})\b/i);
  if (studentIdMatch?.[1]) {
    result.studentId = studentIdMatch[1].trim();
  }

  // 3. Certificate / Record Number
  const certMatch =
    cleanText.match(
      /(?:certificate\s*(?:no|number|id|#)|cert\s*(?:no|id|#)|record\s*(?:no|number))\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/]{3,28})/i
    ) || cleanText.match(/\b(VTU\d{5,8}|CERT-\d{4}-\d{3,6})\b/i);
  if (certMatch?.[1]) {
    result.certificateNumber = certMatch[1].trim();
  }

  // 4. Institution Name
  const instLabelMatch = cleanText.match(
    /(?:institution(?:\s+name)?|university|institute|college)\s*[:\-]\s*([^\n]{3,80})/i
  );
  if (instLabelMatch?.[1]) {
    result.institutionName = instLabelMatch[1]
      .replace(/\s*\(demonstration.*?\)\s*/i, '')
      .trim();
  } else {
    const instLine = lines.find((line) =>
      /\b(veltech|university|institute|college|academy|polytechnic)\b/i.test(
        line
      )
    );
    if (instLine) {
      result.institutionName = instLine
        .replace(/^(awarded by|issued by|from)\s+/i, '')
        .replace(/\s*\(demonstration.*?\)\s*/i, '')
        .trim();
    }
  }

  // 5. Course / Degree
  const courseLabelMatch = cleanText.match(
    /(?:course|degree|program(?:me)?|discipline)\s*[:\-]\s*([^\n]{2,90})/i
  );
  if (courseLabelMatch?.[1]) {
    result.course = courseLabelMatch[1].trim();
  } else {
    const degreeLine = lines.find((line) =>
      /\b(B\.?Tech|M\.?Tech|B\.?Sc|M\.?Sc|B\.?A|M\.?A|B\.?E|MBA|BBA|Ph\.?D|Bachelor|Master|Diploma)\b/i.test(
        line
      )
    );
    if (degreeLine) {
      result.course = degreeLine.trim();
    }
  }

  // 6. Graduation Year
  const gradYearLabelMatch = cleanText.match(
    /(?:graduation\s*year|award\s*year|year\s*of\s*(?:graduation|passing|award)|graduated\s*(?:in)?|class\s*of)\s*[:\-]?\s*((?:19|20)\d{2})/i
  );
  if (gradYearLabelMatch?.[1]) {
    result.graduationYear = gradYearLabelMatch[1].trim();
  } else {
    const yearMatch = cleanText.match(/\b(20[0-3]\d|19[89]\d)\b/);
    if (yearMatch?.[1]) {
      result.graduationYear = yearMatch[1];
    }
  }

  const detectedCount = [
    result.studentName,
    result.studentId,
    result.institutionName,
    result.course,
    result.graduationYear,
    result.certificateNumber,
  ].filter(Boolean).length;

  if (detectedCount === 0) {
    result.confidenceNotes.push(
      'No structured fields detected automatically. Please enter values manually.'
    );
  } else if (detectedCount < 6) {
    result.confidenceNotes.push(
      `Detected ${detectedCount} of 6 fields. Review and fill any missing values.`
    );
  } else {
    result.confidenceNotes.push(
      'All 6 fields extracted. Please review carefully before submitting for verification.'
    );
  }

  return result;
}
