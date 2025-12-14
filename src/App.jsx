import { WalletButton } from './components/WalletButton';
import { SwapForm } from './components/SwapForm';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-slate-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Cross-Chain Token Aggregator
              </h1>
              <p className="text-sm text-gray-600">
                Ethereum Mainnet ↔ Arbitrum One
              </p>
            </div>
            <WalletButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <SwapForm />
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-600">
          Built with Li.Fi • Testnet Only • Not Audited
        </div>
      </footer>
    </div>
  );
}

export default App;
