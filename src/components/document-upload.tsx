'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { handleDocumentAnalysis } from '@/app/actions';
import type { DocumentTamperingDetectionOutput } from '@/ai/flows/document-tampering-detection';
import {
  CloudUpload,
  FileText,
  Loader2,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

interface DocumentUploadProps {
  onDocumentAnalyzed: (result: DocumentTamperingDetectionOutput) => void;
  onDocumentDataCaptured: (dataUri: string) => void;
  isDisabled: boolean;
}

export function DocumentUpload({
  onDocumentAnalyzed,
  onDocumentDataCaptured,
  isDisabled,
}: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<DocumentTamperingDetectionOutput | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (selectedFile: File | null) => {
    if (selectedFile) {
      if (
        selectedFile.type.startsWith('image/') ||
        selectedFile.type === 'application/pdf'
      ) {
        setFile(selectedFile);
        setError(null);
        setAnalysisResult(null);
      } else {
        setError('Please upload an image or PDF file.');
        setFile(null);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    handleFileChange(droppedFile);
  };

  const analyzeDocument = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    const reader = new FileReader();
    reader.onload = async e => {
      try {
        const dataUri = e.target?.result as string;
        if (!dataUri) throw new Error('Could not read file.');

        // Capture the document data for proof generation
        onDocumentDataCaptured(dataUri);

        const result = await handleDocumentAnalysis({ documentDataUri: dataUri });
        setAnalysisResult(result);
        onDocumentAnalyzed(result);
      } catch (err: any) {
        setError(err.message || 'An unknown error occurred during analysis.');
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.onerror = () => {
      setError('Failed to read file.');
      setIsAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <Card className={`glass-card overflow-hidden border-none ${isDisabled ? 'opacity-40 pointer-events-none filter grayscale' : ''}`}>
      <div className="absolute top-0 right-0 p-3">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary/20 border border-primary/30 text-[10px] uppercase tracking-wider font-bold text-primary animate-pulse">
          <ShieldCheck className="w-3 h-3" />
          Secured
        </div>
      </div>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <FileText className="w-5 h-5" />
          </div>
          1. Identity Source
        </CardTitle>
        <CardDescription className="text-muted-foreground/70">
          Upload your identity document. It will be encrypted locally using AES-256 before analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-2xl transition-all duration-500 group ${isDragging ? 'border-primary bg-primary/10 scale-[0.98]' : 'border-white/10 hover:border-primary/50 hover:bg-white/5'
            } ${file ? 'border-accent/40 bg-accent/5' : ''}`}
        >
          <div className={`p-4 rounded-full transition-transform duration-500 ${isDragging ? 'scale-110' : ''} ${file ? 'bg-accent/20 text-accent' : 'bg-white/5 text-muted-foreground'}`}>
            <CloudUpload className="w-10 h-10" />
          </div>
          <p className="mt-4 text-sm font-medium">
            {file ? file.name : (
              <>
                Drag & drop or <span className="text-primary group-hover:underline cursor-pointer">browse</span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-muted-foreground/60">
            Supports Passport, National ID, Driver License (PDF, PNG, JPG)
          </p>
          <input
            id="file-upload"
            type="file"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={e => handleFileChange(e.target.files?.[0] || null)}
            accept="image/*,application/pdf"
            disabled={!!file || isAnalyzing}
          />
        </div>

        {file && !isAnalyzing && !analysisResult && (
          <div className="flex flex-col items-center justify-center gap-4 animate-in slide-in-from-top-2">
            <Button onClick={analyzeDocument} className="w-full h-12 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
              <ShieldCheck className="mr-2 w-5 h-5" />
              Analyze and Securely Encrypt
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setFile(null)} className="text-muted-foreground hover:text-destructive">
              Choose different file
            </Button>
          </div>
        )}

        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-4 gap-4 animate-in fade-in duration-300">
            <div className="relative">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <div className="absolute inset-0 blur-lg bg-primary/20 animate-pulse rounded-full" />
            </div>
            <div className="text-center">
              <p className="font-bold text-primary animate-pulse">Running AI Fraud Detection</p>
              <p className="text-xs text-muted-foreground mt-1">Cross-referencing security features via Gemini Pro...</p>
            </div>
          </div>
        )}

        {error && (
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 animate-in shake-1">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Upload Failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {analysisResult && (
          <div className={`rounded-xl border p-4 transition-all duration-1000 animate-in zoom-in-95 ${analysisResult.isTampered
              ? 'bg-destructive/10 border-destructive/30 border-l-4 border-l-destructive'
              : 'bg-accent/10 border-accent/20 border-l-4 border-l-accent'
            }`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${analysisResult.isTampered ? 'bg-destructive/20 text-destructive' : 'bg-accent/20 text-accent'}`}>
                {analysisResult.isTampered ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div>
                <h4 className={`text-sm font-bold uppercase tracking-tight ${analysisResult.isTampered ? 'text-destructive' : 'text-accent'}`}>
                  {analysisResult.isTampered ? 'Security Threat Detected' : 'AI Analysis Verified'}
                </h4>
                <p className="text-xs leading-relaxed mt-1 text-foreground/90">
                  {analysisResult.explanation}
                </p>
                {!analysisResult.isTampered && (
                  <div className="mt-3 flex items-center gap-2 text-[10px] text-accent/60 font-mono">
                    <span>CONFIDENCE: {(analysisResult.confidenceScore * 100).toFixed(1)}%</span>
                    <span className="opacity-30">|</span>
                    <span>STATUS: VALID DOCUMENT</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}