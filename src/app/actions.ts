'use server';

import {
  detectDocumentTampering,
  type DocumentTamperingDetectionInput,
  type DocumentTamperingDetectionOutput,
} from '@/ai/flows/document-tampering-detection';

export type DocumentAnalysisResponse =
  | { ok: true; result: DocumentTamperingDetectionOutput }
  | { ok: false; reason: 'not-configured' | 'failed'; message: string };

// Returned (not thrown) so the message survives Next.js's production error masking.
export async function handleDocumentAnalysis(
  input: DocumentTamperingDetectionInput
): Promise<DocumentAnalysisResponse> {
  if (!process.env.GEMINI_API_KEY) {
    return {
      ok: false,
      reason: 'not-configured',
      message: 'AI document analysis is not configured on this deployment (GEMINI_API_KEY is not set).',
    };
  }
  try {
    return { ok: true, result: await detectDocumentTampering(input) };
  } catch (error) {
    console.error('Error during document analysis:', error);
    return { ok: false, reason: 'failed', message: 'The document could not be analysed. Please try again.' };
  }
}
