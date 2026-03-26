'use client';

import { useState, useEffect } from 'react';
import { Shield, Wallet, LogOut, ChevronDown, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { connectWallet, disconnectWallet, isWalletConnected, getWalletAddress } from '@/lib/wallet/connector';

interface HeaderProps {
  onWalletConnected: (address: string) => void;
  onWalletDisconnected: () => void;
}

export function Header({
  onWalletConnected,
  onWalletDisconnected,
}: HeaderProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if wallet is already connected on component mount
    if (isWalletConnected()) {
      const address = getWalletAddress();
      if (address) {
        setWalletAddress(address);
        onWalletConnected(address);
      }
    }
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
      console.error('Wallet connection error:', err);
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
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/20 backdrop-blur-xl supports-[backdrop-filter]:bg-background/10">
      <div className="flex h-20 items-center justify-between px-12">
        <div className="flex items-center gap-4 group cursor-pointer">
          <div className="p-2.5 rounded-2xl bg-primary/10 ring-1 ring-primary/20 group-hover:ring-primary/40 transition-all duration-500">
            <Shield className="h-6 w-6 text-primary animate-pulse" size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">ZKVAULT</span>
            <span className="text-[10px] font-bold text-primary/60 tracking-[0.2em] uppercase">Level 4 Secure</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {error && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 border border-destructive/20 animate-in fade-in slide-in-from-right-2">
              <AlertCircle className="h-4 w-4 text-destructive" size={16} />
              <span className="text-xs font-bold text-destructive uppercase tracking-tight">{error}</span>
            </div>
          )}
          {walletAddress ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="glass h-11 px-5 rounded-2xl ring-1 ring-white/10 hover:ring-white/20 transition-all flex items-center gap-3" type="button">
                  <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  <span className="font-mono text-sm tracking-tight text-white/90">
                    {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </span>
                  <ChevronDown className="h-4 w-4 text-white/40" size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass border-white/10 mt-2 min-w-[160px]">
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    handleDisconnectWallet();
                  }}
                  className="flex items-center gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer py-3 px-4"
                >
                  <LogOut className="h-4 w-4" size={16} />
                  <span className="font-bold text-xs uppercase tracking-wider">Disconnect Protocol</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="default"
              className="h-11 px-6 rounded-2xl bg-white text-black hover:bg-white/90 font-bold transition-all shadow-xl shadow-white/5 flex items-center gap-2"
              onClick={handleConnectWallet}
              disabled={isConnecting}
              type="button"
            >
              <Wallet className="h-4 w-4" size={16} />
              {isConnecting ? 'Initializing...' : 'Connect Identity'}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}