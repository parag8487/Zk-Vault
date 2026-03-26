'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { EyeOff, ListChecks, Lock, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { ATTRIBUTES } from '@/app/lib/kyc-data';

interface AttributeSelectionProps {
  isDisabled: boolean;
  selectedAttributes: string[];
  onAttributesSelected: (attributes: string[]) => void;
}

export function AttributeSelection({
  isDisabled,
  selectedAttributes,
  onAttributesSelected,
}: AttributeSelectionProps) {
  const handleToggle = (attributeId: string) => {
    const newSelection = selectedAttributes.includes(attributeId)
      ? selectedAttributes.filter(id => id !== attributeId)
      : [...selectedAttributes, attributeId];
    onAttributesSelected(newSelection);
  };

  useEffect(() => {
    if (!isDisabled) {
      onAttributesSelected(selectedAttributes);
    }
  }, [isDisabled]);

  return (
    <Card className={`glass-card border-none ${isDisabled ? 'opacity-40 pointer-events-none filter grayscale' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <ListChecks className="w-5 h-5" />
          </div>
          2. Selective Disclosure
        </CardTitle>
        <CardDescription className="text-muted-foreground/70">
          Select attributes to prove. Only the proof is shared, never your actual data.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          {ATTRIBUTES.map(attr => (
            <div
              key={attr.id}
              onClick={() => !isDisabled && handleToggle(attr.id)}
              className={`flex items-center space-x-4 rounded-xl border p-4 transition-all duration-300 cursor-pointer group ${selectedAttributes.includes(attr.id)
                ? 'bg-primary/10 border-primary/40'
                : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
            >
              <Checkbox
                id={attr.id}
                checked={selectedAttributes.includes(attr.id)}
                onCheckedChange={() => handleToggle(attr.id)}
                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <div className="grid gap-1 leading-none">
                <Label htmlFor={attr.id} className="cursor-pointer font-bold tracking-tight">
                  {attr.label}
                </Label>
                <p className="text-xs text-muted-foreground/80 flex items-center gap-1.5 mt-1">
                  <Lock className="w-3 h-3 text-primary/60" /> Privacy Shield Active
                </p>
              </div>
            </div>
          ))}
        </div>
        {selectedAttributes.length > 0 && !isDisabled && (
          <div className="flex items-center justify-center pt-2 animate-in fade-in slide-in-from-bottom-2">
            <div className="px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent font-bold text-xs flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Ready for Zero-Knowledge Generation
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
