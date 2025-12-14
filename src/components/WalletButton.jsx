import { ConnectButton } from '@rainbow-me/rainbowkit';

export function WalletButton() {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-end">
        <span className="text-xs text-gray-500 mb-1">EVM (Ethereum/Arbitrum One)</span>
        <ConnectButton chainStatus="icon" showBalance={false} />
      </div>
    </div>
  );
}
