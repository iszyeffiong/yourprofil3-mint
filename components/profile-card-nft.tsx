"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Twitter, DiscIcon as Discord, Mail, User } from "lucide-react"

interface ProfileCardNFTProps {
  name: string
  email: string
  twitter: string
  discord: string
  walletAddress: string
}

export default function ProfileCardNFT({ name, email, twitter, discord, walletAddress }: ProfileCardNFTProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const shortName = name.split(" ")[0].toLowerCase() + ".ced"

  return (
    <div className="relative max-w-sm w-full aspect-[1.6/1] perspective-1000 cursor-pointer" onClick={handleFlip}>
      <div
        className={`absolute w-full h-full transition-transform duration-700 preserve-3d ${
          isFlipped ? "rotate-y-180" : ""
        }`}
      >
        {/* Front of the card */}
        <Card className="absolute w-full h-full backface-hidden border-black shadow-md font-serif flex items-center justify-center bg-white text-black">
          <CardContent className="flex flex-col items-center justify-center p-4 text-center">
            <CardTitle className="text-4xl font-bold">{shortName}</CardTitle>
            <p className="text-sm text-black/70 mt-2">Tap to reveal profile</p>
          </CardContent>
        </Card>

        {/* Back of the card */}
        <Card className="absolute w-full h-full rotate-y-180 backface-hidden border-black shadow-md font-serif bg-white text-black">
          <CardHeader className="border-b border-black pb-2">
            <CardTitle className="text-xl text-black">{name}</CardTitle>
            <p className="text-sm text-black/70">
              {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
            </p>
          </CardHeader>
          <CardContent className="pt-4 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span>{email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Twitter className="w-4 h-4" />
              <span>{twitter}</span>
            </div>
            <div className="flex items-center gap-2">
              <Discord className="w-4 h-4" />
              <span>{discord}</span>
            </div>
            <Separator className="bg-black my-2" />
            <div className="flex items-center gap-2 text-xs text-black/60">
              <User className="w-3 h-3" />
              <span>yourprofile NFT</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
