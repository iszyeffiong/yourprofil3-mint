"use client"

import { useEffect, useState } from "react"
import ProfileCardNFT from "@/components/profile-card-nft"
import { getLastMintedProfile, type ProfileData } from "@/lib/profile-storage"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import WalletConnectButton from "@/components/wallet-connect-button"

export default function MyProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const router = useRouter()

  useEffect(() => {
    setProfile(getLastMintedProfile())
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-white text-black">
      <div className="absolute top-4 right-4">
        <WalletConnectButton />
      </div>
      <div className="w-full max-w-md flex justify-start mb-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="text-black hover:bg-gray-100 font-serif flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
      </div>
      <h1 className="text-3xl sm:text-4xl font-bold mb-8 font-serif text-black text-center">My Profile</h1>
      {profile ? (
        <>
          <ProfileCardNFT {...profile} />
          <p className="mt-8 text-center text-sm text-black/70 font-serif">
            This is your last minted profile card. Tap to flip!
          </p>
          <Button
            onClick={() => router.push("/dashboard/create-profile")}
            className="mt-6 bg-black text-white hover:bg-gray-800 border border-black font-serif"
          >
            Create New Profile
          </Button>
        </>
      ) : (
        <div className="text-center font-serif text-black">
          <p className="text-lg mb-4">No profile minted yet.</p>
          <Button
            onClick={() => router.push("/dashboard/create-profile")}
            className="bg-black text-white hover:bg-gray-800 border border-black font-serif"
          >
            Create Your First Profile
          </Button>
        </div>
      )}
    </main>
  )
}
