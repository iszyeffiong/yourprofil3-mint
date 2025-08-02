"use client"

import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import WalletConnectButton from "@/components/wallet-connect-button"

export default function DashboardPage() {
  const router = useRouter()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-white text-black">
      <div className="absolute top-4 right-4">
        <WalletConnectButton />
      </div>
      <h1 className="text-3xl sm:text-4xl font-bold mb-8 font-serif text-black text-center">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-2xl">
        <Button
          onClick={() => router.push("/")}
          className="bg-black text-white hover:bg-gray-800 border border-black font-serif py-3"
        >
          Home
        </Button>
        <Button
          onClick={() => router.push("/dashboard/create-profile")}
          className="bg-black text-white hover:bg-gray-800 border border-black font-serif py-3"
        >
          Create Your Profile
        </Button>
        <Button
          onClick={() => router.push("/dashboard/my-profile")}
          className="bg-black text-white hover:bg-gray-800 border border-black font-serif py-3"
        >
          My Profile
        </Button>
        <Button
          onClick={() => router.push("/mint-history")}
          className="col-span-full bg-black text-white hover:bg-gray-800 border border-black font-serif py-3"
        >
          Mint History
        </Button>
      </div>
    </main>
  )
}
