"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProfileData } from "@/lib/profile-storage"

interface ProfileFormProps {
  onSubmitPreview: (profileData: Omit<ProfileData, "mintDate">) => void
  walletAddress: string | null
  isConnected: boolean
  isCorrectChain: boolean
}

export default function ProfileForm({ onSubmitPreview, walletAddress, isConnected, isCorrectChain }: ProfileFormProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [twitter, setTwitter] = useState("")
  const [discord, setDiscord] = useState("")
  const [error, setError] = useState<string | null>(null)

  const isFormDisabled = !isConnected || !isCorrectChain || !walletAddress

  const handlePreview = (e: React.FormEvent) => {
    e.preventDefault()
    if (isFormDisabled) {
      setError("Please connect your wallet to Cedomis Testnet to create a profile.")
      return
    }
    if (!name || !email || !twitter || !discord) {
      setError("Please fill in all profile details.")
      return
    }
    onSubmitPreview({ name, email, twitter, discord, walletAddress })
  }

  return (
    <Card className="w-full max-w-md mx-auto border-black shadow-md font-serif">
      <CardHeader className="border-b border-black pb-4">
        <CardTitle className="text-2xl text-black">Create Your Profile</CardTitle>
        <CardDescription className="text-black/80">
          Enter your details and preview your unique web3 profile card.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-black">
            Name
          </Label>
          <Input
            id="name"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border-black text-black focus:ring-black focus:border-black"
            required
            disabled={isFormDisabled}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" className="text-black">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="john.doe@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border-black text-black focus:ring-black focus:border-black"
            required
            disabled={isFormDisabled}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="twitter" className="text-black">
            Twitter Username
          </Label>
          <Input
            id="twitter"
            placeholder="@johndoe"
            value={twitter}
            onChange={(e) => setTwitter(e.target.value)}
            className="border-black text-black focus:ring-black focus:border-black"
            required
            disabled={isFormDisabled}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="discord" className="text-black">
            Discord Username
          </Label>
          <Input
            id="discord"
            placeholder="johndoe#1234"
            value={discord}
            onChange={(e) => setDiscord(e.target.value)}
            className="border-black text-black focus:ring-black focus:border-black"
            required
            disabled={isFormDisabled}
          />
        </div>
        {walletAddress && isCorrectChain ? (
          <p className="text-sm text-black/70">
            Wallet Connected: {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
          </p>
        ) : (
          <p className="text-sm text-red-500">
            Please connect your wallet to the Cedomis Testnet using the button at the top of the page.
          </p>
        )}
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="space-y-2">
          <Button
            type="submit"
            onClick={handlePreview}
            disabled={isFormDisabled || !name || !email || !twitter || !discord}
            className="w-full bg-black text-white hover:bg-gray-800 border border-black font-serif"
          >
            Preview Profile Card
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
