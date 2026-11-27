'use client';

import { useEffect, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const STEPS = [
  {
    title: 'Upload an identity document',
    body: 'A passport, national ID or driving licence (image or PDF). Large photos are shrunk in your browser first.',
  },
  {
    title: 'AI tamper check',
    body: 'Gemini, orchestrated with Genkit, looks for signs of editing: mismatched fonts, broken edges, missing security features. A flagged document stops the flow.',
  },
  {
    title: 'Choose what to prove',
    body: 'Pick claims such as "over 18" or "not on a sanctions list". The verifier will get a yes or no for each claim, never the document or its fields.',
  },
  {
    title: 'Generate the proof',
    body: 'The selected claims are turned into a zero-knowledge proof. In this demo the proving step is simulated.',
  },
  {
    title: 'Share with a verifier',
    body: 'Pick a service and submit the proof. The panel at the top shows exactly what that service learns: the answers, and nothing else.',
  },
];

/** "How it works" guide: a ? button in the header that opens a step-by-step explanation. */
export function HowItWorks() {
  const [open, setOpen] = useState(false);

  // Open once automatically for first-time visitors so the flow makes sense straight away.
  useEffect(() => {
    try {
      if (!localStorage.getItem('zkvault-guide-seen')) {
        localStorage.setItem('zkvault-guide-seen', '1');
        setOpen(true);
      }
    } catch {
      /* storage blocked: keep the guide closed */
    }
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="How ZkVault works"
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg border-white/10 bg-popover">
        <DialogHeader>
          <DialogTitle>How ZkVault works</DialogTitle>
          <DialogDescription>
            ZkVault lets a service confirm facts about you, like being over 18, without ever seeing your ID. Follow the
            four steps on the page in order; each one unlocks the next.
          </DialogDescription>
        </DialogHeader>
        <ol className="mt-2 space-y-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-accent/30 bg-accent/10 font-mono text-[11px] text-accent">
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-medium">{step.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">No ID to hand?</span> Upload any image. If AI analysis isn&apos;t
          available on this deployment, you can continue with a labelled sample document to explore the rest of the flow.
        </div>
      </DialogContent>
    </Dialog>
  );
}
