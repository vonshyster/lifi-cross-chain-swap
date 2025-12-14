import { connectorsForWallets } from '@rainbow-me/rainbowkit';
import { injectedWallet } from '@rainbow-me/rainbowkit/wallets';
import { createConfig, http } from 'wagmi';
import { arbitrum, mainnet } from 'wagmi/chains';

const chains = [mainnet, arbitrum];

// RainbowKit connector metadata for injected wallets (MetaMask, etc.).
const connectors = connectorsForWallets(
  [
    {
      groupName: 'Recommended',
      wallets: [injectedWallet],
    },
  ],
  {
    appName: 'Cross-Chain Token Aggregator',
  }
);

export const config = createConfig({
  chains,
  connectors,
  transports: {
    [mainnet.id]: http(),
    [arbitrum.id]: http(),
  },
  multiInjectedProviderDiscovery: false,
});
