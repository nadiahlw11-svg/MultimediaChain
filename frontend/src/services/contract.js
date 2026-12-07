import { Contract, JsonRpcProvider, id } from "ethers";
import deployed from "../contracts/MultimediaChain.json";
import { mockArtworks } from "../data/mockArtworks.js";
import { getSubmissions, API_BASE } from "./api.js";

const DYNAMIC_HOST = typeof window !== "undefined" ? window.location.hostname : "127.0.0.1";
const ENV_RPC = import.meta.env.VITE_RPC_URL;
const isLocalRpcEnv = ENV_RPC && (ENV_RPC.includes("localhost") || ENV_RPC.includes("127.0.0.1"));
export const RPC_URL =
  ENV_RPC && !(isLocalRpcEnv && DYNAMIC_HOST !== "localhost" && DYNAMIC_HOST !== "127.0.0.1")
    ? ENV_RPC
    : `http://${DYNAMIC_HOST}:8545`;
const PINATA_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

/**
 * Mengubah protokol ipfs:// menjadi URL HTTP gateway yang dapat dibuka browser
 */
export function ipfsToHttp(uri) {
  if (!uri) return "";
  if (uri.startsWith("http://") || uri.startsWith("https://") || uri.startsWith("data:")) {
    return uri;
  }
  const cidPath = uri.replace("ipfs://", "");
  // Prioritaskan gateway lokal backend jika ada
  return `${API_BASE}/ipfs/${cidPath}`;
}

/**
 * Mendapatkan instance provider read-only
 */
function getReadProvider() {
  return new JsonRpcProvider(RPC_URL);
}

/**
 * Membaca instance kontrak pintar
 */
export function getReadOnlyContract() {
  return new Contract(deployed.address, deployed.abi, getReadProvider());
}

/**
 * Memeriksa apakah alamat akun memiliki peran CURATOR_ROLE
 */
export async function isCurator(address) {
  if (!address) return false;
  try {
    const contract = getReadOnlyContract();
    const curatorRole = await contract.CURATOR_ROLE();
    return await contract.hasRole(curatorRole, address);
  } catch (err) {
    console.warn("Gagal membaca role dari RPC node (mungkin node lokal belum aktif):", err.message);
    // Jika deployer bawaan akun 0 Hardhat, kita anggap kurator
    return address.toLowerCase() === deployed.deployer.toLowerCase();
  }
}

/**
 * Melakukan transaksi minting karya NFT ke blockchain
 */
export async function mintArtwork({ signer, to, imageCid, tokenURI }) {
  if (!signer) throw new Error("Signer wallet belum terhubung.");

  const contract = new Contract(deployed.address, deployed.abi, signer);
  const artworkId = id(imageCid); // Hash keccak256 unik dari CID gambar

  console.log("Mengirim transaksi mintArtwork...", { to, artworkId, tokenURI });
  const tx = await contract.mintArtwork(to, artworkId, tokenURI);
  console.log("Transaksi terkirim, menunggu konfirmasi blok... Hash:", tx.hash);

  const receipt = await tx.wait();
  console.log("Transaksi terkonfirmasi! Blok:", receipt.blockNumber);

  // Ambil data event ArtworkMinted dari logs
  let tokenId = "1";
  for (const log of receipt.logs) {
    try {
      const parsed = contract.interface.parseLog(log);
      if (parsed && parsed.name === "ArtworkMinted") {
        tokenId = parsed.args.tokenId.toString();
        break;
      }
    } catch {
      // Lewati log yang tidak cocok
    }
  }

  return {
    success: true,
    txHash: receipt.hash,
    tokenId,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : "0",
  };
}

/**
 * Memuat seluruh karya NFT dari smart contract dan pengajuan terkurasi di backend
 */
export async function loadArtworks() {
  let onChainArtworks = [];

  // 1. Ambil event dari smart contract blockchain jika node terhubung
  try {
    const contract = getReadOnlyContract();
    const filter = contract.filters.ArtworkMinted();
    const events = await contract.queryFilter(filter, 0, "latest");

    if (events && events.length > 0) {
      onChainArtworks = await Promise.all(
        events.map(async (ev) => {
          const tokenId = ev.args.tokenId.toString();
          const uri = ev.args.uri;
          let owner = ev.args.to;

          try {
            owner = await contract.ownerOf(tokenId);
          } catch {
            // Tetap gunakan ev.args.to
          }

          let metadata = {
            name: `Karya Seni Digital #${tokenId}`,
            description: "Karya multimedia terdaftar di blockchain MultimediaChain.",
            image: "",
            attributes: [],
          };

          try {
            const httpUrl = ipfsToHttp(uri);
            const res = await fetch(httpUrl, { signal: AbortSignal.timeout(3000) });
            if (res.ok) {
              metadata = await res.json();
            }
          } catch (fetchErr) {
            console.warn(`Gagal memuat metadata IPFS untuk token #${tokenId}:`, fetchErr.message);
          }

          const categoryTrait = metadata.attributes?.find(
            (a) => a.trait_type?.toLowerCase() === "kategori" || a.trait_type?.toLowerCase() === "category"
          );
          const rawCategory = categoryTrait ? categoryTrait.value : (metadata.category || "Ilustrasi");
          let category = "Ilustrasi";
          const catLower = String(rawCategory).trim().toLowerCase();
          if (catLower.includes("foto")) {
            category = "Fotografi";
          } else if (catLower.includes("post")) {
            category = "Poster";
          } else {
            category = "Ilustrasi";
          }

          const creatorTrait = metadata.attributes?.find(
            (a) => a.trait_type?.toLowerCase() === "kreator" || a.trait_type?.toLowerCase() === "creator"
          );
          const creatorName = creatorTrait ? creatorTrait.value : (metadata.creator || "Kreator Komunitas");

          return {
            uniqueId: `chain-${tokenId}`,
            tokenId: Number(tokenId),
            title: metadata.name || `Karya #${tokenId}`,
            description: metadata.description || "",
            category: category,
            creatorName: creatorName,
            image: ipfsToHttp(metadata.image) || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
            owner,
            creator: ev.args.to,
            tokenURI: uri,
            txHash: ev.transactionHash,
            createdAt: new Date().toISOString(),
            isLiveOnChain: true,
          };
        })
      );
    }
  } catch (err) {
    console.warn("RPC smart contract belum siap atau offline:", err.message);
  }

  // 2. Ambil seluruh karya yang sudah disahkan kurator dari database pengajuan backend
  let approvedFromBackend = [];
  try {
    const subs = await getSubmissions();
    const approvedSubs = subs.filter((s) => s.status === "approved" && s.token_id);

    approvedFromBackend = approvedSubs.map((sub) => {
      let category = "Ilustrasi";
      const catLower = String(sub.category || "").trim().toLowerCase();
      if (catLower.includes("foto")) {
        category = "Fotografi";
      } else if (catLower.includes("post")) {
        category = "Poster";
      } else {
        category = "Ilustrasi";
      }

      return {
        uniqueId: `sub-${sub.id || sub.token_id}`,
        tokenId: Number(sub.token_id),
        title: sub.title || `Karya #${sub.token_id}`,
        description: sub.description || "",
        category: category,
        creatorName: sub.creator || "Kreator Komunitas",
        image: sub.image_cid
          ? ipfsToHttp(sub.image_cid)
          : (sub.image_url ? `${API_BASE}${sub.image_url}` : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80"),
        owner: sub.creator_wallet || "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
        creator: sub.creator_wallet || "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
        tokenURI: sub.token_uri || `ipfs://${sub.image_cid}`,
        txHash: sub.tx_hash,
        createdAt: sub.curated_at || sub.submitted_at || new Date().toISOString(),
        isLiveOnChain: true,
      };
    });
  } catch (backendErr) {
    console.warn("Gagal memuat karya terkurasi dari backend:", backendErr.message);
  }

  // 3. Gabungkan karya on-chain dan approved backend berdasarkan tokenURI (hindari tabrakan tokenId lama vs baru)
  const backendByUri = new Map();
  for (const item of approvedFromBackend) {
    if (item.tokenURI) {
      backendByUri.set(item.tokenURI, item);
    }
  }

  const seenUris = new Set();
  const seenImages = new Set();
  const liveArtworks = [];

  // Prioritaskan data resmi dari smart contract on-chain
  for (const chainItem of onChainArtworks) {
    const matchingSub = chainItem.tokenURI ? backendByUri.get(chainItem.tokenURI) : null;
    const mergedItem = {
      ...chainItem,
      createdAt: matchingSub?.createdAt || chainItem.createdAt,
    };
    liveArtworks.push(mergedItem);
    if (mergedItem.tokenURI) seenUris.add(mergedItem.tokenURI);
    if (mergedItem.image) seenImages.add(mergedItem.image);
  }

  // Tambahkan karya terkurasi dari backend hanya jika belum ada di on-chain (mis. saat node lokal baru di-restart)
  for (const subItem of approvedFromBackend) {
    if (subItem.tokenURI && seenUris.has(subItem.tokenURI)) continue;
    if (subItem.image && seenImages.has(subItem.image)) continue;

    liveArtworks.push(subItem);
    if (subItem.tokenURI) seenUris.add(subItem.tokenURI);
    if (subItem.image) seenImages.add(subItem.image);
  }

  // Urutkan dari token terbaru ke terlama
  liveArtworks.sort((a, b) => b.tokenId - a.tokenId);

  // 4. Sertakan karya kurasi mock jika tokenId belum ada di liveArtworks
  const existingTokenIds = new Set(liveArtworks.map((a) => a.tokenId));
  const uniqueMocks = mockArtworks
    .filter((mock) => !existingTokenIds.has(mock.tokenId))
    .map((mock) => ({
      ...mock,
      uniqueId: `mock-${mock.tokenId}`,
      isLiveOnChain: false,
    }));

  return [...liveArtworks, ...uniqueMocks];
}
