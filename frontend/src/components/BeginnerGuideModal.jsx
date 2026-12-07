import React from "react";
import { X, Sparkles, Brain, Database, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function BeginnerGuideModal({ onClose }) {
  const steps = [
    {
      step: 1,
      icon: <Brain className="text-indigo-400" size={24} />,
      title: "Klasifikasi Otomatis AI (MobileNetV2)",
      desc: "Saat kamu memilih gambar (ilustrasi, foto, atau poster), model AI menganalisis karakteristik visual (warna, tepi, tekstur) dan menebak kategori secara akurat.",
    },
    {
      step: 2,
      icon: <Sparkles className="text-amber-400" size={24} />,
      title: "Draf Deskripsi AI (LLM)",
      desc: "Fitur Large Language Model merangkai deskripsi karya yang menarik dalam 2-3 kalimat dari informasi yang kamu berikan, tanpa menambah fakta buatan.",
    },
    {
      step: 3,
      icon: <Database className="text-cyan-400" size={24} />,
      title: "Penyimpanan Abadi IPFS (CID)",
      desc: "Gambar dan metadata disimpan ke jaringan terdesentralisasi IPFS. Berkas memiliki identitas unik berupa Content Identifier (CID) yang tidak dapat dipalsukan.",
    },
    {
      step: 4,
      icon: <ShieldCheck className="text-emerald-400" size={24} />,
      title: "Penerbitan NFT (Smart Contract ERC-721)",
      desc: "Kurator menyetujui transaksi melalui MetaMask. Smart contract memeriksa keunikan ID karya agar karya yang sama tidak dapat diterbitkan dua kali.",
    },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog guide-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="badge-glow">Panduan Interaktif</span>
            <h2>Cara Kerja MultimediaChain</h2>
            <p className="modal-subtitle">
              Website galeri terpadu berbasis Kecerdasan Buatan (AI) & Teknologi Blockchain
            </p>
          </div>
          <button onClick={onClose} className="btn-modal-close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body guide-steps-list">
          {steps.map((s) => (
            <div key={s.step} className="guide-step-card">
              <div className="step-number-col">
                <div className="step-icon-wrapper">{s.icon}</div>
                <span className="step-num-badge">Langkah {s.step}</span>
              </div>
              <div className="step-text-col">
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="modal-footer">
          <div className="guide-faq-note">
            💡 <strong>Tahukah kamu?</strong> Di MultimediaChain, karya hanya bisa di-mint oleh <em>Kurator</em> yang berwenang untuk menjaga mutu galeri digital kampus!
          </div>
          <button onClick={onClose} className="btn-primary-action">
            <CheckCircle2 size={18} />
            <span>Saya Sudah Paham, Mulai Jelajahi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
