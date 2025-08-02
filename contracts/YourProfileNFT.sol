// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20; // Targeting Solidity 0.8.20 or newer

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract YourProfileNFT is ERC721Enumerable, Ownable {
    using Counters for Counters.Counter;
    using Strings for uint256;

    Counters.Counter private _tokenIdCounter;

    // Struct to store profile data associated with each token
    struct ProfileData {
        string name;
        string email;
        string twitter;
        string discord;
        string ipfsHash; // IPFS hash pointing to the metadata JSON
    }

    // Mapping from token ID to ProfileData
    mapping(uint256 => ProfileData) private _tokenProfiles;

    // Minting fee for each profile card
    uint256 public mintFee;

    // Base URI for token metadata (e.g., "ipfs://")
    string private _baseTokenURI;

    // Events to log important actions
    event ProfileMinted(address indexed to, uint256 indexed tokenId, string ipfsHash);
    event MintFeeUpdated(uint256 oldFee, uint256 newFee);
    event Withdraw(address indexed owner, uint256 amount);
    event BaseURIUpdated(string oldBaseURI, string newBaseURI);

    /**
     * @dev Constructor to initialize the ERC721 contract, minting fee, and owner.
     * @param name_ The name of the NFT collection.
     * @param symbol_ The symbol of the NFT collection.
     * @param initialMintFee_ The initial fee required to mint an NFT.
     * @param initialOwner_ The address that will be the initial owner of the contract.
     */
    constructor(
        string memory name_,
        string memory symbol_,
        uint256 initialMintFee_,
        address initialOwner_
    ) ERC721(name_, symbol_) Ownable(initialOwner_) {
        mintFee = initialMintFee_;
        _baseTokenURI = "ipfs://"; // Standard IPFS URI scheme
    }

    /**
     * @dev Mints a new profile NFT to the specified address.
     * Requires the sender to pay the `mintFee`.
     * @param to The address to mint the NFT to.
     * @param _ipfsHash The IPFS hash of the metadata JSON for this profile.
     * @return newTokenId The ID of the newly minted token.
     */
    function mint(address to, string memory _ipfsHash) public payable returns (uint256) {
        require(msg.value >= mintFee, "YourProfileNFT: Insufficient mint fee");

        _tokenIdCounter.increment();
        uint256 newTokenId = _tokenIdCounter.current();

        _safeMint(to, newTokenId);

        // Store the IPFS hash for the token's metadata
        _tokenProfiles[newTokenId] = ProfileData({
            name: "", // These fields are typically populated by parsing IPFS metadata off-chain
            email: "",
            twitter: "",
            discord: "",
            ipfsHash: _ipfsHash
        });

        emit ProfileMinted(to, newTokenId, _ipfsHash);

        return newTokenId;
    }

    /**
     * @dev Burns a token and cleans up its associated profile data.
     * Can only be called by the token owner or approved address.
     * @param tokenId The ID of the token to burn.
     */
    function burn(uint256 tokenId) public {
        // Replace _isApprovedOrOwner with manual checks
        require(
            ownerOf(tokenId) == _msgSender() || 
            getApproved(tokenId) == _msgSender() || 
            isApprovedForAll(ownerOf(tokenId), _msgSender()),
            "YourProfileNFT: caller is not owner nor approved"
        );
        
        // Clean up profile data before burning
        delete _tokenProfiles[tokenId];
        
        _burn(tokenId);
    }

    /**
     * @dev Allows the contract owner to change the minting price.
     * @param newMintFee The new minting fee.
     */
    function setMintFee(uint256 newMintFee) public onlyOwner {
        emit MintFeeUpdated(mintFee, newMintFee);
        mintFee = newMintFee;
    }

    /**
     * @dev Allows the contract owner to withdraw the accumulated funds from minting.
     * Requires there to be funds in the contract.
     */
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "YourProfileNFT: No funds to withdraw");
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "YourProfileNFT: Withdrawal failed");
        emit Withdraw(owner(), balance);
    }

    /**
     * @dev Returns the current total number of profile cards minted.
     */
    function getCurrentTokenId() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev See {IERC721Metadata-tokenURI}.
     * This function returns the IPFS URI for the token metadata.
     * It overrides the `tokenURI` function from ERC721.
     */
    function tokenURI(uint256 tokenId) public view override(ERC721) returns (string memory) {
        // Check if token exists (ownerOf will revert if the tokenId does not exist)
        ownerOf(tokenId);

        string memory ipfsHash = _tokenProfiles[tokenId].ipfsHash;
        return string(abi.encodePacked(_baseTokenURI, ipfsHash));
    }

    /**
     * @dev Allows the contract owner to update the base URI for token metadata.
     * This is useful if you change your IPFS gateway or structure.
     * @param newBaseURI The new base URI (e.g., "ipfs://").
     */
    function setBaseURI(string memory newBaseURI) public onlyOwner {
        emit BaseURIUpdated(_baseTokenURI, newBaseURI);
        _baseTokenURI = newBaseURI;
    }

    /**
     * @dev See {ERC165-supportsInterface}.
     * This function is overridden from ERC721Enumerable to correctly report supported interfaces.
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    /**
     * @dev Returns the profile data for a given token ID.
     * @param tokenId The ID of the token to get profile data for.
     * @return The ProfileData struct containing the token's profile information.
     */
    function getProfileData(uint256 tokenId) public view returns (ProfileData memory) {
        // Replace _exists with ownerOf check (ownerOf reverts for non-existent tokens)
        ownerOf(tokenId); // This will revert if token doesn't exist
        return _tokenProfiles[tokenId];
    }
}
