const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Memulai proses deployment kontrak MultimediaChain...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Akun deployer (Kurator/Admin):", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Saldo akun deployer:", hre.ethers.formatEther(balance), "ETH");

  const MultimediaChain = await hre.ethers.getContractFactory("MultimediaChain");
  const contract = await MultimediaChain.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("\n==================================================");
  console.log("Kontrak MultimediaChain BERHASIL di-deploy!");
  console.log("Alamat Kontrak:", contractAddress);
  console.log("==================================================\n");

  const artifact = await hre.artifacts.readArtifact("MultimediaChain");

  // Ekspor artefak (alamat + ABI) ke frontend/src/contracts/MultimediaChain.json
  const frontendContractsDir = path.join(
    __dirname,
    "..",
    "..",
    "frontend",
    "src",
    "contracts"
  );

  fs.mkdirSync(frontendContractsDir, { recursive: true });

  const deployedData = {
    address: contractAddress,
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    abi: artifact.abi,
  };

  const outputPath = path.join(frontendContractsDir, "MultimediaChain.json");
  fs.writeFileSync(outputPath, JSON.stringify(deployedData, null, 2));
  console.log("File artefak kontrak berhasil disimpan ke:", outputPath);

  // Simpan juga salinan di blockchain/ untuk referensi
  fs.writeFileSync(
    path.join(__dirname, "..", "deployedAddress.json"),
    JSON.stringify(deployedData, null, 2)
  );
}

main().catch((error) => {
  console.error("Gagal melakukan deployment:", error);
  process.exit(1);
});
