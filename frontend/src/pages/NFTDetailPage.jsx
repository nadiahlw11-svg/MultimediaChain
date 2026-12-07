import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { loadArtworks, ipfsToHttp, getReadOnlyContract } from "../services/contract.js";
import { truncateAddress, truncateHash } from "../services/wallet.js";
import {
  ArrowLeft,
  ShieldCheck,
  Tag,
  ExternalLink,
  Copy,
  CheckCircle2,
  Database,
  Send,
  Sparkles,
  Layers,
  Calendar,
  AlertCircle,
} from "lucide-react";

export default function NFTDetailPage({ wallet }) {
  const { tokenId } = useParams();
  const [art, setArt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState("");

  // State Transfer NFT
  const [transferTo, setTransferTo] = useState("");
  const [transferring, setTransferring] = useState(false);
  const [transferSuccess, setTransferSuccess] = useState("");
  const [transferError, setTransferError] = useState("");

  useEffect(() => {
    async function fetchDetail() {
      try {
        const all = await loadArtworks();
        const found = all.find((item) => String(item.tokenId) === String(tokenId));
        setArt(found || null);
      } catch (err) {
        console.error("Gagal memuat detail karya:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [tokenId]);

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const handleTransferNFT = async (e) => {
    e.preventDefault();
    setTransferError("");
    setTransferSuccess("");

    if (!wallet || !wallet.signer) {
      setTransferError("Hubungkan dompet MetaMask terlebih dahulu untuk mentransfer NFT.");
      return;
    }

    if (!transferTo || !transferTo.startsWith("0x") || transferTo.length !== 42) {
      setTransferError("Alamat penerima tidak valid (harus diawali 0x dan 42 karakter).");
      return;
    }

    setTransferring(true);
    try {
      const contract = getReadOnlyContract().connect(wallet.signer);
      const tx = await contract.transferFrom(wallet.address, transferTo, tokenId);
      const receipt = await tx.wait();

      setTransferSuccess(`NFT #${tokenId} berhasil ditransfer! TxHash: ${receipt.hash}`);
      // Perbarui tampilan pemilik
      setArt((prev) => ({ ...prev, owner: transferTo }));
      setTransferTo("");
    } catch (err) {
      console.error("Transfer error:", err);
      let msg = err.message || "Gagal mentransfer NFT.";
      if (err.message && err.message.includes("ERC721InsufficientApproval")) {
        msg = "Penolakan: Anda bukan pemilik NFT ini atau belum disetujui.";
      }
      setTransferError(msg);
    } finally {
      setTransferring(false);
    }
  };

  if (loading) {
    return (
      <div className="detail-loading-box">
        <div className="spinner-glow"></div>
        <p>Mengambil metadata NFT dari Smart Contract & IPFS...</p>
      </div>
    );
  }

  if (!art) {
    return (
      <div className="detail-not-found">
        <h2>Karya Tidak Ditemukan</h2>
        <p>NFT dengan Token ID #{tokenId} belum terdaftar pada smart contract MultimediaChain.</p>
        <Link to="/" className="btn-back-gallery">
          <ArrowLeft size={18} />
          <span>Kembali ke Galeri</span>
        </Link>
      </div>
    );
  }

  const isCurrentOwner =
    wallet?.address && art?.owner && wallet.address.toLowerCase() === art.owner.toLowerCase();

  return (
    <div className="nft-detail-container">
      {/* Tombol Kembali */}
      <div className="detail-navigation-bar">
        <Link to="/" className="btn-back-nav">
          <ArrowLeft size={18} />
          <span>Kembali ke Galeri</span>
        </Link>
        <span className="chain-status-badge">
          <span className="network-dot-live"></span>
          Hardhat Localhost (Chain ID: 31337)
        </span>
      </div>

      <div className="nft-detail-grid">
        {/* Kolom Kiri: Tampilan Karya Besar */}
        <div className="detail-media-column">
          <div className="detail-image-card">
            <img
              src={art.image}
              alt={art.title}
              className="detail-main-image"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80";
              }}
            />
            <div className="detail-image-badge-row">
              <span className="category-detail-chip">
                <Tag size={14} />
                <span>{art.category}</span>
              </span>
              <span className="erc721-verified-chip">
                <ShieldCheck size={14} />
                <span>Terverifikasi ERC-721</span>
              </span>
            </div>
          </div>

          {/* Quick Info Box */}
          <div className="quick-info-box">
            <div className="info-row">
              <span className="info-title">Status Sertifikasi</span>
              <span className="info-val verified">
                <CheckCircle2 size={15} /> Asli & Unik (Anti-Duplikasi)
              </span>
            </div>
            <div className="info-row">
              <span className="info-title">Penyimpanan Media</span>
              <span className="info-val">InterPlanetary File System (IPFS)</span>
            </div>
            <div className="info-row">
              <span className="info-title">Ekstraksi Fitur Visual</span>
              <span className="info-val">MobileNetV2 Transfer Learning</span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Rincian Metadata & Blockchain */}
        <div className="detail-info-column">
          <div className="detail-header-block">
            <div className="token-id-header">
              <span className="badge-glow">Token ID #{art.tokenId}</span>
              {art.confidence && (
                <span className="confidence-pill">
                  Skor Kesesuaian: {(art.confidence * 100).toFixed(0)}%
                </span>
              )}
            </div>
            <h1 className="detail-title">{art.title}</h1>
            <div className="detail-creator-subtitle">
              <span>Diciptakan oleh: </span>
              <strong className="text-gradient">{art.creatorName || "Kreator Komunitas"}</strong>
            </div>
            <p className="detail-description">{art.description}</p>
          </div>

          {/* Sifat Karakteristik (Attributes / Traits) */}
          <div className="traits-section">
            <h3 className="section-label">
              <Layers size={16} /> Atribut & Properti NFT
            </h3>
            <div className="traits-grid">
              <div className="trait-card highlight-kreator">
                <span className="trait-type">Kreator / Seniman</span>
                <span className="trait-value font-bold text-indigo-600">{art.creatorName || "Kreator Komunitas"}</span>
              </div>
              <div className="trait-card">
                <span className="trait-type">Kategori Karya</span>
                <span className="trait-value">{art.category}</span>
              </div>
              <div className="trait-card">
                <span className="trait-type">Standar Token</span>
                <span className="trait-value">ERC-721</span>
              </div>
              <div className="trait-card">
                <span className="trait-type">Akses Kurator</span>
                <span className="trait-value">CURATOR_ROLE</span>
              </div>
              <div className="trait-card">
                <span className="trait-type">Penyimpanan</span>
                <span className="trait-value">IPFS Desentral</span>
              </div>
            </div>
          </div>

          {/* Informasi Kepemilikan & Kontrak */}
          <div className="blockchain-meta-section">
            <h3 className="section-label">
              <ShieldCheck size={16} /> Verifikasi Blockchain & IPFS
            </h3>

            <div className="meta-list">
              {/* Pemilik */}
              <div className="meta-item-box">
                <div className="meta-item-labels">
                  <span className="meta-item-title">Pemilik NFT Saat Ini</span>
                  <span className="meta-item-val mono">{art.owner}</span>
                </div>
                <button
                  onClick={() => copyToClipboard(art.owner, "owner")}
                  className="btn-copy-meta"
                  title="Salin Alamat"
                >
                  {copiedField === "owner" ? <CheckCircle2 size={16} className="text-emerald" /> : <Copy size={16} />}
                </button>
              </div>

              {/* Token URI */}
              <div className="meta-item-box">
                <div className="meta-item-labels">
                  <span className="meta-item-title">Token URI (IPFS)</span>
                  <span className="meta-item-val mono">{art.tokenURI || `ipfs://${art.imageCid}`}</span>
                </div>
                <button
                  onClick={() => copyToClipboard(art.tokenURI || art.imageCid, "tokenURI")}
                  className="btn-copy-meta"
                  title="Salin URI"
                >
                  {copiedField === "tokenURI" ? <CheckCircle2 size={16} className="text-emerald" /> : <Copy size={16} />}
                </button>
              </div>

              {/* Hash Transaksi */}
              {art.txHash && (
                <div className="meta-item-box">
                  <div className="meta-item-labels">
                    <span className="meta-item-title">Hash Transaksi (TxHash)</span>
                    <span className="meta-item-val mono">{art.txHash}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(art.txHash, "txHash")}
                    className="btn-copy-meta"
                    title="Salin Hash"
                  >
                    {copiedField === "txHash" ? <CheckCircle2 size={16} className="text-emerald" /> : <Copy size={16} />}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Fitur Transfer NFT (Uji Skenario 12 & 13) */}
          <div className="transfer-nft-card">
            <div className="transfer-header">
              <Send size={18} className="text-indigo-400" />
              <h4>Uji Transfer Kepemilikan NFT</h4>
            </div>
            <p className="transfer-desc">
              Pindahkan kepemilikan token NFT #{art.tokenId} ke alamat akun lain menggunakan fungsi{" "}
              <code>transferFrom()</code> pada smart contract.
            </p>

            {transferSuccess && (
              <div className="alert-banner-success">
                <CheckCircle2 size={18} />
                <span>{transferSuccess}</span>
              </div>
            )}
            {transferError && (
              <div className="alert-banner-error">
                <AlertCircle size={18} />
                <span>{transferError}</span>
              </div>
            )}

            <form onSubmit={handleTransferNFT} className="transfer-form">
              <input
                type="text"
                placeholder="Masukkan alamat penerima (0x...)"
                value={transferTo}
                onChange={(e) => setTransferTo(e.target.value)}
                className="styled-input mono"
              />
              <button
                type="submit"
                disabled={transferring || !transferTo}
                className="btn-submit-transfer"
              >
                {transferring ? "Memproses Transfer..." : "Transfer NFT"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
