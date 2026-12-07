import React, { useState, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import UploadPage from "./pages/UploadPage.jsx";
import SubmitPage from "./pages/SubmitPage.jsx";
import CurationPage from "./pages/CurationPage.jsx";
import NFTDetailPage from "./pages/NFTDetailPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import { connectWallet, ensureHardhatNetwork } from "./services/wallet.js";
import { isCurator } from "./services/contract.js";

export default function App() {
  const [wallet, setWallet] = useState(null);
  const navigate = useNavigate();

  // Fungsi menghubungkan dompet (Connect Wallet)
  const handleConnectWallet = async () => {
    try {
      const conn = await connectWallet();
      const curatorStatus = await isCurator(conn.address);
      const walletData = { ...conn, isCurator: curatorStatus };
      setWallet(walletData);
      sessionStorage.setItem("wallet_connected", "true");
      await ensureHardhatNetwork();

      // Alihkan otomatis ke halaman sesuai peran dompet:
      if (curatorStatus) {
        navigate("/curate");
      } else {
        navigate("/submit");
      }
    } catch (err) {
      console.error("Gagal menghubungkan wallet:", err);
      alert(err.message || "Gagal menghubungkan MetaMask.");
    }
  };

  // Fungsi memutuskan dompet (Disconnect -> kembali ke keadaan kosongan)
  const handleDisconnectWallet = () => {
    sessionStorage.removeItem("wallet_connected");
    setWallet(null);
    navigate("/");
  };

  // Dengarkan perubahan akun & chain di MetaMask
  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      // Hanya hubungkan jika user sebelumnya sudah memilih connect di sesi ini
      const checkSessionConnection = async () => {
        const isSessionConnected = sessionStorage.getItem("wallet_connected") === "true";
        if (isSessionConnected) {
          try {
            const accounts = await window.ethereum.request({ method: "eth_accounts" });
            if (accounts && accounts.length > 0) {
              const conn = await connectWallet();
              const curatorStatus = await isCurator(conn.address);
              setWallet({ ...conn, isCurator: curatorStatus });
            } else {
              sessionStorage.removeItem("wallet_connected");
              setWallet(null);
            }
          } catch (e) {
            console.warn("Koneksi sesi MetaMask:", e);
          }
        }
      };
      checkSessionConnection();

      // Tangani jika user mengganti akun di ekstensi MetaMask
      const handleAccounts = async (accounts) => {
        if (accounts.length > 0) {
          try {
            const conn = await connectWallet();
            const curatorStatus = await isCurator(conn.address);
            setWallet({ ...conn, isCurator: curatorStatus });
            sessionStorage.setItem("wallet_connected", "true");

            // Otomatis arahkan sesuai peran akun baru:
            if (curatorStatus) {
              navigate("/curate");
            } else {
              navigate("/submit");
            }
          } catch {
            // Lewati
          }
        } else {
          sessionStorage.removeItem("wallet_connected");
          setWallet(null);
          navigate("/");
        }
      };

      const handleChain = () => {
        window.location.reload();
      };

      window.ethereum.on("accountsChanged", handleAccounts);
      window.ethereum.on("chainChanged", handleChain);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener("accountsChanged", handleAccounts);
          window.ethereum.removeListener("chainChanged", handleChain);
        }
      };
    }
  }, [navigate]);

  return (
    <div className="app-root">
      <Navbar
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
        onDisconnectWallet={handleDisconnectWallet}
      />

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={<GalleryPage wallet={wallet} onConnectWallet={handleConnectWallet} />}
          />
          <Route path="/submit" element={<SubmitPage wallet={wallet} />} />
          <Route
            path="/curate"
            element={<CurationPage wallet={wallet} onConnectWallet={handleConnectWallet} />}
          />
          <Route
            path="/upload"
            element={<CurationPage wallet={wallet} onConnectWallet={handleConnectWallet} />}
          />
          <Route path="/nft/:tokenId" element={<NFTDetailPage wallet={wallet} />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </main>

      <footer className="footer-root">
        <div className="footer-container">
          <div className="footer-brand">
            <span className="footer-logo">Multimedia<span className="text-gradient">Chain</span></span>
            <p className="footer-desc">
              Proyek Akhir Terpadu Kecerdasan Buatan & Teknologi Blockchain &bull; Politeknik Negeri Samarinda 2026.
            </p>
          </div>
          <div className="footer-meta">
            <span className="footer-badge">ERC-721 URI Storage</span>
            <span className="footer-badge">MobileNetV2 Transfer Learning</span>
            <span className="footer-badge">IPFS Decentralized Storage</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
