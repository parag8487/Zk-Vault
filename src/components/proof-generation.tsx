'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Cpu, CheckCircle2, AlertCircle } from 'lucide-react';
import { generateProof } from '@/lib/zk/proof-generator';
import { StepCard, type StepState } from '@/components/step-card';
import { attributeIdToLabel } from '@/app/lib/kyc-data';

interface ProofGenerationProps {
  state: StepState;
  onProofGenerated: (proof: string) => void;
  selectedAttributes: string[];
  documentData: unknown;
}

type Phase = 'idle' | 'running' | 'done' | 'error';

const LOG_LINES = [
  'load circuit constraints',
  'map selected claims to signal inputs',
  'compute witness',
  'run prover (Groth16)',
  'attach verification key',
];

export function ProofGeneration({ state, onProofGenerated, selectedAttributes, documentData }: ProofGenerationProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [logCount, setLogCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [proof, setProof] = useState<string | null>(null);
  const run = useRef(0);

  // "Start over" clears the selected claims; reset this step with it.
  useEffect(() => {
    if (selectedAttributes.length === 0) {
      run.current++;
      setPhase('idle');
      setProgress(0);
      setLogCount(0);
      setError(null);
      setProof(null);
    }
  }, [selectedAttributes.length]);

  // Progress follows the real proving call: it eases towards 95% while pending, 100% on finish.
  useEffect(() => {
    if (phase !== 'running') return;
    const tick = setInterval(() => {
      setProgress((p) => p + (95 - p) * 0.06);
      setLogCount((c) => Math.min(LOG_LINES.length, c + (Math.random() < 0.35 ? 1 : 0)));
    }, 160);
    return () => clearInterval(tick);
  }, [phase]);

  const start = async () => {
    if (selectedAttributes.length === 0) {
      setError('Select at least one claim to prove.');
      setPhase('error');
      return;
    }
    const id = ++run.current;
    setPhase('running');
    setProgress(4);
    setLogCount(1);
    setError(null);
    try {
      const generated = await generateProof(selectedAttributes, documentData);
      if (id !== run.current) return;
      setProgress(100);
      setLogCount(LOG_LINES.length);
      setProof(generated);
      setPhase('done');
      onProofGenerated(generated);
    } catch (err: any) {
      if (id !== run.current) return;
      setError(err.message || 'Failed to generate the proof.');
      setPhase('error');
    }
  };

  let parsed: { proof?: string; verificationKey?: string; timestamp?: string } = {};
  try {
    parsed = proof ? JSON.parse(proof) : {};
  } catch {
    parsed = {};
  }

  return (
    <StepCard
      step={3}
      icon={Cpu}
      state={state}
      title="Generate the proof"
      description="Turns the selected claims into a zero-knowledge proof. In this demo the proving step is simulated."
      badge={<span className="rounded-full border border-white/[0.07] px-2 py-0.5 text-[10px] font-medium text-muted-foreground">Simulated</span>}
    >
      {phase === 'idle' && (
        <div className="flex flex-1 flex-col justify-between gap-5">
          <div className="surface-inset p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Public inputs</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {selectedAttributes.length > 0 ? (
                selectedAttributes.map((id) => (
                  <span key={id} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-xs">
                    {attributeIdToLabel[id] ?? id}
                  </span>
                ))
              ) : (
                <span className="text-xs text-muted-foreground">No claims selected yet</span>
              )}
            </div>
          </div>
          <Button onClick={start} disabled={state !== 'active' || selectedAttributes.length === 0} className="h-11 w-full rounded-xl text-sm font-semibold">
            Generate proof
          </Button>
        </div>
      )}

      {phase === 'running' && (
        <div className="space-y-4">
          <div className="surface-inset h-[132px] overflow-hidden p-4 font-mono text-[11.5px] leading-6">
            {LOG_LINES.slice(0, logCount).map((line, i) => (
              <div key={line} className="flex gap-2 animate-in fade-in-0 duration-300">
                <span className={i < logCount - 1 ? 'text-accent' : 'text-muted-foreground'}>{i < logCount - 1 ? '✓' : '›'}</span>
                <span className={i < logCount - 1 ? 'text-muted-foreground' : 'text-foreground'}>{line}</span>
              </div>
            ))}
          </div>
          <div>
            <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-accent transition-[width] duration-200" style={{ width: `${progress}%` }} />
            </div>
            <div className="mt-2 flex justify-between font-mono text-[11px] text-muted-foreground">
              <span>proving</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="space-y-4 animate-in fade-in-0 duration-500">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-accent" />
            <p className="text-sm font-semibold">Proof ready</p>
          </div>
          <dl className="surface-inset divide-y divide-white/[0.05] font-mono text-[11.5px]">
            <div className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-muted-foreground">proof id</dt>
              <dd className="truncate">{parsed.proof ?? '—'}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-muted-foreground">claims</dt>
              <dd>{selectedAttributes.length}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-muted-foreground">verification key</dt>
              <dd className="truncate">{parsed.verificationKey ?? '—'}</dd>
            </div>
          </dl>
        </div>
      )}

      {phase === 'error' && (
        <div className="rounded-xl border border-destructive/25 bg-destructive/[0.07] p-4">
          <div className="flex gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <div>
              <p className="text-sm text-destructive">{error}</p>
              <Button size="sm" variant="outline" onClick={start} className="mt-3 h-8 rounded-lg border-white/10 text-xs">
                Try again
              </Button>
            </div>
          </div>
        </div>
      )}
    </StepCard>
  );
}
