'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { EyeOff, ListChecks } from 'lucide-react';
import { useEffect } from 'react';
import { ATTRIBUTES } from '@/app/lib/kyc-data';
import { StepCard, type StepState } from '@/components/step-card';
import { cn } from '@/lib/utils';

interface AttributeSelectionProps {
  state: StepState;
  selectedAttributes: string[];
  onAttributesSelected: (attributes: string[]) => void;
}

export function AttributeSelection({ state, selectedAttributes, onAttributesSelected }: AttributeSelectionProps) {
  const isDisabled = state !== 'active';

  const handleToggle = (attributeId: string) => {
    const next = selectedAttributes.includes(attributeId)
      ? selectedAttributes.filter((id) => id !== attributeId)
      : [...selectedAttributes, attributeId];
    onAttributesSelected(next);
  };

  useEffect(() => {
    if (!isDisabled) onAttributesSelected(selectedAttributes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDisabled]);

  return (
    <StepCard
      step={2}
      icon={ListChecks}
      state={state}
      title="Choose what to prove"
      description="Pick the claims a verifier needs. They receive a yes or no for each claim, never the document or its fields."
    >
      <div className="space-y-2.5">
        {ATTRIBUTES.map((attr) => {
          const checked = selectedAttributes.includes(attr.id);
          return (
            // A <label> forwards clicks to the checkbox, so a click toggles exactly once.
            <label
              key={attr.id}
              htmlFor={attr.id}
              className={cn(
                'flex cursor-pointer items-center gap-3.5 rounded-xl border px-4 py-3.5 transition-colors duration-200',
                checked ? 'border-accent/30 bg-accent/[0.06]' : 'border-white/[0.07] bg-white/[0.015] hover:border-white/15 hover:bg-white/[0.03]'
              )}
            >
              <Checkbox
                id={attr.id}
                checked={checked}
                disabled={isDisabled}
                onCheckedChange={() => handleToggle(attr.id)}
                className="h-[18px] w-[18px] rounded-[5px] border-white/25 data-[state=checked]:border-accent data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{attr.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{attr.hint}</p>
              </div>
              <EyeOff className={cn('h-3.5 w-3.5 shrink-0 transition-colors', checked ? 'text-accent/80' : 'text-muted-foreground/40')} aria-hidden />
            </label>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        {selectedAttributes.length === 0
          ? 'Select at least one claim to continue.'
          : `${selectedAttributes.length} of ${ATTRIBUTES.length} claims selected · underlying values stay hidden`}
      </p>
    </StepCard>
  );
}
