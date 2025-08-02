"use server"

import axios from "axios"

// These environment variables are now accessed directly on the server
// and are NOT prefixed with NEXT_PUBLIC_
const PINATA_API_KEY = process.env.PINATA_API_KEY
const PINATA_SECRET_API_KEY = process.env.PINATA_SECRET_API_KEY

const pinataBaseUrl = "https://api.pinata.cloud/pinning/pinJSONToIPFS"

/**
 * Uploads JSON metadata to Pinata and returns the IPFS hash.
 * This function runs ONLY on the server.
 * @param {object} metadata The JSON object to upload.
 * @param {string} name The name for the Pinata pin.
 * @returns {Promise<string>} The IPFS hash (CID).
 */
export async function uploadJsonToPinataServer(metadata: object, name: string): Promise<string> {
  if (!PINATA_API_KEY || !PINATA_SECRET_API_KEY) {
    throw new Error("Pinata API keys are not configured on the server.")
  }

  try {
    const response = await axios.post(
      pinataBaseUrl,
      {
        pinataContent: metadata,
        pinataMetadata: {
          name: name,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET_API_KEY,
        },
      },
    )

    if (response.status === 200) {
      console.log(`Successfully uploaded ${name} to Pinata. IPFS Hash:`, response.data.IpfsHash)
      return response.data.IpfsHash
    } else {
      throw new Error(`Pinata API returned status ${response.status}: ${response.data}`)
    }
  } catch (error: any) {
    console.error(
      "Error uploading JSON to Pinata (Server Action):",
      error.response ? error.response.data : error.message,
    )
    throw new Error(`Failed to upload metadata to IPFS via server: ${error.message}`)
  }
}
