import { BrowserProvider, JsonRpcProvider, formatEther } from "ethers";
import { RPC_URL } from "./contract.js";

export const HARDHAT_CHAIN_ID = "0x7a69"; // 31337 dalam hex
export const HARDHAT_CHAIN_PARAMS = {
  chainId: HARDHAT_CHAIN_ID,
  chainName: "Hardhat Localhost",
  nativeCurrency: {
    name: "Ethereum",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: [RPC_URL],
  blockExplorerUrls: null,
};

/**
 * Menghubungkan dompet MetaMask ke aplikasi MultimediaChain
 */
export async function connectWallet() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error(
      "MetaMask belum terdeteksi. Silakan pasang ekstensi MetaMask di browser Chrome/Brave/Edge Anda untuk melanjutkan."
    );
  }

  try {
    const provider = new BrowserProvider(window.ethereum);
    // Minta izin akun
    const accounts = await provider.send("eth_requestAccounts", []);
    if (!accounts || accounts.length === 0) {
      throw new Error("Tidak ada akun MetaMask yang dipilih.");
    }

    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    let chainId = 31337;
    try {
      const network = await provider.getNetwork();
      chainId = Number(network.chainId);
    } catch {
      // Abaikan jika MetaMask belum tersambung ke RPC lokal
    }

    let balance = "0.0000";
    try {
      const balanceWei = await provider.getBalance(address);
      balance = parseFloat(formatEther(balanceWei)).toFixed(4);
    } catch {
      // Fallback baca saldo langsung dari RPC node host (berguna saat teman akses via Wi-Fi LAN)
      try {
        const readProv = new JsonRpcProvider(RPC_URL);
        const balanceWei = await readProv.getBalance(address);
        balance = parseFloat(formatEther(balanceWei)).toFixed(4);
      } catch {
        balance = "0.0000";
      }
    }

    return {
      provider,
      signer,
      address,
      chainId,
      balance,
    };
  } catch (error) {
    if (error.code === 4001) {
      throw new Error("Koneksi dibatalkan oleh pengguna di MetaMask.");
    }
    throw error;
  }
}

/**
 * Mengalihkan atau menambahkan jaringan Hardhat Localhost ke MetaMask
 */
export async function ensureHardhatNetwork() {
  if (!window.ethereum) return false;

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: HARDHAT_CHAIN_ID }],
    });
    return true;
  } catch (switchError) {
    // Kode error 4902: Jaringan belum ada di MetaMask, jadi tambahkan
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [HARDHAT_CHAIN_PARAMS],
        });
        return true;
      } catch (addError) {
        console.error("Gagal menambahkan jaringan Hardhat:", addError);
        return false;
      }
    }
    console.error("Gagal beralih jaringan:", switchError);
    return false;
  }
}

/**
 * Mempersingkat tampilan alamat dompet (misal: 0xf39F...2266)
 */
export function truncateAddress(addr) {
  if (!addr) return "";
  return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
}

/**
 * Mempersingkat tampilan Hash Transaksi
 */
export function truncateHash(hash) {
  if (!hash) return "";
  return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
}
