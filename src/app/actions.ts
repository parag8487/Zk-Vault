'use server';

import {
  detectDocumentTampering,
  type DocumentTamperingDetectionInput,
  type DocumentTamperingDetectionOutput,
} from '@/ai/flows/document-tampering-detection';

export async function handleDocumentAnalysis(
  input: DocumentTamperingDetectionInput
): Promise<DocumentTamperingDetectionOutput> {
  try {
    const result = await detectDocumentTampering(input);
    return result;
  } catch (error) {
    console.error('Error during document analysis:', error);
    throw new Error('Failed to analyze the document. Please try again.');
  }
}
