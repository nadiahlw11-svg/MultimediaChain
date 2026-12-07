import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { classifyImage, describeArtwork, publishToIpfs } from "../services/api.js";
import { connectWallet } from "../services/wallet.js";
import { isCurator, mintArtwork } from "../services/contract.js";
import {
  UploadCloud,
  Sparkles,
  Brain,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Layers,
  ArrowRight,
  ExternalLink,
  Lock,
  RefreshCw,
} from "lucide-react";

export default function UploadPage({ wallet, onConnectWallet }) {
  const navigate = useNavigate();

  // State Form
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [creatorInfo, setCreatorInfo] = useState("");

  // State Hasil AI
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [isApproved, setIsApproved] = useState(false);

  // State Minting Blockchain
  const [minting, setMinting] = useState(false);
  const [mintStatusText, setMintStatusText] = useState("");
  const [mintResult, setMintResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Handler Pemilihan File
  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setErrorMessage("");
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setErrorMessage("Format file tidak didukung. Mohon unggah berkas gambar (JPG, PNG, atau WEBP).");
      return;
    }

    if (selected.size > 20 * 1024 * 1024) {
      setErrorMessage("Ukuran file maksimal 20 MB.");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    // Reset state turunan
    setAiResult(null);
    setCategory("");
    setDescription("");
    setIsApproved(false);
    setMintResult(null);
  };

  // Handler Analisis AI (Klasifikasi + LLM Deskripsi)
  const handleAnalyzeAI = async () => {
    if (!file || !title.trim() || !creator.trim()) {
      setErrorMessage("Mohon pilih gambar, isi judul karya, dan nama kreator terlebih dahulu.");
      return;
    }

    setAnalyzing(true);
    setErrorMessage("");

    try {
      // 1. Panggil Endpoint Klasifikasi AI (MobileNetV2)
      const classifyRes = await classifyImage(file);
      setAiResult(classifyRes);
      const detectedCat = classifyRes.category || "ilustrasi";
      setCategory(detectedCat);

      // 2. Panggil Endpoint LLM Deskripsi
      const descRes = await describeArtwork({
        title: title.trim(),
        creator: creator.trim(),
        info: creatorInfo.trim(),
        category: detectedCat,
      });
      setDescription(descRes.description || "");
    } catch (err) {
      console.error("Gagal melakukan analisis AI:", err);
      setErrorMessage(err.message || "Gagal memproses inferensi AI.");
    } finally {
      setAnalyzing(false);
    }
  };

  // Handler Minting NFT ke Blockchain
  const handleMintNFT = async () => {
    setMinting(true);
    setErrorMessage("");
    setMintStatusText("1/3 Menghubungkan dompet MetaMask...");

    try {
      // 1. Pastikan Dompet Terhubung
      let activeWallet = wallet;
      if (!activeWallet || !activeWallet.signer) {
        activeWallet = await connectWallet();
        if (onConnectWallet) onConnectWallet(activeWallet);
      }

      // 2. Periksa Hak Akses Kurator (CURATOR_ROLE)
      setMintStatusText("2/3 Memvalidasi peran kurator...");
      const userIsCurator = await isCurator(activeWallet.address);
      if (!userIsCurator) {
        throw new Error(
          "Akses Ditolak: Hanya akun dengan peran Kurator (CURATOR_ROLE) yang berwenang menerbitkan NFT di MultimediaChain."
        );
      }

      // 3. Unggah Berkas & Metadata ke IPFS
      setMintStatusText("3/3 Mengunggah ke IPFS & Menyematkan CID...");
      const ipfsData = await publishToIpfs({
        file,
        title: title.trim(),
        creator: creator.trim(),
        description: description.trim(),
        category,
      });

      // 4. Kirim Transaksi ke Smart Contract
      setMintStatusText("Menunggu persetujuan transaksi di MetaMask...");
      const result = await mintArtwork({
        signer: activeWallet.signer,
        to: activeWallet.address,
        imageCid: ipfsData.imageCid,
        tokenURI: ipfsData.tokenURI,
      });

      setMintResult({
        ...result,
        imageCid: ipfsData.imageCid,
        tokenURI: ipfsData.tokenURI,
        title: title.trim(),
        creator: creator.trim(),
        category,
      });
    } catch (err) {
      console.error("Proses minting gagal:", err);
      let msg = err.message || "Terjadi kesalahan saat transaksi.";
      if (err.message && err.message.includes("Artwork ID already used")) {
        msg = "Pencegahan Duplikasi: Karya dengan gambar (CID) ini sudah pernah diterbitkan sebelumnya!";
      } else if (err.code === 4001) {
        msg = "Transaksi dibatalkan di dompet MetaMask.";
      }
      setErrorMessage(msg);
    } finally {
      setMinting(false);
      setMintStatusText("");
    }
  };

  return (
    <div className="upload-page-wrapper">
      <div className="upload-page-header">
        <span className="badge-glow">Langkah 1 hingga 7 Sistem</span>
        <h1>Unggah & Kurasi Karya Digital</h1>
        <p>
          Unggah karya multimedia, biarkan AI mengenali kategori dan merangkai draf deskripsi,
          lalu lakukan persetujuan kurasi sebelum diterbitkan sebagai NFT resmi ERC-721.
        </p>
      </div>

      {errorMessage && (
        <div className="alert-banner-error">
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Tampilan Sukses Minting */}
      {mintResult && (
        <div className="mint-success-card">
          <div className="success-icon-badge">
            <CheckCircle2 size={36} className="text-emerald" />
          </div>
          <h2>Selamat! NFT Berhasil Diterbitkan ke Blockchain</h2>
          <p className="success-subtitle">
            Karya <strong>"{mintResult.title}"</strong> kini resmi tercatat di smart contract MultimediaChain.
          </p>

          <div className="success-meta-grid">
            <div className="meta-box">
              <span className="meta-label">Nomor Token ID</span>
              <span className="meta-val highlight">#{mintResult.tokenId}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Kreator Karya</span>
              <span className="meta-val">{mintResult.creator || "Kreator Komunitas"}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Kategori Karya</span>
              <span className="meta-val">{mintResult.category}</span>
            </div>
            <div className="meta-box full-col">
              <span className="meta-label">IPFS CID Gambar</span>
              <span className="meta-val mono">{mintResult.imageCid}</span>
            </div>
            <div className="meta-box full-col">
              <span className="meta-label">Hash Transaksi (TxHash)</span>
              <span className="meta-val mono">{mintResult.txHash}</span>
            </div>
          </div>

          <div className="success-actions">
            <Link to={`/nft/${mintResult.tokenId}`} className="btn-primary-action">
              <span>Buka Halaman Detail NFT</span>
              <ArrowRight size={18} />
            </Link>
            <button
              onClick={() => {
                setFile(null);
                setPreview(null);
                setTitle("");
                setCreator("");
                setCreatorInfo("");
                setAiResult(null);
                setCategory("");
                setDescription("");
                setIsApproved(false);
                setMintResult(null);
              }}
              className="btn-secondary-action"
            >
              Unggah Karya Baru Lainnya
            </button>
          </div>
        </div>
      )}

      {!mintResult && (
        <div className="upload-two-column-layout">
          {/* Kolom Kiri: Unggah Berkas & Informasi */}
          <div className="upload-column-left">
            <div className="panel-card">
              <h2 className="panel-title">
                <UploadCloud size={20} className="text-indigo-400" />
                <span>1. Pilih Gambar Karya</span>
              </h2>

              <div
                className={`dropzone-box ${preview ? "has-preview" : ""}`}
                onClick={() => document.getElementById("file-input-hidden").click()}
              >
                <input
                  id="file-input-hidden"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />

                {preview ? (
                  <div className="preview-container">
                    <img src={preview} alt="Pratinjau Karya" className="image-preview" />
                    <div className="change-image-overlay">
                      <span>Klik untuk ganti gambar</span>
                    </div>
                  </div>
                ) : (
                  <div className="dropzone-placeholder">
                    <div className="dropzone-icon-circle">
                      <UploadCloud size={32} className="text-indigo-400" />
                    </div>
                    <p className="dropzone-text-primary">
                      Tarik & lepas gambar ke sini, atau <strong>pilih dari perangkat</strong>
                    </p>
                    <span className="dropzone-text-secondary">
                      Mendukung format JPG, PNG, atau WEBP (Maks 20MB)
                    </span>
                  </div>
                )}
              </div>

              {/* Form Input Karya */}
              <div className="form-fields-group">
                <div className="form-field">
                  <label htmlFor="title-input">
                    Judul Karya <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="title-input"
                    type="text"
                    placeholder="Contoh: Senja di Mahakam"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="styled-input"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="creator-input">
                    Nama Kreator / Seniman <span className="text-rose-400">*</span>
                    <span className="label-hint">(Nama pembuat karya digital)</span>
                  </label>
                  <input
                    id="creator-input"
                    type="text"
                    placeholder="Contoh: Divani Astia Puri"
                    value={creator}
                    onChange={(e) => setCreator(e.target.value)}
                    className="styled-input"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="info-input">
                    Informasi / Catatan Kreator
                    <span className="label-hint">(Bahan masukan untuk draf LLM)</span>
                  </label>
                  <textarea
                    id="info-input"
                    rows={3}
                    placeholder="Contoh: Dibuat menggunakan Procreate dengan palet neon, terinspirasi oleh mitologi Kalimantan Timur."
                    value={creatorInfo}
                    onChange={(e) => setCreatorInfo(e.target.value)}
                    className="styled-textarea"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAnalyzeAI}
                  disabled={!file || !title.trim() || !creator.trim() || analyzing}
                  className="btn-analyze-ai"
                >
                  <Brain size={18} className={analyzing ? "spin-animate" : ""} />
                  <span>{analyzing ? "Menganalisis Visual & LLM..." : "Analisis dengan AI"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Hasil Inferensi AI & Kurasi */}
          <div className="upload-column-right">
            <div className="panel-card">
              <h2 className="panel-title">
                <Sparkles size={20} className="text-amber-400" />
                <span>2. Hasil Klasifikasi AI & Draf Deskripsi</span>
              </h2>

              {!aiResult ? (
                <div className="waiting-ai-box">
                  <div className="waiting-icon-pulse">
                    <Brain size={42} className="text-slate-500" />
                  </div>
                  <h3>Menunggu Analisis</h3>
                  <p>
                    Pilih gambar dan klik tombol <strong>"Analisis dengan AI"</strong> di sebelah kiri untuk
                    menjalankan klasifikasi MobileNetV2 dan draf deskripsi LLM.
                  </p>
                </div>
              ) : (
                <div className="ai-results-content">
                  {/* Kartu Prediksi Kategori */}
                  <div className="ai-result-banner">
                    <div className="result-header">
                      <span className="result-label">Prediksi Kategori AI:</span>
                      <span className="confidence-chip">
                        Tingkat Keyakinan: {aiResult.confidence_percentage || `${(aiResult.confidence * 100).toFixed(1)}%`}
                      </span>
                    </div>

                    <div className="category-select-wrapper">
                      <label className="field-sublabel">Kategori Final (Dapat disesuaikan oleh Kurator):</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="styled-select"
                      >
                        <option value="fotografi">Fotografi</option>
                        <option value="ilustrasi">Ilustrasi</option>
                        <option value="poster">Poster</option>
                      </select>
                    </div>

                    {/* Bar Probabilitas */}
                    {aiResult.probabilities && (
                      <div className="probabilities-breakdown">
                        <span className="breakdown-title">Distribusi Model (MobileNetV2):</span>
                        <div className="prob-bars-grid">
                          {Object.entries(aiResult.probabilities).map(([catKey, probVal]) => (
                            <div key={catKey} className="prob-item">
                              <div className="prob-labels">
                                <span className="cat-name">{catKey}</span>
                                <span className="prob-percent">{(probVal * 100).toFixed(1)}%</span>
                              </div>
                              <div className="prob-track">
                                <div
                                  className={`prob-fill ${catKey === category ? "active-fill" : ""}`}
                                  style={{ width: `${Math.max(5, probVal * 100)}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Draf Deskripsi LLM */}
                  <div className="llm-description-section">
                    <div className="desc-header">
                      <label className="field-sublabel">
                        <FileText size={15} /> Draf Deskripsi (LLM - Tanpa Halusinasi):
                      </label>
                      <span className="zero-hallucination-badge" title="Sesuai masukan kreator">
                        🛡️ Faktual
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="styled-textarea desc-textarea"
                      placeholder="Draf deskripsi karya..."
                    />
                    <span className="field-hint">
                      💡 Kamu dapat menyempurnakan draf deskripsi di atas sebelum disetujui kurator.
                    </span>
                  </div>

                  {/* Langkah 4: Persetujuan Kurasi */}
                  <div className="curator-approval-box">
                    <label className="approval-checkbox-label">
                      <input
                        type="checkbox"
                        checked={isApproved}
                        onChange={(e) => setIsApproved(e.target.checked)}
                        className="styled-checkbox"
                      />
                      <span>
                        <strong>Setujui Kategori & Metadata</strong> (Langkah 4 alur sistem)
                      </span>
                    </label>
                    <p className="approval-note">
                      Dengan mencentang, Anda memvalidasi bahwa kategori dan metadata karya sudah akurat untuk
                      disimpan ke IPFS dan diterbitkan ke smart contract.
                    </p>
                  </div>

                  {/* Tombol Terbitkan NFT */}
                  {isApproved && (
                    <div className="mint-action-wrapper">
                      <button
                        onClick={handleMintNFT}
                        disabled={minting}
                        className="btn-mint-curator"
                      >
                        <ShieldCheck size={20} className={minting ? "spin-animate" : ""} />
                        <span>{minting ? mintStatusText || "Memproses Transaksi..." : "Terbitkan NFT (Kurator)"}</span>
                      </button>
                      <p className="mint-subhint">
                        Memerlukan MetaMask dengan peran <code>CURATOR_ROLE</code> pada jaringan Hardhat Localhost.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
