'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Cpu, CheckCircle, AlertCircle } from 'lucide-react';
import { generateProof } from '@/lib/zk/proof-generator';

interface ProofGenerationProps {
  isDisabled: boolean;
  onProofGenerated: (proof: string) => void;
  selectedAttributes: string[];
  documentData: any; // The actual document data for proof generation
}

export function ProofGeneration({
  isDisabled,
  onProofGenerated,
  selectedAttributes,
  documentData
}: ProofGenerationProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [proof, setProof] = useState<string | null>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isGenerating && progress < 100) {
      timer = setTimeout(() => {
        setProgress(prev => Math.min(prev + Math.random() * 20, 100));
      }, 300);
    } else if (progress >= 100 && isGenerating) {
      generateActualProof();
    }
    return () => clearTimeout(timer);
  }, [isGenerating, progress]);

  const generateActualProof = async () => {
    try {
      setIsGenerating(false);
      const generatedProof = await generateProof(selectedAttributes, documentData);
      setProof(generatedProof);
      setIsComplete(true);
      onProofGenerated(generatedProof);
    } catch (err: any) {
      setError(err.message || 'Failed to generate proof');
      setIsGenerating(false);
    }
  };

  const handleGenerateClick = () => {
    if (selectedAttributes.length === 0) {
      setError('Please select at least one attribute to prove');
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setIsComplete(false);
    setError(null);
  };

  useEffect(() => {
    if (isDisabled) {
      setIsGenerating(false);
      setProgress(0);
      setIsComplete(false);
      setError(null);
    }
  }, [isDisabled]);

  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const logMessages = [
      'Initializing cryptographic context...',
      'Fetching circuit constraints...',
      'Mapping attributes to signal inputs...',
      'Generating witness data...',
      'Computing fast fourier transforms...',
      'Generating SNARK proof artifact...',
      'Attaching verification key...'
    ];

    if (isGenerating) {
      const interval = setInterval(() => {
        if (logs.length < logMessages.length) {
          setLogs(prev => [...prev, logMessages[prev.length]]);
        }
      }, 800);
      return () => clearInterval(interval);
    } else if (!isGenerating && !isComplete) {
      setLogs([]);
    }
  }, [isGenerating, isComplete]);

  return (
    <Card className={`glass-card border-none flex flex-col ${isDisabled ? 'opacity-40 pointer-events-none filter grayscale' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Cpu className="w-5 h-5 shadow-sm shadow-primary/20" />
          </div>
          3. Proof Computation
        </CardTitle>
        <CardDescription className="text-muted-foreground/70">
          Generating a non-interactive Zero-Knowledge proof locally using SnarkJS.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col items-center justify-center space-y-6 pt-4 min-h-[160px]">
        {!isGenerating && !isComplete && !error && (
          <div className="text-center space-y-4 w-full">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 border-dashed">
              <p className="text-sm text-muted-foreground">Ready to compute cryptographic proof for your selected attributes.</p>
            </div>
            <Button
              onClick={handleGenerateClick}
              disabled={isDisabled || selectedAttributes.length === 0}
              className="w-full h-12 text-lg font-bold shadow-xl shadow-primary/20"
            >
              Start Generation
            </Button>
          </div>
        )}

        {isGenerating && (
          <div className="w-full space-y-4">
            <div className="rounded-xl bg-black/40 border border-white/5 p-4 font-mono text-[10px] text-primary/80 overflow-hidden h-32 flex flex-col justify-end">
              {logs.map((log, i) => (
                <div key={i} className="animate-in fade-in slide-in-from-bottom-1 duration-300">
                  <span className="opacity-40 mr-2 text-white">[{new Date().toLocaleTimeString()}]</span>
                  {log}
                </div>
              ))}
              <div className="flex items-center gap-2 mt-1">
                <span className="w-1 h-3 bg-primary animate-pulse" />
                <span className="animate-pulse">PROCESSING...</span>
              </div>
            </div>
            <div className="space-y-2">
              <Progress value={progress} className="h-1.5 [&>div]:bg-primary shadow-inner" />
              <div className="flex justify-between text-[10px] font-bold tracking-widest text-primary/60 uppercase">
                <span>Computing ZK-SNARK</span>
                <span>{Math.round(progress)}%</span>
              </div>
            </div>
          </div>
        )}

        {isComplete && (
          <div className="flex flex-col items-center gap-4 text-center animate-in zoom-in-95 duration-500 w-full">
            <div className="relative">
              <div className="absolute inset-0 blur-2xl bg-accent/30 rounded-full animate-pulse" />
              <div className="relative p-3 bg-accent/20 rounded-full ring-2 ring-accent/40">
                <CheckCircle className="w-10 h-10 text-accent" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="font-extrabold text-xl tracking-tight text-accent">Proof Success</p>
              <p className="text-xs text-muted-foreground">Encrypted proof ready for on-chain submission</p>
            </div>
            <div className="w-full p-3 rounded-lg bg-white/5 border border-white/10 font-mono text-[9px] text-muted-foreground/60 break-all line-clamp-2">
              {proof}
            </div>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 text-destructive p-4 bg-destructive/10 border border-destructive/20 rounded-xl w-full animate-in shake-1">
            <AlertCircle className="w-8 h-8" />
            <div className="text-center">
              <p className="font-bold">Computation Error</p>
              <p className="text-xs opacity-80 mt-1">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleGenerateClick} className="mt-2 border-destructive/30 hover:bg-destructive/20">
              Retry Process
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}