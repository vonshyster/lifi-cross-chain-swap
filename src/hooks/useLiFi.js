import { useEffect, useState } from 'react';
import { createConfig, getRoutes, executeRoute, EVM } from '@lifi/sdk';
import { useAccount, useWalletClient } from 'wagmi';

// Chain IDs
const CHAINS = {
  ETHEREUM_MAINNET: 1,
  ARBITRUM_ONE: 42161,
};

export function useLiFi() {
  const [isExecuting, setIsExecuting] = useState(false);
  const { address: evmAddress } = useAccount();
  const { data: walletClient } = useWalletClient();

  // Configure Li.Fi with the connected wallet client for EVM execution
  useEffect(() => {
    if (!walletClient) return;

    createConfig({
      integrator: 'cross-chain-aggregator',
      providers: [
        EVM({
          getWalletClient: async () => walletClient,
          switchChain: async (requiredChainId) => {
            if (walletClient.chain?.id !== requiredChainId) {
              await walletClient.switchChain({ id: requiredChainId });
            }
          },
        }),
      ],
    });
  }, [walletClient]);

  const getQuote = async ({ fromChain, toChain, fromToken, toToken, amount, fromAddress, toAddress }) => {
    try {
      // Determine chain IDs (as numbers, required by Li.Fi)
      const fromChainId = fromChain === 'ETHEREUM' ? CHAINS.ETHEREUM_MAINNET : CHAINS.ARBITRUM_ONE;
      const toChainId = toChain === 'ETHEREUM' ? CHAINS.ETHEREUM_MAINNET : CHAINS.ARBITRUM_ONE;

      // Get token addresses (for testnet)
      const fromTokenAddress = getTokenAddress(fromChain, fromToken);
      const toTokenAddress = getTokenAddress(toChain, toToken);

      // Convert amount to wei (Li.Fi expects stringified wei)
      const amountInWei = BigInt(Math.floor(parseFloat(amount) * 1e18)).toString();

      const routesRequest = {
        fromChainId,
        toChainId,
        fromTokenAddress,
        toTokenAddress,
        fromAmount: amountInWei,
        fromAddress,
        toAddress,
        options: {
          slippage: 0.03, // 3% slippage
          order: 'FASTEST',
        },
      };

      console.log('Getting routes:', routesRequest);

      const result = await getRoutes(routesRequest);

      if (!result.routes || result.routes.length === 0) {
        throw new Error('No routes found for this swap');
      }

      // Return the best route
      return result.routes[0];
    } catch (error) {
      console.error('Error getting quote:', error);
      throw error;
    }
  };

  const executeSwap = async (route) => {
    setIsExecuting(true);
    try {
      // Execute the route using Li.Fi SDK
      const execution = await executeRoute(route, {
        updateRouteHook: (updatedRoute) => {
          console.log('Route update:', updatedRoute);
        },
        switchChainHook: async (requiredChainId) => {
          console.log('Switch chain requested:', requiredChainId);
          if (walletClient && walletClient.chain?.id !== Number(requiredChainId)) {
            await walletClient.switchChain({ id: Number(requiredChainId) });
          }
        },
        acceptExchangeRateUpdateHook: async (oldRate, newRate) => {
          console.log('Exchange rate update:', { oldRate, newRate });
          return true; // Auto-accept rate updates
        },
      });

      console.log('Swap executed successfully:', execution);
      // Try to surface a tx hash from the executed steps (if provided)
      const firstStepTxHash =
        execution?.steps?.[0]?.execution?.transactionHash ||
        execution?.steps?.[0]?.execution?.process?.[0]?.txHash;

      return {
        execution,
        transactionHash: firstStepTxHash,
      };
    } catch (error) {
      console.error('Error executing swap:', error);
      throw error;
    } finally {
      setIsExecuting(false);
    }
  };

  return {
    getQuote,
    executeSwap,
    isExecuting,
  };
}

// Helper function to get token addresses for testnets
function getTokenAddress(chain, token) {
  const addresses = {
    ETHEREUM: {
      ETH: '0x0000000000000000000000000000000000000000', // Native ETH
    },
    ARBITRUM: {
      ETH: '0x0000000000000000000000000000000000000000', // Native ETH
    },
  };

  return addresses[chain]?.[token] || addresses[chain]?.ETH;
}
