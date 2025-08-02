import axios from "axios"

// Hardcoding the provided Pinata API keys
const PINATA_API_KEY = "f03e4f9e5879401012c6"
const PINATA_SECRET_API_KEY = "7d3b86131068f4db6c5759c0c8e4a450cb73af49bb8c7c6aaaf82902a329a21f"

const pinataBaseUrl = "https://api.pinata.cloud/pinning/pinJSONToIPFS"

/**
 * Uploads JSON metadata to Pinata and returns the IPFS hash.
 * @param {object} metadata The JSON object to upload.
 * @param {string} name The name for the Pinata pin.
 * @returns {Promise<string>} The IPFS hash (CID).
 */
async function uploadJsonToPinata(metadata, name) {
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
      console.log(`Successfully uploaded ${name} to Pinata.`)
      console.log("IPFS Hash (CID):", response.data.IpfsHash)
      return response.data.IpfsHash
    } else {
      throw new Error(`Pinata API returned status ${response.status}: ${response.data}`)
    }
  } catch (error) {
    console.error("Error uploading JSON to Pinata:", error.response ? error.response.data : error.message)
    throw error
  }
}

// Example Usage:
async function main() {
  const profileMetadata = {
    name: "John Doe's Profile Card",
    description: "A unique web3 profile card minted on YourProfile.",
    image: "ipfs://QmTgQ123... (placeholder for your actual image CID)", // Replace with your actual image IPFS CID
    attributes: [
      {
        trait_type: "Full Name",
        value: "John Doe",
      },
      {
        trait_type: "Email",
        value: "john.doe@example.com",
      },
      {
        trait_type: "Twitter",
        value: "@johndoe",
      },
      {
        trait_type: "Discord",
        value: "johndoe#1234",
      },
      {
        trait_type: "Wallet Address",
        value: "0x123... (user's wallet address)",
      },
    ],
  }

  try {
    const ipfsHash = await uploadJsonToPinata(profileMetadata, "John Doe Profile Metadata")
    console.log(`You can view your metadata at: https://gateway.pinata.cloud/ipfs/${ipfsHash}`)
    // This ipfsHash is what you would pass to your smart contract's mint function
  } catch (error) {
    console.error("Failed to upload profile metadata.")
  }
}

main()
