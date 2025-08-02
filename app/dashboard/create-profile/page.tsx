"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import ProfileForm from "@/components/profile-form"
import ProfileCardNFT from "@/components/profile-card-nft"
import { saveProfile, type ProfileData } from "@/lib/profile-storage"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { ethers } from "ethers"
import WalletConnectButton from "@/components/wallet-connect-button"
import { CONTRACT_ABI, getMintFee, mintProfileNFT } from "@/lib/contract-interactions"
import { uploadJsonToPinataServer } from "@/app/actions/pinata"
import { useWalletStatus } from "@/hooks/use-wallet-status"

export default function CreateProfilePage() {
  const [previewData, setPreviewData] = useState<Omit<ProfileData, "mintDate"> | null>(null)
  const [isMinting, setIsMinting] = useState(false)
  const [mintError, setMintError] = useState<string | null>(null)
  const [transactionHash, setTransactionHash] = useState<string | null>(null)
  const [mintFee, setLocalMintFee] = useState<bigint | null>(null)
  const [mintFeeLoading, setMintFeeLoading] = useState(false) // New state for mint fee loading
  const router = useRouter()

  const { walletAddress, isConnected, isCorrectChain, error: walletError } = useWalletStatus()

  useEffect(() => {
    const fetchMintFee = async () => {
      if (isCorrectChain && walletAddress && typeof window.ethereum !== "undefined") {
        setMintFeeLoading(true) // Start loading
        setMintError(null) // Clear previous mint fee errors
        try {
          const provider = new ethers.BrowserProvider(window.ethereum)
          const fee = await getMintFee(provider)
          setLocalMintFee(fee)
          console.log("Mint Fee fetched:", ethers.formatEther(fee), "TCEDO")
        } catch (error: any) {
          console.error("Error getting mint fee:", error)
          setLocalMintFee(null)
          setMintError(
            error.message || "Failed to fetch mint fee. Please ensure wallet is connected and on Cedomis Testnet.",
          )
        } finally {
          setMintFeeLoading(false) // End loading
        }
      } else {
        setLocalMintFee(null)
        setMintFeeLoading(false)
        // Only clear mintError if it's related to wallet/chain, not a general minting error
        if (!isConnected || !isCorrectChain) {
          setMintError(null)
        }
      }
    }
    fetchMintFee()
  }, [isCorrectChain, walletAddress, isConnected]) // Dependencies for re-fetching mint fee

  const handleSubmitForPreview = (profileData: Omit<ProfileData, "mintDate">) => {
    setPreviewData(profileData)
    setMintError(null) // Clear previous errors
    setTransactionHash(null) // Clear previous transaction hash
  }

  const handleConfirmMint = async () => {
    console.log("Attempting to confirm mint...")
    console.log("Current previewData:", previewData)
    console.log("Current walletAddress:", walletAddress)
    console.log("Current mintFee:", mintFee)
    console.log("Current isCorrectChain:", isCorrectChain)

    if (!previewData || !walletAddress || mintFee === null || !isCorrectChain) {
      setMintError("Missing profile data, wallet connection, or mint fee. Ensure you are connected to Cedomis Testnet.")
      return
    }

    setIsMinting(true)
    setMintError(null)
    setTransactionHash(null)

    try {
      // 1. Prepare metadata for IPFS
      const metadata = {
        name: `${previewData.name}'s YourProfile NFT`,
        description: "A unique web3 profile card minted on YourProfile.",
        image: "ipfs://QmTgQ123... (placeholder for your actual image CID)",
        attributes: [
          { trait_type: "Full Name", value: previewData.name },
          { trait_type: "Email", value: previewData.email },
          { trait_type: "Twitter", value: previewData.twitter },
          { trait_type: "Discord", value: previewData.discord },
          { trait_type: "Wallet Address", value: previewData.walletAddress },
        ],
      }

      // 2. Upload metadata to Pinata using the Server Action
      const ipfsHash = await uploadJsonToPinataServer(metadata, `${previewData.name} Profile Metadata`)
      console.log("Metadata uploaded to IPFS:", ipfsHash)

      // 3. Get signer from connected wallet
      if (typeof window.ethereum === "undefined") {
        throw new Error("MetaMask or a compatible wallet is not installed.")
      }
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()

      if (!signer) {
        throw new Error("Ethers signer not available. Please ensure your wallet is connected and unlocked.")
      }
      console.log("Signer obtained:", signer.address)

      // 4. Call the smart contract's mint function
      console.log("Attempting to mint NFT...")
      const tx = await mintProfileNFT(signer, walletAddress, ipfsHash, mintFee)
      console.log("Transaction object received:", tx)

      if (!tx) {
        throw new Error("Mint transaction object is undefined. Minting failed before transaction was sent.")
      }

      setTransactionHash(tx.hash)
      console.log("Transaction sent:", tx.hash)

      // 5. Wait for the transaction to be mined
      const receipt = await tx.wait()
      console.log("Transaction confirmed:", receipt)

      // 6. Extract token ID from event (assuming ProfileMinted event is emitted)
      let mintedTokenId: string | undefined
      if (receipt && receipt.logs) {
        const contractInterface = new ethers.Interface(CONTRACT_ABI)
        for (const log of receipt.logs) {
          try {
            const parsedLog = contractInterface.parseLog(log)
            if (parsedLog && parsedLog.name === "ProfileMinted") {
              mintedTokenId = parsedLog.args.tokenId.toString()
              break
            }
          } catch (parseError) {
            // Ignore logs that don't match our contract's events
            console.warn("Could not parse log:", log, parseError)
          }
        }
      }

      // 7. Save profile data locally with mint details
      const newProfile: ProfileData = {
        ...previewData,
        mintDate: new Date().toISOString(),
        tokenId: mintedTokenId,
        ipfsHash: ipfsHash,
      }
      saveProfile(newProfile)

      alert(`Profile NFT minted successfully! Token ID: ${mintedTokenId || "N/A"}. Transaction: ${tx.hash}`)
      setPreviewData(null)
      router.push("/dashboard/my-profile")
    } catch (err: any) {
      console.error("Minting failed:", err)
      setMintError(err.message || "Failed to mint profile card. Please check your wallet and try again.")
    } finally {
      setIsMinting(false)
    }
  }

  const handleEditProfile = () => {
    setPreviewData(null)
    setMintError(null)
    setTransactionHash(null)
  }

  // Disable mint button if minting, no wallet, no mint fee, or not on correct chain, or mint fee is still loading
  const isMintButtonDisabled = isMinting || !walletAddress || mintFee === null || !isCorrectChain || mintFeeLoading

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
      <h1 className="text-3xl sm:text-4xl font-bold mb-8 font-serif text-black text-center">
        {previewData ? "Preview Your Profile" : "Create Your Profile"}
      </h1>
      {previewData ? (
        <div className="flex flex-col items-center gap-6">
          <ProfileCardNFT {...previewData} />
          {mintFeeLoading ? (
            <p className="text-sm text-black/70 font-serif">Loading mint fee...</p>
          ) : mintFee !== null && isCorrectChain ? (
            <p className="text-sm text-black/70 font-serif">Mint Fee: {ethers.formatEther(mintFee)} TCEDO</p>
          ) : (
            <p className="text-sm text-red-500 font-serif">
              {walletError || mintError || "Connect to Cedomis Testnet to see mint fee."}
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Button
              onClick={handleConfirmMint}
              disabled={isMintButtonDisabled}
              className="bg-black text-white hover:bg-gray-800 border border-black font-serif px-6 py-3 w-full sm:w-auto"
            >
              {isMinting ? "Minting..." : "Confirm & Mint Profile Card"}
            </Button>
            <Button
              onClick={handleEditProfile}
              variant="outline"
              disabled={isMinting}
              className="border-black text-black hover:bg-gray-100 font-serif px-6 py-3 bg-transparent w-full sm:w-auto"
            >
              Edit Profile
            </Button>
          </div>
          {mintError && <p className="text-red-500 text-sm mt-4 text-center">{mintError}</p>}
          {transactionHash && (
            <p className="text-green-600 text-sm mt-4 text-center">
              Transaction sent! View on Cedomis Testnet Explorer:{" "}
              <a
                href={`https://subnets-test.avax.network/cedomisevm/tx/${transactionHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {transactionHash.substring(0, 6)}...{transactionHash.substring(transactionHash.length - 4)}
              </a>
            </p>
          )}
        </div>
      ) : (
        <ProfileForm
          onSubmitPreview={handleSubmitForPreview}
          walletAddress={walletAddress}
          isConnected={isConnected}
          isCorrectChain={isCorrectChain}
        />
      )}
    </main>
  )
}
