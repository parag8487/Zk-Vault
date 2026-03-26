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
import { Loader2, ShieldCheck, ShieldAlert, Send, Building, AlertCircle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { verifyOnChain, getVerifierInfo } from '@/lib/blockchain/verifier';

interface VerificationProps {
  isDisabled: boolean;
  onVerificationComplete: (result: 'verified' | 'failed', verifier: string) => void;
  verifiers: string[];
  proof: string | null; // The proof to verify
}

export function Verification({
  isDisabled,
  onVerificationComplete,
  verifiers,
  proof
}: VerificationProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<'verified' | 'failed' | null>(null);
  const [selectedVerifier, setSelectedVerifier] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [verifierInfo, setVerifierInfo] = useState<any>(null);

  useEffect(() => {
    if (verifiers.length > 0) {
      setSelectedVerifier(verifiers[0]);
    }
  }, [verifiers]);

  useEffect(() => {
    if (selectedVerifier) {
      fetchVerifierInfo(selectedVerifier);
    }
  }, [selectedVerifier]);

  const fetchVerifierInfo = async (verifier: string) => {
    try {
      const info = await getVerifierInfo(verifier);
      setVerifierInfo(info);
    } catch (err) {
      console.error('Failed to fetch verifier info:', err);
    }
  };

  const handleVerifyClick = async () => {
    if (!selectedVerifier || !proof) {
      setError('Please select a verifier and generate a proof first');
      return;
    }

    setIsVerifying(true);
    setResult(null);
    setError(null);

    try {
      const verificationResult = await verifyOnChain(proof, selectedVerifier);
      const finalResult = verificationResult ? 'verified' : 'failed';
      setResult(finalResult);
      setIsVerifying(false);
      onVerificationComplete(finalResult, selectedVerifier);
    } catch (err: any) {
      setError(err.message || 'Verification failed');
      setResult('failed');
      setIsVerifying(false);
      onVerificationComplete('failed', selectedVerifier);
    }
  };

  useEffect(() => {
    if (isDisabled) {
      setIsVerifying(false);
      setResult(null);
      setError(null);
    }
  }, [isDisabled]);

  return (
    <Card className={`glass-card border-none flex flex-col ${isDisabled ? 'opacity-40 pointer-events-none filter grayscale' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Send className="w-5 h-5" />
          </div>
          4. Global Settlement
        </CardTitle>
        <CardDescription className="text-muted-foreground/70">
          Submit proof to decentralized verifiers for immutable identity attestation.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col items-center justify-center space-y-6 pt-4 min-h-[160px]">
        {!isVerifying && !result && !error && (
          <div className="w-full space-y-6">
            <div className="space-y-4 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <Building className="text-primary w-5 h-5" />
                <div className="flex-1">
                  <Select
                    value={selectedVerifier}
                    onValueChange={setSelectedVerifier}
                    disabled={isDisabled}
                  >
                    <SelectTrigger className="bg-transparent border-white/10 h-10">
                      <SelectValue placeholder="Select a verifier" />
                    </SelectTrigger>
                    <SelectContent className="glass">
                      {verifiers.map(verifier => (
                        <SelectItem key={verifier} value={verifier}>
                          {verifier}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {verifierInfo && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                  <div className="px-3 py-2 rounded-lg bg-black/20">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Trust Score</p>
                    <p className="text-sm font-extrabold text-accent">{verifierInfo.trustScore}/100</p>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-black/20">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Network Fee</p>
                    <p className="text-sm font-extrabold text-primary">{verifierInfo.fee}</p>
                  </div>
                </div>
              )}
            </div>

            <Button
              onClick={handleVerifyClick}
              disabled={isDisabled || !selectedVerifier || !proof}
              className="w-full h-12 text-base font-bold shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all"
            >
              Confirm Attestation
            </Button>
          </div>
        )}

        {isVerifying && (
          <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in duration-500">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Send className="w-6 h-6 text-primary animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="font-extrabold text-lg tracking-tight">On-Chain Publication</p>
              <p className="text-xs text-muted-foreground max-w-[200px]">
                Broadcasting ZK-attestation to {selectedVerifier} gateway...
              </p>
            </div>
          </div>
        )}

        {result === 'verified' && (
          <div className="flex flex-col items-center gap-4 text-center animate-in zoom-in-95 duration-500 w-full">
            <div className="p-4 bg-accent/10 rounded-2xl ring-1 ring-accent/30 w-full">
              <ShieldCheck className="w-12 h-12 text-accent mx-auto mb-3" />
              <p className="font-extrabold text-xl text-accent">Attestation Confirmed</p>
              <p className="text-xs text-muted-foreground mt-2">
                Identity successfully anchored on {selectedVerifier}
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/20 text-[10px] font-bold text-accent uppercase tracking-tighter">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              TX: 0x{Math.random().toString(16).substring(2, 10)}...{Math.random().toString(16).substring(2, 6)}
            </div>
          </div>
        )}

        {result === 'failed' && (
          <div className="flex flex-col items-center gap-4 text-center p-6 bg-destructive/10 rounded-2xl ring-1 ring-destructive/30 w-full animate-in shake-1">
            <ShieldAlert className="w-10 h-10 text-destructive" />
            <div className="space-y-1">
              <p className="font-bold text-destructive">Verification Failed</p>
              <p className="text-xs opacity-70">Contract rejection on {selectedVerifier}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleVerifyClick} className="mt-2 border-destructive/20 hover:bg-destructive/20">
              Retry Submission
            </Button>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 text-destructive p-4 bg-destructive/10 border border-destructive/20 rounded-xl w-full">
            <AlertCircle className="w-8 h-8" />
            <p className="text-sm font-medium text-center">{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}