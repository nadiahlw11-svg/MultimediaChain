const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [curator] = await hre.ethers.getSigners();
  const deployed = require("../../frontend/src/contracts/MultimediaChain.json");
  const contract = await hre.ethers.getContractAt("MultimediaChain", deployed.address, curator);

  console.log("Menghubungkan ke kontrak di:", deployed.address);

  // Baca submissions.json jika ada
  const subsPath = path.join(__dirname, "..", "..", "backend", "submissions.json");
  if (!fs.existsSync(subsPath)) {
    console.log("File submissions.json tidak ditemukan.");
    return;
  }

  const submissions = JSON.parse(fs.readFileSync(subsPath, "utf-8"));
  const approved = submissions.filter((s) => s.status === "approved");

  console.log(`Ditemukan ${approved.length} karya disetujui di submissions.json.`);

  for (const sub of approved) {
    try {
      const recipient = sub.creator_wallet && sub.creator_wallet.startsWith("0x") ? sub.creator_wallet : curator.address;
      const artworkId = hre.ethers.id(sub.image_cid || sub.id);
      const isUsed = await contract.artworkIdUsed(artworkId);
      if (isUsed) {
        console.log(`Karya "${sub.title}" (ID ${sub.id}) sudah terdaftar di contract. Melewati...`);
        continue;
      }

      console.log(`Mencetak token untuk "${sub.title}" ke ${recipient}...`);
      const tx = await contract.mintArtwork(recipient, artworkId, sub.token_uri || `ipfs://${sub.image_cid}`);
      const receipt = await tx.wait();
      console.log(`-> Berhasil dicetak! Tx: ${receipt.hash}`);
    } catch (err) {
      console.warn(`Gagal mencetak ${sub.title}:`, err.message);
    }
  }

  console.log("Sinkronisasi selesai.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
