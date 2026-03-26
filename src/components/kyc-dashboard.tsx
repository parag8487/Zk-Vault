'use client';

import { useState } from 'react';
import type { DocumentTamperingDetectionOutput } from '@/ai/flows/document-tampering-detection';
import { Header } from '@/components/header';
import { DocumentUpload } from '@/components/document-upload';
import { AttributeSelection } from '@/components/attribute-selection';
import { ProofGeneration } from '@/components/proof-generation';
import { Verification } from '@/components/verification';
import { VerificationHistory } from '@/components/verification-history';
import { Button } from './ui/button';
import { attributeIdToLabel } from '@/app/lib/kyc-data';
import { MOCK_VERIFIERS } from '@/app/lib/kyc-data';

export type KycStep = 'upload' | 'attributes' | 'proof' | 'verify' | 'done';

export type VerificationRecord = {
  id: string;
  verifier: string;
  attributes: string[];
  status: 'verified' | 'failed';
  date: Date;
};

export function KycDashboard() {
  const [currentStep, setCurrentStep] = useState<KycStep>('upload');
  const [analysisResult, setAnalysisResult] =
    useState<DocumentTamperingDetectionOutput | null>(null);
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([]);
  const [proof, setProof] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<
    'verified' | 'failed' | null
  >(null);
  const [history, setHistory] = useState<VerificationRecord[]>([]);
  const [documentData, setDocumentData] = useState<any>(null);

  const handleDocumentAnalyzed = (result: DocumentTamperingDetectionOutput) => {
    setAnalysisResult(result);
    if (!result.isTampered) {
      setCurrentStep('attributes');
    }
  };

  const handleDocumentDataCaptured = (dataUri: string) => {
    setDocumentData(dataUri);
  };

  const handleAttributesSelected = (attributes: string[]) => {
    setSelectedAttributes(attributes);
    if (attributes.length > 0) {
      setCurrentStep('proof');
    } else if (currentStep === 'proof') {
      setCurrentStep('attributes');
    }
  };

  const handleProofGenerated = (generatedProof: string) => {
    setProof(generatedProof);
    setCurrentStep('verify');
  };

  const handleVerificationComplete = (
    result: 'verified' | 'failed',
    verifier: string
  ) => {
    setVerificationResult(result);
    setCurrentStep('done');

    const newHistoryItem: VerificationRecord = {
      id: `new-${Date.now()}`,
      status: result,
      attributes: selectedAttributes.map((id: string) => attributeIdToLabel[id] || id),
      verifier,
      date: new Date(),
    };

    setHistory((prev: VerificationRecord[]) => [newHistoryItem, ...prev]);
  };

  const handleStartOver = () => {
    setCurrentStep('upload');
    setAnalysisResult(null);
    setSelectedAttributes([]);
    setProof(null);
    setVerificationResult(null);
    setDocumentData(null);
  };

  const isStepDisabled = (step: KycStep) => {
    if (step === 'upload') return currentStep !== 'upload';
    if (step === 'attributes')
      return (
        currentStep !== 'attributes' || !analysisResult || analysisResult.isTampered
      );
    if (step === 'proof')
      return currentStep !== 'proof' || selectedAttributes.length === 0;
    if (step === 'verify') return currentStep !== 'verify' || !proof;
    return false;
  };

  return (
    <div className="min-h-screen security-gradient">
      <Header
        onWalletConnected={() => { }}
        onWalletDisconnected={() => { }}
      />
      <main className="flex flex-1 flex-col items-center">
        <div className="w-full max-w-6xl py-12 px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center space-y-4">
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl text-glow bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
              ZkVault
            </h1>
            <p className="mx-auto max-w-2xl text-xl text-muted-foreground/80 leading-relaxed">
              Secure, private, and decentralized identity verification powered by
              <span className="text-primary font-semibold ml-1">Zero-Knowledge Proofs</span>.
            </p>
          </div>

          {currentStep === 'done' && (
            <div className="my-8 flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in duration-500">
              <div className="rounded-full bg-accent/20 p-3 ring-1 ring-accent/40">
                <p className="text-lg font-bold text-accent">Status: Verified</p>
              </div>
              <Button onClick={handleStartOver} variant="secondary" className="glass transition-all hover:scale-105">
                Start New Verification
              </Button>
            </div>
          )}

          <div className="grid gap-10 md:grid-cols-2">
            <div className="flex flex-col gap-10">
              <DocumentUpload
                onDocumentAnalyzed={handleDocumentAnalyzed}
                onDocumentDataCaptured={handleDocumentDataCaptured}
                isDisabled={isStepDisabled('upload')}
              />
              <AttributeSelection
                onAttributesSelected={handleAttributesSelected}
                isDisabled={isStepDisabled('attributes')}
                selectedAttributes={selectedAttributes}
              />
            </div>
            <div className="flex flex-col gap-10">
              <ProofGeneration
                onProofGenerated={handleProofGenerated}
                isDisabled={isStepDisabled('proof')}
                selectedAttributes={selectedAttributes}
                documentData={documentData}
              />
              <Verification
                onVerificationComplete={handleVerificationComplete}
                isDisabled={isStepDisabled('verify')}
                verifiers={MOCK_VERIFIERS}
                proof={proof}
              />
            </div>
          </div>
          <div className="mt-16 glass-card rounded-3xl p-1 overflow-hidden">
            <div className="bg-card/20 p-1">
              <VerificationHistory initialHistory={[]} newHistoryItem={history.length > 0 ? history[0] : null} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}