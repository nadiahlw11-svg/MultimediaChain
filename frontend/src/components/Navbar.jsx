import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import WalletButton from "./WalletButton.jsx";
import BeginnerGuideModal from "./BeginnerGuideModal.jsx";
import { Palette, Image as ImageIcon, Send, ShieldCheck, HelpCircle, Layers } from "lucide-react";

export default function Navbar({ wallet, onConnectWallet, onDisconnectWallet }) {
  const location = useLocation();
  const [showGuide, setShowGuide] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <header className="navbar-root">
        <div className="navbar-container">
          {/* Logo & Brand */}
          <Link to="/" className="brand-logo">
            <div className="logo-badge">
              <Palette size={20} className="logo-palette" />
            </div>
            <div className="brand-text">
              <span className="brand-title">Multimedia<span className="text-gradient">Chain</span></span>
              <span className="brand-badge">Art & Blockchain</span>
            </div>
          </Link>

          {/* Navigasi Utama: Dinamis Berdasarkan Akun Dompet yang Terhubung */}
          <nav className="nav-links">
            <Link to="/" className={`nav-link ${isActive("/") ? "active" : ""}`}>
              <ImageIcon size={18} />
              <span>Galeri</span>
            </Link>

            {/* Jika Akun Kurator: Hanya muncul Meja Kurasi */}
            {wallet?.isCurator ? (
              <Link to="/curate" className={`nav-link ${isActive("/curate") || isActive("/upload") ? "active" : ""}`}>
                <ShieldCheck size={18} />
                <span>Meja Kurasi</span>
                <span className="nav-role-chip kurator">Kurator</span>
              </Link>
            ) : wallet ? (
              /* Jika Akun Kreator (terhubung tapi bukan kurator): Hanya muncul Kirim Karya */
              <Link to="/submit" className={`nav-link ${isActive("/submit") ? "active" : ""}`}>
                <Send size={17} />
                <span>Kirim Karya</span>
                <span className="nav-role-chip kreator">Kreator</span>
              </Link>
            ) : null}

            <Link to="/about" className={`nav-link ${isActive("/about") ? "active" : ""}`}>
              <Layers size={18} />
              <span>Tentang</span>
            </Link>
          </nav>

          {/* Bagian Kanan: Tombol Panduan Pemula & Tombol Wallet */}
          <div className="navbar-actions">
            <button
              onClick={() => setShowGuide(true)}
              className="btn-help-guide"
              title="Panduan Pemula MultimediaChain"
            >
              <HelpCircle size={17} />
              <span className="hidden-sm">Panduan</span>
            </button>

            <WalletButton
              wallet={wallet}
              onConnect={onConnectWallet}
              onDisconnect={onDisconnectWallet}
            />
          </div>
        </div>
      </header>

      {/* Modal Edukasi Pemula */}
      {showGuide && <BeginnerGuideModal onClose={() => setShowGuide(false)} />}
    </>
  );
}
