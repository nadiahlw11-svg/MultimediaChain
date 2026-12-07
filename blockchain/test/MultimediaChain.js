const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("MultimediaChain Smart Contract Tests", function () {
  async function deployFixture() {
    const [admin, curator2, user1, user2] = await ethers.getSigners();
    const c = await ethers.deployContract("MultimediaChain");
    await c.waitForDeployment();

    const art1 = ethers.id("karya-senja-mahakam-001");
    const art2 = ethers.id("karya-rusa-neon-002");
    const art3 = ethers.id("karya-festival-musik-003");

    return { c, admin, curator2, user1, user2, art1, art2, art3 };
  }

  it("1. Memiliki nama dan simbol token yang benar", async () => {
    const { c } = await loadFixture(deployFixture);
    expect(await c.name()).to.equal("MultimediaChain");
    expect(await c.symbol()).to.equal("MMC");
  });

  it("2. Deployer secara otomatis menjadi Admin dan Kurator", async () => {
    const { c, admin } = await loadFixture(deployFixture);
    const curatorRole = await c.CURATOR_ROLE();
    const adminRole = await c.DEFAULT_ADMIN_ROLE();
    expect(await c.hasRole(curatorRole, admin.address)).to.equal(true);
    expect(await c.hasRole(adminRole, admin.address)).to.equal(true);
  });

  it("3. Kurator berwenang dapat melakukan minting dan pemilik token tercatat benar", async () => {
    const { c, user1, art1 } = await loadFixture(deployFixture);
    await c.mintArtwork(user1.address, art1, "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi");
    expect(await c.ownerOf(1)).to.equal(user1.address);
  });

  it("4. tokenURI tersimpan dengan benar sesuai masukan IPFS CID", async () => {
    const { c, user1, art1 } = await loadFixture(deployFixture);
    const expectedUri = "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";
    await c.mintArtwork(user1.address, art1, expectedUri);
    expect(await c.tokenURI(1)).to.equal(expectedUri);
  });

  it("5. Minting berhasil memancarkan event ArtworkMinted dengan parameter lengkap", async () => {
    const { c, user1, art1 } = await loadFixture(deployFixture);
    const uri = "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";
    await expect(c.mintArtwork(user1.address, art1, uri))
      .to.emit(c, "ArtworkMinted")
      .withArgs(1, art1, user1.address, uri);
  });

  it("6. Token ID bertambah secara berurutan untuk setiap karya yang diterbitkan", async () => {
    const { c, user1, art1, art2 } = await loadFixture(deployFixture);
    await c.mintArtwork(user1.address, art1, "ipfs://cid-1");
    await c.mintArtwork(user1.address, art2, "ipfs://cid-2");

    expect(await c.ownerOf(1)).to.equal(user1.address);
    expect(await c.ownerOf(2)).to.equal(user1.address);
    expect(await c.balanceOf(user1.address)).to.equal(2);
  });

  it("7. Penolakan akses: Pengguna non-kurator ditolak saat mencoba melakukan minting", async () => {
    const { c, user1, art1 } = await loadFixture(deployFixture);
    await expect(
      c.connect(user1).mintArtwork(user1.address, art1, "ipfs://cid-fake")
    ).to.be.revertedWithCustomError(c, "AccessControlUnauthorizedAccount");
  });

  it("8. Pencegahan duplikasi: Karya dengan ID (artworkId) yang sama ditolak", async () => {
    const { c, user1, user2, art1 } = await loadFixture(deployFixture);
    await c.mintArtwork(user1.address, art1, "ipfs://cid-asli");

    await expect(
      c.mintArtwork(user2.address, art1, "ipfs://cid-duplikat")
    ).to.be.revertedWith("Artwork ID already used");
  });

  it("9. Admin dapat menambahkan kurator baru yang kemudian dapat menerbitkan NFT", async () => {
    const { c, curator2, user1, art1 } = await loadFixture(deployFixture);
    const role = await c.CURATOR_ROLE();
    await c.grantRole(role, curator2.address);

    await c.connect(curator2).mintArtwork(user1.address, art1, "ipfs://cid-curator2");
    expect(await c.ownerOf(1)).to.equal(user1.address);
  });

  it("10. Kurator yang dicabut perannya tidak dapat lagi menerbitkan NFT", async () => {
    const { c, curator2, user1, art1 } = await loadFixture(deployFixture);
    const role = await c.CURATOR_ROLE();
    await c.grantRole(role, curator2.address);
    await c.revokeRole(role, curator2.address);

    await expect(
      c.connect(curator2).mintArtwork(user1.address, art1, "ipfs://cid-revoked")
    ).to.be.revertedWithCustomError(c, "AccessControlUnauthorizedAccount");
  });

  it("11. Pengguna non-admin ditolak saat mencoba memberikan peran kurator", async () => {
    const { c, user1, user2 } = await loadFixture(deployFixture);
    const role = await c.CURATOR_ROLE();
    await expect(
      c.connect(user1).grantRole(role, user2.address)
    ).to.be.revertedWithCustomError(c, "AccessControlUnauthorizedAccount");
  });

  it("12. Pemilik sah dapat mentransfer NFT ke pengguna lain", async () => {
    const { c, user1, user2, art1 } = await loadFixture(deployFixture);
    await c.mintArtwork(user1.address, art1, "ipfs://cid-transfer");
    await c.connect(user1).transferFrom(user1.address, user2.address, 1);
    expect(await c.ownerOf(1)).to.equal(user2.address);
  });

  it("13. Transfer NFT oleh pihak tidak berwenang ditolak", async () => {
    const { c, user1, user2, art1 } = await loadFixture(deployFixture);
    await c.mintArtwork(user1.address, art1, "ipfs://cid-unauthorized");
    await expect(
      c.connect(user2).transferFrom(user1.address, user2.address, 1)
    ).to.be.revertedWithCustomError(c, "ERC721InsufficientApproval");
  });

  it("14. Operator atau pihak yang disetujui (approved) dapat mentransfer NFT", async () => {
    const { c, user1, user2, art1 } = await loadFixture(deployFixture);
    await c.mintArtwork(user1.address, art1, "ipfs://cid-approved");
    await c.connect(user1).approve(user2.address, 1);
    await c.connect(user2).transferFrom(user1.address, user2.address, 1);
    expect(await c.ownerOf(1)).to.equal(user2.address);
  });

  it("15. Mendukung antarmuka ERC-721 dan AccessControl melalui supportsInterface", async () => {
    const { c } = await loadFixture(deployFixture);
    // ERC-721 interface ID: 0x80ac58cd, AccessControl interface ID: 0x7965db0b
    expect(await c.supportsInterface("0x80ac58cd")).to.equal(true);
    expect(await c.supportsInterface("0x7965db0b")).to.equal(true);
  });

  it("16. Mengakses tokenURI dari token ID yang belum ada ditolak", async () => {
    const { c } = await loadFixture(deployFixture);
    await expect(c.tokenURI(999)).to.be.revertedWithCustomError(
      c,
      "ERC721NonexistentToken"
    );
  });

  it("17. Pengujian gas: Mencatat konsumsi gas untuk transaksi minting dan transfer", async () => {
    const { c, user1, user2, art1 } = await loadFixture(deployFixture);
    const txMint = await c.mintArtwork(user1.address, art1, "ipfs://cid-gas-test");
    const receiptMint = await txMint.wait();

    const txTransfer = await c.connect(user1).transferFrom(user1.address, user2.address, 1);
    const receiptTransfer = await txTransfer.wait();

    console.log("   -> Gas Digunakan untuk Minting:", receiptMint.gasUsed.toString());
    console.log("   -> Gas Digunakan untuk Transfer:", receiptTransfer.gasUsed.toString());

    expect(receiptMint.gasUsed).to.be.gt(0n);
    expect(receiptTransfer.gasUsed).to.be.gt(0n);
  });
});
