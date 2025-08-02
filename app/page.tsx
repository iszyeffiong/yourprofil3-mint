"use client"

import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function LandingPage() {
  const router = useRouter()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-white text-black">
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-8 font-serif text-black text-center border-black border-[9px] border-r-0 border-t-0 border-double px-[7px] py-0.5 pr-px pb-1 pt-0 pl-1.5 font-permanent-marker">
        Yourprofil3
      </h1>
      <Button
        onClick={() => router.push("/dashboard")}
        className="bg-black text-white hover:bg-gray-800 border border-black font-serif px-8 py-4 text-lg"
      >
        Go to Dashboard
      </Button>
    </main>
  )
}
