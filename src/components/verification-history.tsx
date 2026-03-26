'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { History } from 'lucide-react';
import { format } from 'date-fns';
import { type VerificationRecord } from './kyc-dashboard';


// Mock history data has been removed to prevent hardcoded values
const generateMockHistory = (): VerificationRecord[] => [];

interface VerificationHistoryProps {
  initialHistory: VerificationRecord[];
  newHistoryItem: VerificationRecord | null;
}

export function VerificationHistory({ initialHistory, newHistoryItem }: VerificationHistoryProps) {
  const [history, setHistory] =
    useState<VerificationRecord[]>([...initialHistory, ...generateMockHistory()]);

  useEffect(() => {
    if (newHistoryItem && !history.find(h => h.id === newHistoryItem.id)) {
      setHistory(prev => [newHistoryItem, ...prev]);
    }
  }, [newHistoryItem, history]);

  const getStatusBadge = (status: VerificationRecord['status']) => {
    switch (status) {
      case 'verified':
        return (
          <Badge className="bg-accent text-accent-foreground hover:bg-accent/80">
            Verified
          </Badge>
        );
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <Card className="glass-card border-none overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-lg font-extrabold tracking-tight">
          <div className="p-1.5 rounded-lg bg-white/5 text-muted-foreground">
            <History className="w-4 h-4" />
          </div>
          Registry Logs
        </CardTitle>
        <CardDescription className="text-[11px] uppercase tracking-widest font-bold text-muted-foreground/60">
          Historical record of identity assertions and on-chain settlements.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-xl border border-white/5 bg-black/20 overflow-hidden">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-[10px] uppercase font-black text-muted-foreground/50">Verifier</TableHead>
                <TableHead className="text-[10px] uppercase font-black text-muted-foreground/50">Proof Scope</TableHead>
                <TableHead className="text-[10px] uppercase font-black text-muted-foreground/50">Stability</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-black text-muted-foreground/50">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length > 0 ? (
                history.map(item => (
                  <TableRow key={item.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                    <TableCell className="font-bold text-sm tracking-tight">{item.verifier}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {item.attributes.map((attr, idx) => (
                          <span key={idx} className="px-1.5 py-0.5 rounded bg-primary/10 text-[9px] font-bold text-primary/80 border border-primary/20">
                            {attr}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell className="text-right font-mono text-[10px] text-muted-foreground group-hover:text-foreground transition-colors">
                      {format(item.date, 'yyyy.MM.dd | HH:mm:ss')}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-10 text-xs text-muted-foreground/50 font-medium italic"
                  >
                    No protocol activities recorded in current session.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
