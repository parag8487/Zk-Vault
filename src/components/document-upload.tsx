'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { handleDocumentAnalysis } from '@/app/actions';
import type { DocumentTamperingDetectionOutput } from '@/ai/flows/document-tampering-detection';
import { FileText, Loader2, AlertTriangle, ShieldCheck, UploadCloud, X, Info } from 'lucide-react';
import { StepCard, type StepState } from '@/components/step-card';
import { cn } from '@/lib/utils';

export type AnalysisOutcome = DocumentTamperingDetectionOutput & { sample?: boolean };

interface DocumentUploadProps {
  onDocumentAnalyzed: (result: AnalysisOutcome) => void;
  onDocumentDataCaptured: (dataUri: string) => void;
  state: StepState;
}

// A neutral stand-in so the rest of the flow can be explored when AI analysis is unavailable.
const SAMPLE_DATA_URI = 'data:text/plain;base64,' + btoaSafe('ZkVault sample identity document');
function btoaSafe(s: string) {
  return typeof btoa === 'function' ? btoa(s) : Buffer.from(s).toString('base64');
}

const MAX_PDF_BYTES = 2.8 * 1024 * 1024; // ~3.7 MB once base64-encoded

/** Reads a file as a data URI, downscaling large photos so uploads stay small and fast. */
async function toDataUri(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read the file.'));
    reader.readAsDataURL(file);
  });
  if (!file.type.startsWith('image/') || file.size < 600 * 1024) return raw;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('This image could not be opened.'));
    el.src = raw;
  });
  const scale = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.88);
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function DocumentUpload({ onDocumentAnalyzed, onDocumentDataCaptured, state }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisOutcome | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (selectedFile: File | null | undefined) => {
    if (!selectedFile) return;
    if (selectedFile.type.startsWith('image/') || selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError(null);
      setNotConfigured(false);
      setAnalysisResult(null);
    } else {
      setError('Please upload an image or a PDF.');
      setFile(null);
    }
  };

  const finish = (result: AnalysisOutcome) => {
    setAnalysisResult(result);
    onDocumentAnalyzed(result);
  };

  const analyzeDocument = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setError(null);
    setNotConfigured(false);
    setAnalysisResult(null);

    try {
      if (file.type === 'application/pdf' && file.size > MAX_PDF_BYTES) {
        throw new Error('This PDF is too large. Please upload one under 2.8 MB, or a photo of the document.');
      }
      const dataUri = await toDataUri(file);
      onDocumentDataCaptured(dataUri);
      const response = await handleDocumentAnalysis({ documentDataUri: dataUri });
      if (response.ok) finish(response.result);
      else {
        setError(response.message);
        setNotConfigured(response.reason === 'not-configured');
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const continueWithSample = () => {
    setError(null);
    setNotConfigured(false);
    onDocumentDataCaptured(SAMPLE_DATA_URI);
    finish({
      sample: true,
      isTampered: false,
      confidenceScore: 0,
      explanation: 'AI analysis was skipped, so nothing about a real document was checked. Use this to explore the rest of the flow.',
    });
  };

  const reset = () => {
    setFile(null);
    setError(null);
    setNotConfigured(false);
    setAnalysisResult(null);
  };

  const locked = state !== 'active';

  return (
    <StepCard
      step={1}
      icon={FileText}
      state={state}
      title="Identity document"
      description="Upload a passport, national ID or driving licence. An AI model checks it for signs of tampering before any proof is made."
    >
      <div className="space-y-4">
        {!analysisResult && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFileChange(e.dataTransfer.files[0]);
            }}
            className={cn(
              'group relative flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-9 text-center transition-colors duration-300',
              isDragging ? 'border-accent/60 bg-accent/[0.06]' : 'border-white/[0.12] bg-white/[0.015] hover:border-white/25 hover:bg-white/[0.03]',
              file && 'border-solid border-white/10 bg-white/[0.03] py-5'
            )}
          >
            {file ? (
              <div className="flex w-full items-center gap-3 text-left">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04]">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {formatSize(file.size)} · {file.type || 'file'}
                  </p>
                </div>
                {!isAnalyzing && (
                  <button type="button" onClick={reset} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground" aria-label="Remove file">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] transition-transform duration-300 group-hover:-translate-y-0.5">
                  <UploadCloud className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="mt-4 text-sm">
                  <span className="font-medium">Drop your document here</span>
                  <span className="text-muted-foreground"> or </span>
                  <span className="font-medium text-accent underline-offset-4 group-hover:underline">browse</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">PDF, PNG or JPG</p>
                <input
                  id="file-upload"
                  type="file"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                  accept="image/*,application/pdf"
                  disabled={locked}
                  aria-label="Upload identity document"
                />
              </>
            )}
          </div>
        )}

        {file && !isAnalyzing && !analysisResult && !error && (
          <Button onClick={analyzeDocument} className="h-11 w-full gap-2 rounded-xl text-sm font-semibold">
            <ShieldCheck className="h-4 w-4" /> Check document
          </Button>
        )}

        {isAnalyzing && (
          <div className="surface-inset flex items-center gap-3 p-4">
            <Loader2 className="h-4 w-4 animate-spin text-accent" />
            <div>
              <p className="text-sm font-medium">Checking for tampering…</p>
              <p className="text-xs text-muted-foreground">Gemini is inspecting fonts, edges and security features.</p>
            </div>
          </div>
        )}

        {error && (
          <div className={cn('rounded-xl border p-4', notConfigured ? 'border-amber-400/20 bg-amber-400/[0.06]' : 'border-destructive/25 bg-destructive/[0.07]')}>
            <div className="flex gap-3">
              {notConfigured ? <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />}
              <div className="space-y-3">
                <p className={cn('text-sm', notConfigured ? 'text-amber-100/90' : 'text-destructive')}>{error}</p>
                <div className="flex flex-wrap gap-2">
                  {notConfigured && (
                    <Button size="sm" onClick={continueWithSample} className="h-8 rounded-lg text-xs">
                      Continue with a sample document
                    </Button>
                  )}
                  {file && !notConfigured && (
                    <Button size="sm" variant="outline" onClick={analyzeDocument} className="h-8 rounded-lg border-white/10 text-xs">
                      Try again
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {analysisResult && (
          <div
            className={cn(
              'rounded-xl border p-4 animate-in fade-in-0 slide-in-from-bottom-1 duration-500',
              analysisResult.isTampered
                ? 'border-destructive/25 bg-destructive/[0.07]'
                : analysisResult.sample
                  ? 'border-amber-400/20 bg-amber-400/[0.06]'
                  : 'border-accent/20 bg-accent/[0.06]'
            )}
          >
            <div className="flex gap-3">
              {analysisResult.isTampered ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              ) : analysisResult.sample ? (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {analysisResult.isTampered ? 'Possible tampering found' : analysisResult.sample ? 'Sample document (not analysed)' : 'No tampering detected'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{analysisResult.explanation}</p>
                {!analysisResult.sample && (
                  <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                    confidence {(analysisResult.confidenceScore * 100).toFixed(1)}%
                  </p>
                )}
                {(analysisResult.isTampered || state === 'active') && (
                  <Button size="sm" variant="outline" onClick={reset} className="mt-3 h-8 rounded-lg border-white/10 text-xs">
                    Use a different document
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </StepCard>
  );
}
