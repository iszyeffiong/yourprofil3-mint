// lib/profile-storage.ts
export interface ProfileData {
  name: string
  email: string
  twitter: string
  discord: string
  walletAddress: string
  mintDate: string // Add a timestamp for history
  tokenId?: string // Optional: Store the minted token ID
  ipfsHash?: string // Optional: Store the IPFS hash of the metadata
}

const LAST_MINTED_PROFILE_KEY = "lastMintedProfile"
const MINT_HISTORY_KEY = "mintHistory"

export function saveProfile(profile: ProfileData) {
  if (typeof window !== "undefined") {
    localStorage.setItem(LAST_MINTED_PROFILE_KEY, JSON.stringify(profile))
    const history = getMintHistory()
    localStorage.setItem(MINT_HISTORY_KEY, JSON.stringify([...history, profile]))
  }
}

export function getLastMintedProfile(): ProfileData | null {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(LAST_MINTED_PROFILE_KEY)
    return data ? JSON.parse(data) : null
  }
  return null
}

export function getMintHistory(): ProfileData[] {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(MINT_HISTORY_KEY)
    return data ? JSON.parse(data) : []
  }
  return []
}
