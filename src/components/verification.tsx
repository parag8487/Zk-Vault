'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck, ShieldAlert, Send } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { verifyOnChain, getVerifierInfo } from '@/lib/blockchain/verifier';
import { StepCard, type StepState } from '@/components/step-card';

interface VerificationProps {
  state: StepState;
  onVerificationComplete: (result: 'verified' | 'failed', verifier: string) => void;
  verifiers: string[];
  proof: string | null;
}

type VerifierInfo = { address: string; fee: string };

const randomHex = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('');

export function Verification({ state, onVerificationComplete, verifiers, proof }: VerificationProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<'verified' | 'failed' | null>(null);
  const [selectedVerifier, setSelectedVerifier] = useState<string>(verifiers[0] ?? '');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<VerifierInfo | null>(null);
  const [txHash, setTxHash] = useState('');

  useEffect(() => {
    if (!selectedVerifier) return;
    let live = true;
    setInfo(null);
    getVerifierInfo(selectedVerifier)
      .then((i) => live && setInfo({ address: i.address, fee: i.fee }))
      .catch(() => live && setInfo(null));
    return () => {
      live = false;
    };
  }, [selectedVerifier]);

  // A new run (no proof yet) starts this step fresh.
  useEffect(() => {
    if (!proof) {
      setIsVerifying(false);
      setResult(null);
      setError(null);
    }
  }, [proof]);

  const submit = async () => {
    if (!selectedVerifier || !proof) {
      setError('Generate a proof first.');
      return;
    }
    setIsVerifying(true);
    setResult(null);
    setError(null);
    try {
      const ok = await verifyOnChain(proof, selectedVerifier);
      const outcome = ok ? 'verified' : 'failed';
      setTxHash(`0x${randomHex(8)}…${randomHex(4)}`);
      setResult(outcome);
      onVerificationComplete(outcome, selectedVerifier);
    } catch (err: any) {
      setError(err.message || 'Verification failed.');
      setResult('failed');
      onVerificationComplete('failed', selectedVerifier);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <StepCard
      step={4}
      icon={Send}
      state={state}
      title="Share with a verifier"
      description="Send the proof to a service that needs it. It checks the proof and records the result; it never sees your document."
      badge={<span className="rounded-full border border-white/[0.07] px-2 py-0.5 text-[10px] font-medium text-muted-foreground">Demo network</span>}
    >
      {!isVerifying && !result && (
        <div className="flex flex-1 flex-col justify-between gap-5">
          <div className="space-y-3">
            <Select value={selectedVerifier} onValueChange={setSelectedVerifier} disabled={state !== 'active'}>
              <SelectTrigger className="h-11 rounded-xl border-white/10 bg-white/[0.02]" aria-label="Verifier">
                <SelectValue placeholder="Choose a verifier" />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-popover">
                {verifiers.map((v) => (
                  <SelectItem key={v} value={v}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <dl className="surface-inset grid grid-cols-2 divide-x divide-white/[0.05] font-mono text-[11.5px]">
              <div className="px-4 py-3">
                <dt className="text-muted-foreground">contract</dt>
                <dd className="mt-1 truncate">{info ? `${info.address.slice(0, 8)}…${info.address.slice(-4)}` : '…'}</dd>
              </div>
              <div className="px-4 py-3">
                <dt className="text-muted-foreground">est. fee</dt>
                <dd className="mt-1">{info?.fee ?? '…'}</dd>
              </div>
            </dl>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={submit} disabled={state !== 'active' || !selectedVerifier || !proof} className="h-11 w-full rounded-xl text-sm font-semibold">
            Submit proof
          </Button>
        </div>
      )}

      {isVerifying && (
        <div className="surface-inset flex items-center gap-3 p-4">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <div>
            <p className="text-sm font-medium">Submitting to {selectedVerifier}…</p>
            <p className="text-xs text-muted-foreground">Waiting for the verifier contract to check the proof.</p>
          </div>
        </div>
      )}

      {result === 'verified' && (
        <div className="rounded-xl border border-accent/20 bg-accent/[0.06] p-4 animate-in fade-in-0 duration-500">
          <div className="flex gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">Accepted by {selectedVerifier}</p>
              <p className="mt-1 text-xs text-muted-foreground">The verifier now knows your claims hold, and nothing else.</p>
              <p className="mt-2 truncate font-mono text-[11px] text-muted-foreground">tx {txHash}</p>
            </div>
          </div>
        </div>
      )}

      {result === 'failed' && (
        <div className="rounded-xl border border-destructive/25 bg-destructive/[0.07] p-4">
          <div className="flex gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-semibold text-destructive">Rejected by {selectedVerifier}</p>
              {error && <p className="mt-1 text-xs text-muted-foreground">{error}</p>}
              <Button size="sm" variant="outline" onClick={submit} className="mt-3 h-8 rounded-lg border-white/10 text-xs">
                Submit again
              </Button>
            </div>
          </div>
        </div>
      )}
    </StepCard>
  );
}
