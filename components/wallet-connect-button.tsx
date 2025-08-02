"use client"

import { Button } from "@/components/ui/button"
import { Wallet, LogOut } from "lucide-react"
import { useWalletStatus } from "@/hooks/use-wallet-status" // Import the new hook

export default function WalletConnectButton() {
  const { walletAddress, isConnected, isCorrectChain, loading, error, connectWallet, disconnectWallet } =
    useWalletStatus()

  return (
    <div className="flex flex-col items-end gap-2 font-serif">
      {isConnected && walletAddress ? (
        <div className="flex items-center gap-2 border border-black rounded-md px-3 py-1.5 text-sm bg-white text-black">
          <Wallet className="w-4 h-4" />
          <span>
            {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={disconnectWallet}
            className="h-6 w-6 text-black hover:bg-gray-100"
            aria-label="Disconnect Wallet"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <Button
          onClick={connectWallet}
          disabled={loading}
          className="bg-black text-white hover:bg-gray-800 border border-black font-serif"
        >
          {loading ? "Connecting..." : "Connect Wallet"}
        </Button>
      )}
      {error && <p className="text-red-500 text-sm mt-1 text-right w-full">{error}</p>}
      {isConnected && !isCorrectChain && !error && (
        <p className="text-orange-500 text-sm mt-1 text-right w-full">
          Wrong network. Please switch to Cedomis Testnet.
        </p>
      )}
    </div>
  )
}
