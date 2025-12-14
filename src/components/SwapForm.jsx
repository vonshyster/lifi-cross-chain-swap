import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useLiFi } from '../hooks/useLiFi';
import { TransactionStatus } from './TransactionStatus';

export function SwapForm() {
  const { address: evmAddress, isConnected: evmConnected } = useAccount();

  const [direction, setDirection] = useState('eth-to-arbitrum'); // or 'arbitrum-to-eth'
  const [amount, setAmount] = useState('');
  const [selectedToken, setSelectedToken] = useState('ETH');
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [transaction, setTransaction] = useState(null);

  const { getQuote, executeSwap, isExecuting } = useLiFi();

  // Determine if wallets are properly connected based on direction
  const requiredWalletsConnected = evmConnected;

  const handleGetQuote = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const quoteData = await getQuote({
        fromChain: direction === 'eth-to-arbitrum' ? 'ETHEREUM' : 'ARBITRUM',
        toChain: direction === 'eth-to-arbitrum' ? 'ARBITRUM' : 'ETHEREUM',
        fromToken: selectedToken,
        toToken: selectedToken,
        amount,
        fromAddress: evmAddress,
        toAddress: evmAddress,
      });

      setQuote(quoteData);
    } catch (err) {
      setError(err.message || 'Failed to get quote');
      console.error('Quote error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteSwap = async () => {
    if (!quote) return;

    try {
      setTransaction({ status: 'pending', hash: null });
      const { execution, transactionHash } = await executeSwap(quote);
      console.log('Swap executed:', execution);

      // Update transaction with hash if available
      if (transactionHash) {
        setTransaction({
          status: 'success',
          hash: transactionHash,
          chainId: direction === 'eth-to-arbitrum' ? 1 : 42161
        });
      } else {
        setTransaction({
          status: 'success',
          hash: null,
          chainId: direction === 'eth-to-arbitrum' ? 1 : 42161
        });
      }

      // Reset form after a delay
      setTimeout(() => {
        setAmount('');
        setQuote(null);
        setTransaction(null);
      }, 10000);
    } catch (err) {
      setError(err.message || 'Failed to execute swap');
      setTransaction({ status: 'failed' });
      console.error('Swap error:', err);
    }
  };

  const toggleDirection = () => {
    setDirection(prev =>
      prev === 'eth-to-arbitrum' ? 'arbitrum-to-eth' : 'eth-to-arbitrum'
    );
    setQuote(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 space-y-6">
      {/* Direction Selector */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            From
          </label>
          <div className="text-lg font-semibold">
            {direction === 'eth-to-arbitrum' ? 'Ethereum Mainnet' : 'Arbitrum One'}
          </div>
        </div>

        <button
          onClick={toggleDirection}
          className="px-4 py-2 bg-purple-100 hover:bg-purple-200 rounded-lg transition-colors"
          title="Swap direction"
        >
          <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </button>

        <div className="flex-1 text-right">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            To
          </label>
          <div className="text-lg font-semibold">
            {direction === 'eth-to-arbitrum' ? 'Arbitrum One' : 'Ethereum Mainnet'}
          </div>
        </div>
      </div>

      {/* Token Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Token
        </label>
        <select
          value={selectedToken}
          onChange={(e) => setSelectedToken(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="ETH">ETH</option>
        </select>
      </div>

      {/* Amount Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Amount
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.0"
          step="0.01"
          min="0"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {/* Wallet Connection Warning */}
      {!requiredWalletsConnected && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            Please connect your EVM wallet to continue
          </p>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Transaction Status */}
      {transaction && (
        <TransactionStatus
          txHash={transaction.hash}
          chainId={transaction.chainId}
          status={transaction.status}
          onClose={() => setTransaction(null)}
        />
      )}

      {/* Quote Display */}
      {quote && !transaction && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">You will receive:</span>
            <span className="font-semibold">
              {quote.estimate?.toAmount ?
                (parseFloat(quote.estimate.toAmount) / 1e18).toFixed(6) :
                '...'} {quote.action?.toToken?.symbol || 'tokens'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Estimated time:</span>
            <span className="font-semibold">
              {quote.estimate?.executionDuration ?
                `~${Math.ceil(quote.estimate.executionDuration / 60)} min` :
                'Unknown'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Bridge:</span>
            <span className="font-semibold">{quote.toolDetails?.name || 'Li.Fi'}</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {!quote ? (
          <button
            onClick={handleGetQuote}
            disabled={!requiredWalletsConnected || loading || !amount}
            className="w-full py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          >
            {loading ? 'Getting Quote...' : 'Get Quote'}
          </button>
        ) : (
          <button
            onClick={handleExecuteSwap}
            disabled={isExecuting}
            className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          >
            {isExecuting ? 'Executing Swap...' : 'Execute Swap'}
          </button>
        )}

        {quote && (
          <button
            onClick={() => setQuote(null)}
            className="w-full py-2 text-purple-600 hover:text-purple-700 font-medium"
          >
            Get New Quote
          </button>
        )}
      </div>
    </div>
  );
}
