"use client"

import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { ProfileData } from "@/lib/profile-storage" // Corrected import path
import { getMintHistory } from "@/lib/profile-storage" // Corrected import path
import { ArrowLeft } from "lucide-react"
import WalletConnectButton from "@/components/wallet-connect-button" // Corrected import path
import ProfileCardNFT from "@/components/profile-card-nft" // Corrected import path

const MintHistoryPage = () => {
  const [history, setHistory] = useState<ProfileData[]>([])
  const router = useRouter()

  useEffect(() => {
    setHistory(getMintHistory())
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center p-4 bg-white text-black">
      {/* Top section for back button and wallet connect */}
      <div className="w-full flex justify-between items-center mb-8 px-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="text-black hover:bg-gray-100 font-serif flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <WalletConnectButton />
      </div>

      <h1 className="text-3xl sm:text-4xl font-bold mb-8 font-serif text-black text-center">Mint History</h1>
      {history.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto w-full">
          {history.map((profile, index) => (
            <div key={index} className="flex flex-col items-center">
              <ProfileCardNFT {...profile} />
              <p className="mt-2 text-sm text-black/70 font-serif">
                Minted: {new Date(profile.mintDate).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center font-serif text-black">
          <p className="text-lg mb-4">No mints recorded yet.</p>
          <Button
            onClick={() => router.push("/dashboard/create-profile")}
            className="bg-black text-white hover:bg-gray-800 border border-black font-serif"
          >
            Create Your First Profile
          </Button>
        </div>
      )}
      <Button
        onClick={() => router.push("/dashboard")}
        className="mt-12 bg-black text-white hover:bg-gray-800 border border-black font-serif"
      >
        Back to Dashboard
      </Button>
    </main>
  )
}

export default MintHistoryPage
