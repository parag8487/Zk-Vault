'use client';

import { useState } from 'react';
import { Check, EyeOff, RotateCcw, ScanSearch, ShieldCheck, Sparkles } from 'lucide-react';
import { Header, Logo } from '@/components/header';
import { DocumentUpload, type AnalysisOutcome } from '@/components/document-upload';
import { AttributeSelection } from '@/components/attribute-selection';
import { ProofGeneration } from '@/components/proof-generation';
import { Verification } from '@/components/verification';
import { VerificationHistory } from '@/components/verification-history';
import type { StepState } from '@/components/step-card';
import { Button } from './ui/button';
import { ATTRIBUTES, attributeIdToLabel, MOCK_VERIFIERS } from '@/app/lib/kyc-data';
import { cn } from '@/lib/utils';

export type KycStep = 'upload' | 'attributes' | 'proof' | 'verify' | 'done';

export type VerificationRecord = {
  id: string;
  verifier: string;
  attributes: string[];
  status: 'verified' | 'failed';
  date: Date;
};

const ORDER: KycStep[] = ['upload', 'attributes', 'proof', 'verify', 'done'];
const STEP_LABELS = ['Document', 'Claims', 'Proof', 'Verifier'];

export function KycDashboard() {
  const [currentStep, setCurrentStep] = useState<KycStep>('upload');
  const [analysisResult, setAnalysisResult] = useState<AnalysisOutcome | null>(null);
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([]);
  const [proof, setProof] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<'verified' | 'failed' | null>(null);
  const [history, setHistory] = useState<VerificationRecord[]>([]);
  const [documentData, setDocumentData] = useState<unknown>(null);
  const [runKey, setRunKey] = useState(0);

  const position = ORDER.indexOf(currentStep);
  const stateOf = (i: number): StepState => (position > i ? 'done' : position === i ? 'active' : 'locked');

  const handleDocumentAnalyzed = (result: AnalysisOutcome) => {
    setAnalysisResult(result);
    if (!result.isTampered) setCurrentStep('attributes');
  };

  const handleAttributesSelected = (attributes: string[]) => {
    setSelectedAttributes(attributes);
    if (attributes.length > 0) setCurrentStep('proof');
    else if (currentStep === 'proof') setCurrentStep('attributes');
  };

  const handleProofGenerated = (generatedProof: string) => {
    setProof(generatedProof);
    setCurrentStep('verify');
  };

  const handleVerificationComplete = (result: 'verified' | 'failed', verifier: string) => {
    setVerificationResult(result);
    setCurrentStep('done');
    setHistory((prev) => [
      {
        id: `run-${Date.now()}`,
        status: result,
        attributes: selectedAttributes.map((id) => attributeIdToLabel[id] || id),
        verifier,
        date: new Date(),
      },
      ...prev,
    ]);
  };

  const handleStartOver = () => {
    setCurrentStep('upload');
    setAnalysisResult(null);
    setSelectedAttributes([]);
    setProof(null);
    setVerificationResult(null);
    setDocumentData(null);
    setRunKey((k) => k + 1); // remount the steps so each one starts clean
  };

  // What a verifier learns, for each claim, at this point in the flow
  const claimStatus = (id: string) => {
    if (!selectedAttributes.includes(id)) return { label: 'not requested', tone: 'muted' as const };
    if (verificationResult === 'verified') return { label: 'accepted', tone: 'accent' as const };
    if (proof) return { label: 'proven', tone: 'accent' as const };
    return { label: 'to be proven', tone: 'pending' as const };
  };

  return (
    <div className="page-backdrop relative min-h-screen">
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-x-0 top-0 h-[640px]" />
      <Header onWalletConnected={() => {}} onWalletDisconnected={() => {}} />

      <main className="relative mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        {/* Hero */}
        <section className="grid items-center gap-10 pb-14 pt-14 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Zero-knowledge identity checks
            </span>
            <h1 className="mt-5 text-[40px] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-[56px]">
              Prove who you are.
              <br />
              <span className="text-muted-foreground">Reveal nothing else.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              ZkVault lets you show a service that you are over 18, hold a valid ID or are not sanctioned, without handing over the
              document itself. An AI check screens the document first, then a proof carries only the answers.
            </p>
            <ul className="mt-7 grid gap-3 text-sm sm:grid-cols-3">
              {[
                { icon: ScanSearch, text: 'AI tamper check' },
                { icon: EyeOff, text: 'Selective disclosure' },
                { icon: ShieldCheck, text: 'Proof-based sharing' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-muted-foreground">
                  <span className="grid h-7 w-7 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03]">
                    <Icon className="h-3.5 w-3.5 text-foreground/80" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          {/* Live view of what the verifier receives */}
          <aside className="surface p-1.5" aria-label="What the verifier sees">
            <div className="rounded-[14px] border border-white/[0.05] bg-black/30 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Logo className="h-6 w-6" />
                  <span className="text-sm font-medium">What the verifier sees</span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">live</span>
              </div>

              <ul className="mt-5 space-y-2">
                {ATTRIBUTES.map((attr) => {
                  const s = claimStatus(attr.id);
                  return (
                    <li key={attr.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                      <span className={cn('text-sm', s.tone === 'muted' && 'text-muted-foreground')}>{attr.label}</span>
                      <span
                        className={cn(
                          'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[11px]',
                          s.tone === 'accent' && 'bg-accent/10 text-accent',
                          s.tone === 'pending' && 'bg-white/[0.06] text-foreground/80',
                          s.tone === 'muted' && 'text-muted-foreground/70'
                        )}
                      >
                        {s.tone === 'accent' && <Check className="h-3 w-3" strokeWidth={3} />}
                        {s.label}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-4 font-mono text-[11px]">
                <div>
                  <p className="text-muted-foreground">name</p>
                  <p className="mt-1 tracking-widest text-foreground/50">••••••</p>
                </div>
                <div>
                  <p className="text-muted-foreground">date of birth</p>
                  <p className="mt-1 tracking-widest text-foreground/50">••••••</p>
                </div>
                <div>
                  <p className="text-muted-foreground">document no.</p>
                  <p className="mt-1 tracking-widest text-foreground/50">••••••</p>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* Progress rail */}
        <section id="flow" className="scroll-mt-24">
          <ol className="mb-6 grid grid-cols-4 gap-2 sm:gap-3">
            {STEP_LABELS.map((label, i) => {
              const s = stateOf(i);
              return (
                <li key={label} className="min-w-0">
                  <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-700',
                        s === 'done' ? 'w-full bg-accent' : s === 'active' ? 'w-1/3 bg-foreground/70' : 'w-0'
                      )}
                    />
                  </div>
                  <p className={cn('mt-2.5 truncate text-xs', s === 'locked' ? 'text-muted-foreground/60' : 'text-foreground/90')}>
                    <span className="font-mono text-muted-foreground">0{i + 1}</span> {label}
                  </p>
                </li>
              );
            })}
          </ol>

          {currentStep === 'done' && (
            <div
              className={cn(
                'mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border px-5 py-4 sm:flex-row sm:items-center animate-in fade-in-0 slide-in-from-top-1 duration-500',
                verificationResult === 'verified' ? 'border-accent/25 bg-accent/[0.06]' : 'border-destructive/25 bg-destructive/[0.07]'
              )}
            >
              <div className="flex items-center gap-3">
                <Sparkles className={cn('h-4 w-4', verificationResult === 'verified' ? 'text-accent' : 'text-destructive')} />
                <p className="text-sm">
                  {verificationResult === 'verified'
                    ? 'Verification complete. The verifier received only the claims you chose, not your document.'
                    : 'The verifier rejected this proof. You can submit again or start over.'}
                </p>
              </div>
              <Button onClick={handleStartOver} variant="outline" size="sm" className="h-9 gap-2 rounded-xl border-white/10 bg-white/[0.03]">
                <RotateCcw className="h-3.5 w-3.5" /> Start over
              </Button>
            </div>
          )}

          <div key={runKey} className="grid gap-5 md:grid-cols-2">
            <DocumentUpload onDocumentAnalyzed={handleDocumentAnalyzed} onDocumentDataCaptured={setDocumentData} state={stateOf(0)} />
            <AttributeSelection
              onAttributesSelected={handleAttributesSelected}
              // claims stay editable until a proof has been generated for them
              state={currentStep === 'proof' && !proof ? 'active' : stateOf(1)}
              selectedAttributes={selectedAttributes}
            />
            <ProofGeneration
              onProofGenerated={handleProofGenerated}
              state={stateOf(2)}
              selectedAttributes={selectedAttributes}
              documentData={documentData}
            />
            <Verification onVerificationComplete={handleVerificationComplete} state={stateOf(3)} verifiers={MOCK_VERIFIERS} proof={proof} />
          </div>
        </section>

        <div className="mt-10">
          <VerificationHistory history={history} />
        </div>
      </main>

      <footer className="relative border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>ZkVault · Next.js, Genkit and Gemini</p>
          <p>Demo build: proof generation and verifier settlement are simulated.</p>
        </div>
      </footer>
    </div>
  );
}
