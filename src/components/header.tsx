'use client';

import { useState, useEffect } from 'react';
import { Wallet, LogOut, ChevronDown, AlertCircle, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { connectWallet, disconnectWallet, isWalletConnected, getWalletAddress } from '@/lib/wallet/connector';
import { HowItWorks } from '@/components/how-it-works';

interface HeaderProps {
  onWalletConnected: (address: string) => void;
  onWalletDisconnected: () => void;
}

export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="hsl(240 6% 9%)" stroke="rgb(255 255 255 / 0.1)" />
      <path d="M16 6.5 24 9.6v6.1c0 4.9-3.3 8.4-8 9.8-4.7-1.4-8-4.9-8-9.8V9.6z" fill="none" stroke="hsl(156 70% 52%)" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="16" cy="14.6" r="2.2" fill="hsl(156 70% 52%)" />
      <path d="M16 16.8v3.6" stroke="hsl(156 70% 52%)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Header({ onWalletConnected, onWalletDisconnected }: HeaderProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isWalletConnected()) {
      const address = getWalletAddress();
      if (address) {
        setWalletAddress(address);
        onWalletConnected(address);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const address = await connectWallet();
      setWalletAddress(address);
      onWalletConnected(address);
    } catch (err: any) {
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnectWallet = async () => {
    try {
      await disconnectWallet();
      setWalletAddress(null);
      onWalletDisconnected();
    } catch (err) {
      console.error('Wallet disconnection error:', err);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="/" className="flex items-center gap-2.5">
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight">ZkVault</span>
        </a>

        <nav className="hidden items-center gap-1 text-sm text-muted-foreground md:flex">
          <a href="#flow" className="rounded-lg px-3 py-1.5 transition-colors hover:text-foreground">How it works</a>
          <a href="#history" className="rounded-lg px-3 py-1.5 transition-colors hover:text-foreground">Activity</a>
          <a
            href="https://github.com/parag8487/Zk-Vault"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors hover:text-foreground"
          >
            <Github className="h-3.5 w-3.5" /> Source
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <HowItWorks />
          {error && (
            <div className="hidden max-w-[260px] items-center gap-2 truncate rounded-full border border-destructive/25 bg-destructive/10 px-3 py-1 text-xs text-destructive lg:flex">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{error}</span>
            </div>
          )}
          {walletAddress ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-9 gap-2 rounded-xl border-white/10 bg-white/[0.03] px-3.5 hover:bg-white/[0.06]" type="button">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  <span className="font-mono text-xs">{walletAddress.slice(0, 6)}…{walletAddress.slice(-4)}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[180px] border-white/10 bg-popover">
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    handleDisconnectWallet();
                  }}
                  className="flex cursor-pointer items-center gap-2 text-sm text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" /> Disconnect wallet
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={handleConnectWallet} disabled={isConnecting} className="h-9 gap-2 rounded-xl px-4 text-sm font-medium" type="button">
              <Wallet className="h-4 w-4" />
              {isConnecting ? 'Connecting…' : 'Connect wallet'}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
