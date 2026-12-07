import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  API_BASE,
  getSubmissions,
  approveSubmission,
  rejectSubmission,
  publishToIpfs,
} from "../services/api.js";
import { isCurator, mintArtwork, ipfsToHttp } from "../services/contract.js";
import { connectWallet, truncateAddress } from "../services/wallet.js";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ExternalLink,
  Layers,
  FileText,
  AlertCircle,
  RefreshCw,
  Tag,
  ArrowRight,
  User,
  Send,
  Lock,
} from "lucide-react";

const CATEGORIES = ["Fotografi", "Ilustrasi", "Poster"];

export default function CurationPage({ wallet, onConnectWallet }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState("pending");
  const [isCuratorUser, setIsCuratorUser] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // State Aksi Kurasi per Item
  const [mintingId, setMintingId] = useState(null);
  const [mintStatusText, setMintStatusText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Edit inline pada saat kurasi
  const [editableSubmissions, setEditableSubmissions] = useState({});

  const fetchSubmissionsData = async () => {
    setRefreshing(true);
    try {
      const data = await getSubmissions();
      setSubmissions(data);

      // Inisialisasi state edit
      const initialEdits = {};
      data.forEach((s) => {
        initialEdits[s.id] = {
          category: s.category || "Ilustrasi",
          description: s.description || "",
        };
      });
      setEditableSubmissions(initialEdits);
    } catch (err) {
      console.error("Gagal memuat antrean kurasi:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSubmissionsData();
  }, []);

  // Periksa peran kurator saat wallet berubah
  useEffect(() => {
    async function checkRole() {
      if (wallet && wallet.address) {
        try {
          const curator = await isCurator(wallet.address);
          setIsCuratorUser(curator);
        } catch {
          setIsCuratorUser(false);
        }
      } else {
        setIsCuratorUser(false);
      }
    }
    checkRole();
  }, [wallet]);

  const handleEditChange = (id, field, value) => {
    setEditableSubmissions((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  // Handler Terbitkan NFT oleh Kurator
  const handleApproveAndMint = async (sub) => {
    setErrorMessage("");
    setSuccessMessage("");
    setMintingId(sub.id);
    setMintStatusText("1/4 Menghubungkan dompet MetaMask...");

    try {
      let activeWallet = wallet;
      if (!activeWallet || !activeWallet.signer) {
        activeWallet = await connectWallet();
        if (onConnectWallet) onConnectWallet(activeWallet);
      }

      setMintStatusText("2/4 Memverifikasi CURATOR_ROLE...");
      const curatorStatus = await isCurator(activeWallet.address);
      if (!curatorStatus) {
        throw new Error(
          "Akses Ditolak: Hanya akun dengan peran Kurator (CURATOR_ROLE) yang berwenang menerbitkan NFT."
        );
      }

      const currentEdit = editableSubmissions[sub.id] || {
        category: sub.category,
        description: sub.description,
      };

      // Tentukan alamat penerima (Jika kreator mencantumkan dompetnya, kirim langsung ke kreator!)
      const recipientAddress =
        sub.creator_wallet && sub.creator_wallet.startsWith("0x") && sub.creator_wallet.length === 42
          ? sub.creator_wallet
          : activeWallet.address;

      setMintStatusText("3/4 Mengunggah metadata kurasi ke IPFS...");
      // Ambil file gambar dari storage IPFS lokal
      const imageResponse = await fetch(`${API_BASE}/ipfs/${sub.image_cid}`);
      const imageBlob = await imageResponse.blob();
      const imageFile = new File([imageBlob], sub.filename || "artwork.png", {
        type: imageBlob.type || "image/png",
      });

      const ipfsData = await publishToIpfs({
        file: imageFile,
        title: sub.title,
        creator: sub.creator,
        description: currentEdit.description,
        category: currentEdit.category,
      });

      setMintStatusText("4/4 Menandatangani transaksi minting di MetaMask...");
      const mintTx = await mintArtwork({
        signer: activeWallet.signer,
        to: recipientAddress,
        imageCid: ipfsData.imageCid,
        tokenURI: ipfsData.tokenURI,
      });

      // Simpan status approved di backend
      await approveSubmission(sub.id, {
        tokenId: mintTx.tokenId,
        txHash: mintTx.txHash,
        tokenURI: ipfsData.tokenURI,
        curatorAddress: activeWallet.address,
      });

      setSuccessMessage(
        `Berhasil! NFT #${mintTx.tokenId} "${sub.title}" resmi diterbitkan ke blockchain. Penerima: ${truncateAddress(recipientAddress)}`
      );
      await fetchSubmissionsData();
    } catch (err) {
      console.error("Gagal menyetujui karya:", err);
      let msg = err.message || "Gagal menerbitkan NFT.";
      if (err.message && err.message.includes("Artwork ID already used")) {
        msg = "Pencegahan Duplikasi: Karya dengan gambar ini sudah pernah diterbitkan di smart contract!";
      } else if (err.message && err.message.toLowerCase().includes("nonce")) {
        msg =
          "Riwayat transaksi MetaMask belum tersinkron dengan Hardhat yang baru di-restart. Buka MetaMask → Settings → Developer tools (atau Advanced) → Clear activity and nonce data, lalu coba terbitkan lagi.";
      } else if (err.code === 4001) {
        msg = "Transaksi dibatalkan di MetaMask.";
      }
      setErrorMessage(msg);
    } finally {
      setMintingId(null);
      setMintStatusText("");
    }
  };

  // Handler Tolak Pengajuan
  const handleReject = async (subId) => {
    const reason = prompt("Masukkan alasan penolakan karya (opsional):", "Karya belum memenuhi standar resolusi atau kesesuaian kategori.");
    if (reason === null) return;

    try {
      await rejectSubmission(subId, reason);
      setSuccessMessage("Pengajuan karya berhasil ditolak.");
      await fetchSubmissionsData();
    } catch (err) {
      setErrorMessage(err.message || "Gagal menolak pengajuan.");
    }
  };

  const filteredSubs = submissions.filter((s) => {
    if (filterTab === "all") return true;
    return s.status === filterTab;
  });

  const countPending = submissions.filter((s) => s.status === "pending").length;
  const countApproved = submissions.filter((s) => s.status === "approved").length;
  const countRejected = submissions.filter((s) => s.status === "rejected").length;

  return (
    <div className="curation-page-wrapper">
      {/* Header Halaman */}
      <div className="upload-page-header">
        <span className="badge-glow">
          <ShieldCheck size={14} /> Langkah 4 hingga 7 Alur Sistem
        </span>
        <h1>Meja Kurasi Galeri Digital</h1>
        <p>
          Tinjau karya yang diajukan para kreator, lakukan validasi <strong>Human-in-the-Loop</strong>{" "}
          pada kategori AI dan deskripsi, lalu terbitkan secara abadi sebagai token NFT resmi ERC-721.
        </p>
      </div>

      {/* Banner Informasi Akun Kurator */}
      <div className="curator-status-banner">
        <div className="curator-badge-col">
          <div className="shield-icon-circle">
            <ShieldCheck size={22} className={isCuratorUser ? "text-emerald" : "text-amber-400"} />
          </div>
          <div>
            <h4 className="curator-banner-title">
              {wallet && wallet.address
                ? `Akun Dompet: ${truncateAddress(wallet.address)}`
                : "Dompet Belum Terhubung"}
            </h4>
            <p className="curator-banner-desc">
              {isCuratorUser
                ? "Peran Terverifikasi: CURATOR_ROLE aktif. Anda berwenang mengesahkan dan menerbitkan NFT."
                : "Untuk menerbitkan NFT, hubungkan dompet dengan peran Kurator (Akun #0 Hardhat: 0xf39F...2266)."}
            </p>
          </div>
        </div>

        {!wallet ? (
          <button onClick={onConnectWallet} className="btn-connect-curator">
            Hubungkan MetaMask
          </button>
        ) : !isCuratorUser ? (
          <div className="curator-switch-hint">
            <span>Beralih ke Akun #0 di MetaMask</span>
          </div>
        ) : (
          <span className="badge-curator-active">Kurator Siap</span>
        )}
      </div>

      {errorMessage && (
        <div className="alert-banner-error mb-6">
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="alert-banner-success mb-6">
          <CheckCircle2 size={20} className="text-emerald" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Jika Akun Bukan Kurator: Tampilkan Proteksi Hak Akses */}
      {!isCuratorUser ? (
        <div className="panel-card text-center" style={{ maxWidth: "680px", margin: "20px auto 40px", padding: "48px 32px" }}>
          <div className="shield-icon-circle" style={{ width: "64px", height: "64px", margin: "0 auto 16px", background: "#fef3c7", borderColor: "#fde68a" }}>
            <ShieldCheck size={32} style={{ color: "#d97706" }} />
          </div>
          <span className="curator-switch-hint inline-block mb-3" style={{ background: "#fef3c7", color: "#b45309" }}>
            Akses Khusus Kurator Galeri
          </span>
          <h2 style={{ fontSize: "1.6rem", fontWeight: "800", color: "#0f172a", marginBottom: "12px" }}>
            Meja Kurasi Hanya Dapat Diakses oleh Akun Kurator
          </h2>
          <p style={{ color: "#475569", lineHeight: "1.6", maxWidth: "540px", margin: "0 auto 28px" }}>
            {wallet && wallet.address
              ? `Akun Anda (${truncateAddress(wallet.address)}) terdeteksi sebagai akun Kreator/Publik dan tidak memiliki wewenang CURATOR_ROLE. Halaman ini khusus untuk kurasi dan pencetakan NFT resmi.`
              : "Anda belum menghubungkan dompet MetaMask Kurator. Halaman ini membutuhkan akun kurator terdaftar (Akun #0 Hardhat: 0xf39F...2266)."}
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
            <Link to="/submit" className="btn-hero-primary">
              <Send size={18} />
              <span>Kirim Karya Baru (Kreator) &rarr;</span>
            </Link>
            {!wallet ? (
              <button onClick={onConnectWallet} className="btn-hero-secondary">
                Hubungkan MetaMask
              </button>
            ) : (
              <Link to="/" className="btn-hero-secondary">
                Buka Galeri Utama
              </Link>
            )}
          </div>
          <p style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "24px" }}>
            💡 <em>Jika Anda adalah kurator galeri, silakan beralih ke Akun #0 (0xf39Fd6...2266) di ekstensi MetaMask Anda.</em>
          </p>
        </div>
      ) : (
        <>
          {/* Kontrol Tab Antrean */}
          <div className="curation-toolbar">
        <div className="category-pill-group">
          <button
            onClick={() => setFilterTab("pending")}
            className={`category-pill-btn ${filterTab === "pending" ? "active" : ""}`}
          >
            <Clock size={15} />
            <span>Menunggu Kurasi</span>
            <span className="category-count-badge">{countPending}</span>
          </button>
          <button
            onClick={() => setFilterTab("approved")}
            className={`category-pill-btn ${filterTab === "approved" ? "active" : ""}`}
          >
            <CheckCircle2 size={15} />
            <span>Sudah Diterbitkan (On-Chain)</span>
            <span className="category-count-badge">{countApproved}</span>
          </button>
          <button
            onClick={() => setFilterTab("rejected")}
            className={`category-pill-btn ${filterTab === "rejected" ? "active" : ""}`}
          >
            <XCircle size={15} />
            <span>Ditolak</span>
            <span className="category-count-badge">{countRejected}</span>
          </button>
        </div>

        <button onClick={fetchSubmissionsData} className="btn-refresh-queue" disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? "spin-animate" : ""} />
          <span>Segarkan Antrean</span>
        </button>
      </div>

      {/* Daftar Kartu Antrean Kurasi */}
      {loading ? (
        <div className="gallery-loading-state">
          <div className="spinner-glow"></div>
          <p>Mengambil data pengajuan karya dari server...</p>
        </div>
      ) : filteredSubs.length === 0 ? (
        <div className="gallery-empty-state">
          <div className="empty-icon-box">
            <CheckCircle2 size={36} />
          </div>
          <h3>Tidak Ada Antrean Karya</h3>
          <p>
            {filterTab === "pending"
              ? "Semua karya yang diajukan kreator telah selesai dikurasi. Menunggu pengajuan karya baru dari seniman/mahasiswa."
              : "Belum ada riwayat karya pada status ini."}
          </p>
          <div className="hero-cta-group mt-4">
            <button onClick={fetchSubmissionsData} className="btn-hero-secondary">
              <RefreshCw size={16} />
              <span>Segarkan Antrean</span>
            </button>
            <Link to="/" className="btn-hero-primary">
              <span>Buka Galeri Karya &rarr;</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="curation-cards-list">
          {filteredSubs.map((sub) => {
            const edit = editableSubmissions[sub.id] || {
              category: sub.category,
              description: sub.description,
            };
            const isProcessing = mintingId === sub.id;

            return (
              <article key={sub.id} className={`curation-item-card ${sub.status}`}>
                {/* Gambar Pratinjau */}
                <div className="curation-media-thumb">
                  <img
                    src={`${API_BASE}${sub.image_url}`}
                    alt={sub.title}
                    onError={(e) => {
                      e.target.src =
                        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80";
                    }}
                  />
                  <span className="curation-status-pill">{sub.status.toUpperCase()}</span>
                </div>

                {/* Rincian Karya & Form Penyesuaian Kurator */}
                <div className="curation-body">
                  <div className="curation-top-row">
                    <div>
                      <h3 className="curation-title">{sub.title}</h3>
                      <div className="curation-meta-line">
                        <span className="meta-creator">
                          <User size={13} className="inline mr-1" />
                          Kreator: <strong>{sub.creator}</strong>
                        </span>
                        {sub.creator_wallet && (
                          <span className="meta-wallet mono" title="Alamat dompet penerima NFT">
                            Wallet: {truncateAddress(sub.creator_wallet)}
                          </span>
                        )}
                        <span className="meta-time">
                          {new Date(sub.submitted_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>

                    {sub.token_id && (
                      <Link to={`/nft/${sub.token_id}`} className="badge-token-link">
                        <span>Token #{sub.token_id}</span>
                        <ExternalLink size={13} />
                      </Link>
                    )}
                  </div>

                  {/* Catatan Kreator */}
                  {sub.creator_info && (
                    <div className="curation-creator-note">
                      <span className="note-label">Catatan Kreator:</span>
                      <p className="note-text">"{sub.creator_info}"</p>
                    </div>
                  )}

                  {/* Form Kurasi (Hanya bisa diedit jika pending) */}
                  <div className="curation-form-grid">
                    <div className="curation-field">
                      <label>
                        Kategori Terverifikasi Kurator:
                        <span className="label-sub">(Dapat disesuaikan jika AI salah tebak)</span>
                      </label>
                      {sub.status === "pending" ? (
                        <select
                          value={edit.category}
                          onChange={(e) => handleEditChange(sub.id, "category", e.target.value)}
                          className="styled-select"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="static-val-chip">{sub.category}</div>
                      )}
                    </div>

                    <div className="curation-field full">
                      <label>Draf Deskripsi NFT:</label>
                      {sub.status === "pending" ? (
                        <textarea
                          rows={2}
                          value={edit.description}
                          onChange={(e) => handleEditChange(sub.id, "description", e.target.value)}
                          className="styled-textarea"
                        />
                      ) : (
                        <p className="static-desc">{sub.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Tombol Aksi Kurator */}
                  {sub.status === "pending" && (
                    <div className="curation-actions-row">
                      <div className="curation-action-buttons">
                        <button
                          onClick={() => handleApproveAndMint(sub)}
                          disabled={isProcessing}
                          className="btn-approve-mint"
                        >
                          <ShieldCheck size={18} />
                          <span>
                            {isProcessing
                              ? mintStatusText || "Memproses..."
                              : "Setujui & Terbitkan NFT (Minting)"}
                          </span>
                        </button>
                        <button
                          onClick={() => handleReject(sub.id)}
                          disabled={isProcessing}
                          className="btn-reject-sub"
                        >
                          <XCircle size={18} />
                          <span>Tolak</span>
                        </button>
                      </div>

                      <span className="curator-hint-text">
                        Penerima NFT:{" "}
                        <strong>
                          {sub.creator_wallet
                            ? `Dompet Kreator (${truncateAddress(sub.creator_wallet)})`
                            : "Dompet Kurator (Bawaan)"}
                        </strong>
                      </span>
                    </div>
                  )}

                  {sub.status === "approved" && (
                    <div className="curation-approved-footer">
                      <span className="approved-badge">
                        <CheckCircle2 size={16} /> Resmi Diterbitkan di Blockchain
                      </span>
                      {sub.tx_hash && (
                        <span className="tx-hash-badge mono">
                          TxHash: {sub.tx_hash.slice(0, 16)}...
                        </span>
                      )}
                    </div>
                  )}

                  {sub.status === "rejected" && (
                    <div className="curation-rejected-footer">
                      <span className="rejected-badge">
                        <XCircle size={16} /> Ditolak: {sub.reject_reason || "Tidak memenuhi standar."}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
}