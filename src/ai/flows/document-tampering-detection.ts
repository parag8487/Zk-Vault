// src/ai/flows/document-tampering-detection.ts
'use server';

/**
 * @fileOverview Implements document tampering detection using Genkit and a pre-trained AI model.
 *
 * - detectDocumentTampering - Analyzes an uploaded document (as a data URI) for signs of tampering or fraud.
 * - DocumentTamperingDetectionInput - The input type for the detectDocumentTampering function.
 * - DocumentTamperingDetectionOutput - The return type for the detectDocumentTampering function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DocumentTamperingDetectionInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document (image or PDF) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DocumentTamperingDetectionInput = z.infer<typeof DocumentTamperingDetectionInputSchema>;

const DocumentTamperingDetectionOutputSchema = z.object({
  isTampered: z
    .boolean()
    .describe("Whether the document shows signs of tampering or fraud."),
  confidenceScore: z
    .number()
    .describe("A score (0-1) representing the confidence in the tampering detection."),
  explanation: z
    .string()
    .describe("Explanation of why the document is flagged as tampered or not."),
});
export type DocumentTamperingDetectionOutput = z.infer<typeof DocumentTamperingDetectionOutputSchema>;

export async function detectDocumentTampering(
  input: DocumentTamperingDetectionInput
): Promise<DocumentTamperingDetectionOutput> {
  return documentTamperingDetectionFlow(input);
}

const detectDocumentTamperingPrompt = ai.definePrompt({
  name: 'detectDocumentTamperingPrompt',
  input: {schema: DocumentTamperingDetectionInputSchema},
  output: {schema: DocumentTamperingDetectionOutputSchema},
  prompt: `You are an expert document analyst specializing in detecting document tampering and fraud. Your task is to analyze documents for clear signs of malicious alteration, not just formatting inconsistencies.

You will analyze the provided document to determine if it shows clear evidence of tampering, such as overwritten text, mismatched fonts in the same field, pixelation indicative of image editing, or clear signs of cut-and-paste. Be aware that many official documents may contain digital signatures, printed artifacts, or other non-standard elements that are part of the original, valid document. Do not flag these as tampering unless there is strong corroborating evidence of malicious intent.

Based on your analysis, determine whether the document is tampered with, and set the isTampered output field accordingly. A high confidence score for tampering should only be assigned for clear, undeniable evidence of fraud.
Provide a confidence score (0-1) representing your confidence in the tampering detection.
Explain your reasoning in the explanation field.

Document: {{media url=documentDataUri}}`,
});

const documentTamperingDetectionFlow = ai.defineFlow(
  {
    name: 'documentTamperingDetectionFlow',
    inputSchema: DocumentTamperingDetectionInputSchema,
    outputSchema: DocumentTamperingDetectionOutputSchema,
  },
  async input => {
    try {
      const {output} = await detectDocumentTamperingPrompt(input);
      return output!;
    } catch (err) {
      // Usually a rate limit on the main model: retry once on the lighter model, which has its own quota.
      console.warn('Primary model failed, retrying with the fallback model:', (err as Error)?.message?.slice(0, 120));
      const {output} = await detectDocumentTamperingPrompt(input, {model: 'googleai/gemini-flash-lite-latest'});
      return output!;
    }
  }
);
