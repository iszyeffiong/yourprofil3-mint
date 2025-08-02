"use client"

import { useState, useEffect, useCallback } from "react"
import { ethers } from "ethers"

const WALLET_ADDRESS_KEY = "connectedWalletAddress"
const cedomisTestnetChainId = 23401 // Cedomis Testnet Chain ID
const cedomisTestnetChainIdHex = `0x${cedomisTestnetChainId.toString(16)}` // Hexadecimal Chain ID

interface WalletStatus {
  walletAddress: string | null
  isConnected: boolean // True if any wallet is connected
  isCorrectChain: boolean // True if connected wallet is on Cedomis Testnet
  loading: boolean
  error: string | null
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
}

export function useWalletStatus(): WalletStatus {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isCorrectChain, setIsCorrectChain] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkWalletAndNetwork = useCallback(async () => {
    if (typeof window.ethereum === "undefined") {
      setError("MetaMask or a compatible wallet is not installed.")
      setIsConnected(false)
      setIsCorrectChain(false)
      setWalletAddress(null)
      return
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.listAccounts()
      const network = await provider.getNetwork()

      const currentAddress = accounts.length > 0 ? accounts[0].address : null
      const currentChainId = network.chainId

      const connected = currentAddress !== null
      const correctChain = currentChainId === BigInt(cedomisTestnetChainId)

      setIsConnected(connected)
      setIsCorrectChain(correctChain)

      if (connected && correctChain) {
        setWalletAddress(currentAddress)
        localStorage.setItem(WALLET_ADDRESS_KEY, currentAddress)
        setError(null) // Clear any previous errors
      } else {
        setWalletAddress(null)
        localStorage.removeItem(WALLET_ADDRESS_KEY)
        if (connected && !correctChain) {
          setError(
            `Connected to wrong network (Chain ID: ${currentChainId}). Please switch to Cedomis Testnet (Chain ID: ${cedomisTestnetChainId}).`,
          )
        } else if (!connected) {
          setError("Wallet not connected.")
        }
      }
      console.log("Wallet status checked:", {
        connected,
        correctChain,
        currentAddress,
        currentChainId: currentChainId.toString(),
      })
    } catch (err: any) {
      // Catch errors during initial check, e.g., if wallet is locked or not responding
      if (err.code === 4001 || err.code === "ACTION_REJECTED") {
        setError("User rejected wallet connection.")
        console.error("User rejected wallet check:", err)
      } else {
        console.error("Error checking wallet and network:", err)
        setError(err.message || "Failed to check wallet status.")
      }
      setIsConnected(false)
      setIsCorrectChain(false)
      setWalletAddress(null)
    }
  }, [])

  useEffect(() => {
    checkWalletAndNetwork()

    if (typeof window.ethereum !== "undefined") {
      const handleAccountsChanged = (accounts: string[]) => {
        console.log("Accounts changed event:", accounts)
        checkWalletAndNetwork() // Re-check status on account change
      }

      const handleChainChanged = (chainId: string) => {
        console.log("Chain changed event:", chainId)
        checkWalletAndNetwork() // Re-check status on chain change
      }

      window.ethereum.on("accountsChanged", handleAccountsChanged)
      window.ethereum.on("chainChanged", handleChainChanged)

      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [checkWalletAndNetwork])

  const connectWallet = useCallback(async () => {
    setLoading(true)
    setError(null)
    console.log("Attempting to connect wallet...")
    try {
      if (typeof window.ethereum !== "undefined") {
        const provider = new ethers.BrowserProvider(window.ethereum)

        // Request accounts
        console.log("Requesting accounts...")
        const accounts = await provider.send("eth_requestAccounts", [])
        const connectedAddress = accounts[0]
        console.log("Accounts received:", accounts)

        const network = await provider.getNetwork()
        console.log("Current network chainId:", network.chainId.toString(), "Expected:", cedomisTestnetChainId)

        if (network.chainId !== BigInt(cedomisTestnetChainId)) {
          console.log("Wrong network detected. Attempting to switch...")
          try {
            // Try to switch to Cedomis Testnet
            await window.ethereum.request({
              method: "wallet_switchEthereumChain",
              params: [{ chainId: cedomisTestnetChainIdHex }],
            })
            console.log("Switch request sent. Relying on chainChanged event for state update.")
            // The chainChanged event listener will trigger checkWalletAndNetwork
          } catch (switchError: any) {
            console.error("Error during network switch:", switchError)
            if (switchError.code === 4902) {
              console.log("Cedomis Testnet not found in wallet. Attempting to add network...")
              try {
                // Try to add Cedomis Testnet
                await window.ethereum.request({
                  method: "wallet_addEthereumChain",
                  params: [
                    {
                      chainId: cedomisTestnetChainIdHex,
                      chainName: "Cedomis Testnet",
                      rpcUrls: ["https://subnets.avax.network/cedomisevm/testnet/rpc"],
                      nativeCurrency: {
                        name: "Cedomis",
                        symbol: "TCEDO",
                        decimals: 18,
                      },
                      blockExplorerUrls: ["https://subnets-test.avax.network/cedomisevm"],
                    },
                  ],
                })
                console.log("Add network request sent. Relying on chainChanged event for state update.")
                // After adding, try to switch again (this will trigger chainChanged again)
                await window.ethereum.request({
                  method: "wallet_switchEthereumChain",
                  params: [{ chainId: cedomisTestnetChainIdHex }],
                })
              } catch (addError: any) {
                if (addError.code === 4001 || addError.code === "ACTION_REJECTED") {
                  setError("User rejected wallet connection or network addition.")
                  console.error("User rejected adding Cedomis Testnet:", addError)
                } else {
                  setError(addError.message || "Failed to add Cedomis Testnet. Please add it manually.")
                  console.error("Error adding Cedomis Testnet:", addError)
                }
                setLoading(false)
                return
              }
            } else if (switchError.code === 4001 || switchError.code === "ACTION_REJECTED") {
              setError("User rejected wallet connection or network switch.")
              console.error("User rejected network switch:", switchError)
              setLoading(false)
              return
            } else {
              setError(switchError.message || "Failed to switch to Cedomis Testnet.")
              console.error("Error switching network:", switchError)
              setLoading(false)
              return
            }
          }
        } else {
          console.log("Already on Cedomis Testnet. Updating state directly.")
          // If already on correct chain, update state immediately
          setWalletAddress(connectedAddress)
          setIsConnected(true)
          setIsCorrectChain(true)
          localStorage.setItem(WALLET_ADDRESS_KEY, connectedAddress)
          setError(null)
        }
      } else {
        setError("MetaMask or a compatible wallet is not installed.")
        console.error("MetaMask is not installed!")
      }
    } catch (err: any) {
      // Catch errors from initial eth_requestAccounts or other general connection issues
      if (err.code === 4001 || err.code === "ACTION_REJECTED") {
        setError("User rejected wallet connection.")
        console.error("User rejected initial wallet connection:", err)
      } else {
        setError(err.message || "Failed to connect wallet.")
        console.error("Error connecting wallet:", err)
      }
    } finally {
      setLoading(false)
    }
  }, [checkWalletAndNetwork])

  const disconnectWallet = useCallback(() => {
    setWalletAddress(null)
    setIsConnected(false)
    setIsCorrectChain(false)
    localStorage.removeItem(WALLET_ADDRESS_KEY)
    setError(null) // Clear any errors on disconnect
    console.log("Wallet disconnected.")
  }, [])

  return {
    walletAddress,
    isConnected,
    isCorrectChain,
    loading,
    error,
    connectWallet,
    disconnectWallet,
  }
}
