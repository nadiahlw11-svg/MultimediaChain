import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { classifyImage, describeArtwork, submitArtwork } from "../services/api.js";
import { truncateAddress } from "../services/wallet.js";
import {
  UploadCloud,
  Palette,
  Wand2,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Wallet,
  ArrowRight,
  Send,
  Layers,
  Clock,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export default function SubmitPage({ wallet }) {
  const navigate = useNavigate();

  // State Form
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [creatorWallet, setCreatorWallet] = useState("");
  const [creatorInfo, setCreatorInfo] = useState("");

  // Auto-fill alamat dompet jika dompet kreator terhubung
  useEffect(() => {
    if (wallet?.address && !wallet?.isCurator && !creatorWallet) {
      setCreatorWallet(wallet.address);
    }
  }, [wallet]);

  // State Hasil AI
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  // State Pengajuan
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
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
    setAiResult(null);
    setCategory("");
    setDescription("");
    setSubmitResult(null);
  };

  // Handler Analisis AI
  const handleAnalyzeAI = async () => {
    if (!file || !title.trim() || !creator.trim()) {
      setErrorMessage("Mohon pilih gambar karya, isi judul, dan nama kreator terlebih dahulu.");
      return;
    }

    setAnalyzing(true);
    setErrorMessage("");

    try {
      const classifyRes = await classifyImage(file);
      setAiResult(classifyRes);
      const detectedCat = classifyRes.category || "ilustrasi";
      setCategory(detectedCat);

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

  // Handler Ajukan ke Meja Kurasi
  const handleSubmitToCurator = async (e) => {
    e.preventDefault();
    if (!file || !title.trim() || !creator.trim() || !category) {
      setErrorMessage("Mohon lengkapi formulir dan lakukan Analisis Karya terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const res = await submitArtwork({
        file,
        title: title.trim(),
        creator: creator.trim(),
        creatorInfo: creatorInfo.trim(),
        category,
        description: description.trim(),
        creatorWallet: creatorWallet.trim(),
      });

      setSubmitResult(res.submission);
    } catch (err) {
      console.error("Gagal mengajukan karya:", err);
      setErrorMessage(err.message || "Terjadi kendala saat mengajukan karya.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="upload-page-wrapper">
      <div className="upload-page-header">
        <span className="badge-glow">
          <Palette size={14} className="text-rose-500 inline mr-1" /> Ruang Kreator Seni Digital
        </span>
        <h1>Kirim Karya Seni Kamu</h1>
        <p>
          Unggah karya multimedia kamu, dapatkan rekomendasi kategori dari <strong>MobileNetV2</strong>{" "}
          dan draf cerita karya dari <strong>LLM</strong>, lalu ajukan ke meja kurasi galeri untuk
          diterbitkan sebagai NFT resmi ERC-721.
        </p>
      </div>

      {errorMessage && (
        <div className="alert-banner-error">
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Jika Akun yang Terhubung adalah Kurator: Tampilkan Notifikasi Peran */}
      {wallet?.isCurator && (
        <div className="panel-card text-center" style={{ maxWidth: "680px", margin: "20px auto 40px", padding: "48px 32px" }}>
          <div className="shield-icon-circle" style={{ width: "64px", height: "64px", margin: "0 auto 16px" }}>
            <ShieldCheck size={32} className="text-emerald" />
          </div>
          <span className="badge-curator-active inline-block mb-3">Akun Kurator Terverifikasi</span>
          <h2 style={{ fontSize: "1.6rem", fontWeight: "800", color: "#0f172a", marginBottom: "12px" }}>
            Anda Sedang Menggunakan Akun Kurator Galeri
          </h2>
          <p style={{ color: "#475569", lineHeight: "1.6", maxWidth: "540px", margin: "0 auto 28px" }}>
            Akun <strong>{truncateAddress(wallet.address)}</strong> memiliki wewenang <code>CURATOR_ROLE</code> untuk memvalidasi dan menerbitkan NFT ke blockchain. Halaman pengajuan ini diperuntukkan bagi para <strong>Kreator / Seniman</strong>.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
            <Link to="/curate" className="btn-hero-primary">
              <ShieldCheck size={18} />
              <span>Buka Meja Kurasi Galeri &rarr;</span>
            </Link>
            <Link to="/" className="btn-hero-secondary">
              Kembali ke Galeri
            </Link>
          </div>
          <p style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "24px" }}>
            💡 <em>Ingin menguji pengajuan karya sebagai Kreator? Cukup beralih ke akun selain kurator (misal: Account 2 atau Account 3) di ekstensi MetaMask Anda.</em>
          </p>
        </div>
      )}

      {/* Tampilan Sukses Pengajuan */}
      {!wallet?.isCurator && submitResult && (
        <div className="mint-success-card">
          <div className="success-icon-badge">
            <CheckCircle2 size={36} className="text-emerald" />
          </div>
          <h2>Karya Berhasil Diajukan ke Meja Kurasi!</h2>
          <p className="success-subtitle">
            Karya <strong>"{submitResult.title}"</strong> oleh <strong>{submitResult.creator}</strong> kini
            berada di antrean peninjauan kurator galeri.
          </p>

          <div className="success-meta-grid">
            <div className="meta-box">
              <span className="meta-label">ID Pengajuan</span>
              <span className="meta-val highlight mono">{submitResult.id}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Kategori Karya</span>
              <span className="meta-val">{submitResult.category}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Status Kurasi</span>
              <span className="meta-val text-amber-600 font-bold">
                <Clock size={14} className="inline mr-1" /> Menunggu Peninjauan Kurator
              </span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Alamat Penerima NFT</span>
              <span className="meta-val mono">
                {submitResult.creator_wallet || "Alamat Dompet Kurator (Bawaan)"}
              </span>
            </div>
          </div>

          <div className="success-actions">
            <Link to="/" className="btn-primary-action">
              <span>Lihat Galeri Utama</span>
              <ArrowRight size={18} />
            </Link>
            <button
              onClick={() => {
                setFile(null);
                setPreview(null);
                setTitle("");
                setCreator("");
                setCreatorWallet("");
                setCreatorInfo("");
                setAiResult(null);
                setCategory("");
                setDescription("");
                setSubmitResult(null);
              }}
              className="btn-secondary-action"
            >
              Kirim Karya Lainnya
            </button>
          </div>
        </div>
      )}

      {!wallet?.isCurator && !submitResult && (
        <div className="upload-two-column-layout">
          {/* Kolom Kiri: Unggah Berkas & Identitas Karya */}
          <div className="upload-column-left">
            <div className="panel-card">
              <h2 className="panel-title">
                <UploadCloud size={20} className="text-rose-500" />
                <span>1. Unggah Gambar & Identitas Karya</span>
              </h2>

              <div
                className={`dropzone-box ${preview ? "has-preview" : ""}`}
                onClick={() => document.getElementById("submit-file-input").click()}
              >
                <input
                  id="submit-file-input"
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
                      <UploadCloud size={32} className="text-rose-500" />
                    </div>
                    <p className="dropzone-text-primary">
                      Pilih berkas citra karya digital kamu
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
                    Judul Karya <span className="text-rose-500">*</span>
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
                    Nama Kreator / Seniman <span className="text-rose-500">*</span>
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
                  <label htmlFor="wallet-input">
                    Alamat Dompet MetaMask Kreator{" "}
                    <span className="label-hint">(Opsional: Jika ingin NFT langsung tercatat milik kamu)</span>
                  </label>
                  <input
                    id="wallet-input"
                    type="text"
                    placeholder="0x... (42 karakter alamat dompet)"
                    value={creatorWallet}
                    onChange={(e) => setCreatorWallet(e.target.value)}
                    className="styled-input mono"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="info-input">
                    Informasi / Catatan Kreator
                    <span className="label-hint">(Catatan inspirasi & teknik karya)</span>
                  </label>
                  <textarea
                    id="info-input"
                    rows={3}
                    placeholder="Contoh: Dibuat menggunakan Procreate dengan palet cerah, terinspirasi oleh mitologi Kalimantan Timur."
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
                  <Wand2 size={18} className={analyzing ? "spin-animate" : ""} />
                  <span>{analyzing ? "Menganalisis Komposisi Karya..." : "Analisis Karya"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Hasil Inferensi AI & Pengajuan */}
          <div className="upload-column-right">
            <div className="panel-card">
              <h2 className="panel-title">
                <Palette size={20} className="text-amber-500" />
                <span>2. Rekomendasi Kategori & Draf Cerita Karya</span>
              </h2>

              {!aiResult ? (
                <div className="waiting-ai-box">
                  <div className="waiting-icon-pulse">
                    <Palette size={42} className="text-slate-400" />
                  </div>
                  <h3>Menunggu Analisis Karya</h3>
                  <p>
                    Lengkapi judul, nama kreator, dan klik <strong>"Analisis Karya"</strong> untuk
                    melihat rekomendasi kategori dan draf narasi karya.
                  </p>
                </div>
              ) : (
                <div className="ai-result-content">
                  {/* Banner Prediksi */}
                  <div className="prediction-banner">
                    <div className="pred-label-group">
                      <span className="pred-subtitle">Rekomendasi Kategori:</span>
                      <h3 className="pred-category-name capitalize">{category}</h3>
                    </div>
                    <span className="confidence-badge">
                      Tingkat Kesesuaian: {aiResult.confidence_percentage}
                    </span>
                  </div>

                  {/* Distribusi Probabilitas 3 Kategori */}
                  {aiResult.probabilities && (
                    <div className="prob-bars-container">
                      <span className="bars-title">KOMPOSISI CIRI VISUAL (MOBILENETV2):</span>
                      {Object.entries(aiResult.probabilities).map(([cat, prob]) => {
                        const pct = (prob * 100).toFixed(1);
                        return (
                          <div key={cat} className="prob-bar-row">
                            <span className="prob-label capitalize">{cat}</span>
                            <div className="prob-progress-bg">
                              <div
                                className={`prob-progress-fill ${cat === category ? "active-fill" : ""}`}
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>
                            <span className="prob-value mono">{pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Draf Deskripsi LLM */}
                  <div className="llm-desc-box">
                    <div className="llm-header">
                      <div className="llm-title">
                        <FileText size={16} className="text-indigo-600" />
                        <span>Draf Cerita & Deskripsi Karya:</span>
                      </div>
                      <span className="faktual-badge">🛡️ Faktual & Rapi</span>
                    </div>

                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="styled-textarea"
                      placeholder="Draf deskripsi karya..."
                    />
                    <span className="desc-edit-hint">
                      ✍️ Kamu dapat menyunting narasi di atas sebelum diajukan ke kurator.
                    </span>
                  </div>

                  {/* Tombol Ajukan ke Kurator */}
                  <div className="submit-action-box">
                    <button
                      type="button"
                      onClick={handleSubmitToCurator}
                      disabled={submitting}
                      className="btn-submit-curator"
                    >
                      <Send size={18} />
                      <span>{submitting ? "Mengirimkan Pengajuan..." : "Ajukan Karya ke Meja Kurasi"}</span>
                    </button>
                    <p className="submit-note">
                      Karya akan masuk ke meja kurator kampus untuk diperiksa dan diterbitkan resmi ke blockchain.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}