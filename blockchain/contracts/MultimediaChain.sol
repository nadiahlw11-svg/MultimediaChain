// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title MultimediaChain
 * @dev Smart Contract ERC-721 untuk Galeri Karya Multimedia Digital
 * Dilengkapi kontrol akses kurator (CURATOR_ROLE) dan pencegahan duplikasi karya.
 */
contract MultimediaChain is ERC721URIStorage, AccessControl {
    bytes32 public constant CURATOR_ROLE = keccak256("CURATOR_ROLE");
    uint256 private _nextTokenId = 1;

    // Pencatat ID karya unik (keccak256 dari CID IPFS gambar)
    mapping(bytes32 => bool) public artworkIdUsed;

    // Event dipancarkan setiap kali karya baru berhasil di-mint
    event ArtworkMinted(
        uint256 indexed tokenId,
        bytes32 indexed artworkId,
        address indexed to,
        string uri
    );

    constructor() ERC721("MultimediaChain", "MMC") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(CURATOR_ROLE, msg.sender);
    }

    /**
     * @notice Menerbitkan NFT karya multimedia baru
     * @dev Hanya akun dengan peran CURATOR_ROLE yang dapat memanggil fungsi ini
     * @param to Alamat dompet penerima NFT
     * @param artworkId Hash unik karya (CID IPFS)
     * @param uri URI metadata karya di IPFS (ipfs://...)
     */
    function mintArtwork(
        address to,
        bytes32 artworkId,
        string calldata uri
    ) external onlyRole(CURATOR_ROLE) returns (uint256) {
        require(!artworkIdUsed[artworkId], "Artwork ID already used");
        require(to != address(0), "Cannot mint to zero address");

        artworkIdUsed[artworkId] = true;
        uint256 tokenId = _nextTokenId++;

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        emit ArtworkMinted(tokenId, artworkId, to, uri);
        return tokenId;
    }

    /**
     * @notice Memeriksa apakah kontrak mendukung antarmuka tertentu
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
