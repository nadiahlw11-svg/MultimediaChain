import React from "react";
import {
  Sparkles,
  Users,
  Brain,
  ShieldCheck,
  Code2,
  Cpu,
  Database,
  CheckCircle2,
  Layers,
  GraduationCap,
} from "lucide-react";

export default function AboutPage() {
  const teamMembers = [
    {
      name: "Divani Astia Puri",
      nim: "246651006",
      role: "Frontend & UI/UX Developer",
      tasks: "Arsitektur frontend React + Vite, desain antarmuka estetis, alur galeri & unggah, integrasi ethers.js.",
      badge: "Frontend Lead",
    },
    {
      name: "Hilwa Nadia",
      nim: "246651008",
      role: "AI & Machine Learning Engineer",
      tasks: "Penyusunan dataset berizin 3 kategori, pelatihan CNN MobileNetV2, model pembanding SVM, dan draf LLM.",
      badge: "AI Specialist",
    },
    {
      name: "Titania Nurdifya Eka Sasti",
      nim: "246651021",
      role: "Blockchain & Smart Contract Engineer",
      tasks: "Smart contract Solidity ERC-721, kontrol peran CURATOR_ROLE, pencegahan duplikasi karya, dan IPFS Pinning.",
      badge: "Smart Contract Lead",
    },
    {
      name: "Tiara Risma Ardhyta Adiyati",
      nim: "246651023",
      role: "System Integration & QA Engineer",
      tasks: "Pengujian menyeluruh end-to-end, orkestrasi integrasi tiga layanan, dokumentasi deployment, dan laporan akhir.",
      badge: "Integration & QA",
    },
  ];

  return (
    <div className="about-page-wrapper">
      {/* Header Institusi */}
      <section className="about-institution-header">
        <div className="institution-badge">
          <GraduationCap size={16} />
          <span>Politeknik Negeri Samarinda &bull; Jurusan Teknologi Informasi</span>
        </div>
        <h1 className="about-main-title">
          Tentang Proyek <span className="text-gradient">MultimediaChain</span>
        </h1>
        <p className="about-sub-description">
          Pengembangan Galeri Karya Multimedia Digital Berbasis Kecerdasan Buatan (MobileNetV2, SVM, LLM)
          dan Teknologi Blockchain (Solidity ERC-721 & IPFS) untuk Program Studi D4 Teknik Informatika Multimedia.
        </p>
      </section>

      {/* Profil Tim Pengembang */}
      <section className="team-section">
        <div className="section-title-centered">
          <span className="badge-glow">Kolaborasi Tim</span>
          <h2>Pembagian Tugas & Tanggung Jawab </h2>
        </div>

        <div className="team-cards-grid">
          {teamMembers.map((m, idx) => (
            <div key={idx} className="team-member-card">
              <div className="member-avatar-box">
                <span className="avatar-initials">
                  {m.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <span className="member-role-badge">{m.badge}</span>
              </div>
              <h3 className="member-name">{m.name}</h3>
              <span className="member-nim mono">NIM: {m.nim}</span>
              <p className="member-role-desc">{m.role}</p>
              <div className="member-tasks-box">
                <strong>Fokus Tugas:</strong>
                <p>{m.tasks}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Perbandingan Metode AI */}
      <section className="ai-comparison-section">
        <div className="section-title-centered">
          <span className="badge-glow">Metodologi Kecerdasan Buatan</span>
          <h2>Perbandingan Performa CNN vs SVM</h2>
          <p className="section-subtext">
            Dievaluasi langsung pada dataset asli 390 citra (130 per kategori: 100 Train, 20 Val, 10 Test)
            untuk 3 kategori: Fotografi, Ilustrasi, dan Poster.
          </p>
        </div>

        <div className="comparison-table-wrapper">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Metrik Pengujian (Test N = 30)</th>
                <th>CNN (MobileNetV2 Transfer Learning)</th>
                <th>SVM (Histogram Warna + Gradien)</th>
                <th>Analisis Keunggulan</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Akurasi (Accuracy)</strong></td>
                <td><span className="metric-chip highlight">100.00%</span></td>
                <td><span className="metric-chip">66.67%</span></td>
                <td>CNN unggul +33.33% (Val Acc: 96.67%) dalam mengenali fitur hierarkis kompleks</td>
              </tr>
              <tr>
                <td><strong>Presisi Makro</strong></td>
                <td><span className="metric-chip highlight">100.00%</span></td>
                <td><span className="metric-chip">65.46%</span></td>
                <td>Minim kesalahan positif palsu pada poster berteks dan ilustrasi</td>
              </tr>
              <tr>
                <td><strong>Recall Makro</strong></td>
                <td><span className="metric-chip highlight">100.00%</span></td>
                <td><span className="metric-chip">66.67%</span></td>
                <td>Sensitivitas tinggi terhadap ragam ilustrasi &amp; poster (SVM hanya 40% di poster)</td>
              </tr>
              <tr>
                <td><strong>F1-Score Makro</strong></td>
                <td><span className="metric-chip highlight">100.00%</span></td>
                <td><span className="metric-chip">65.11%</span></td>
                <td>Keseimbangan sempurna antara presisi dan sensitivitas pada uji nyata</td>
              </tr>
              <tr>
                <td><strong>Waktu Inferensi</strong></td>
                <td>~16.65 ms / gambar</td>
                <td>~0.04 ms / gambar</td>
                <td>Kedua model sangat cepat (&lt;20 ms) untuk web interaktif</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Ringkasan Arsitektur Smart Contract */}
      <section className="blockchain-specs-section">
        <div className="section-title-centered">
          <span className="badge-glow">Teknologi Blockchain</span>
          <h2>Spesifikasi Smart Contract & Pengujian</h2>
        </div>

        <div className="specs-grid">
          <div className="spec-item-card">
            <ShieldCheck size={28} className="text-emerald-400" />
            <h4>ERC-721 URI Storage</h4>
            <p>Menerapkan standar token NFT unik di mana tiap karya memiliki token ID dan URI metadata IPFS permanen.</p>
          </div>
          <div className="spec-item-card">
            <Cpu size={28} className="text-indigo-400" />
            <h4>AccessControl (Kurator)</h4>
            <p>Hanya akun berlisensi <code>CURATOR_ROLE</code> yang diizinkan menerbitkan NFT demi menjaga kualitas galeri.</p>
          </div>
          <div className="spec-item-card">
            <Database size={28} className="text-cyan-400" />
            <h4>Pencegahan Duplikasi</h4>
            <p>Setiap gambar di-hash keccak256 dari CID IPFS. Karya dengan konten identik otomatis ditolak smart contract.</p>
          </div>
          <div className="spec-item-card">
            <Code2 size={28} className="text-amber-400" />
            <h4>17 Test & 100% Coverage</h4>
            <p>Telah lulus 17 automated unit test dengan cakupan kode 100% Statements dan 100% Lines di Hardhat.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
