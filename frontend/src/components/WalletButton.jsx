import React, { useState } from "react";
import { Link } from "react-router-dom";
import { truncateAddress } from "../services/wallet.js";
import {
  Wallet,
  CheckCircle2,
  ChevronDown,
  Copy,
  Shield,
  Palette,
  ShieldCheck,
  Send,
  LogOut,
} from "lucide-react";

export default function WalletButton({ wallet, onConnect, onDisconnect }) {
  const [copied, setCopied] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleCopy = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!wallet || !wallet.address) {
    return (
      <button onClick={onConnect} className="btn-wallet-connect">
        <Wallet size={18} />
        <span>Hubungkan Dompet</span>
      </button>
    );
  }

  return (
    <div className="wallet-connected-wrapper">
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="wallet-pill-button"
      >
        <span className="network-dot-live"></span>
        <span className="wallet-address-text">{truncateAddress(wallet.address)}</span>
        <span className="wallet-balance-tag">{wallet.balance || "0.0"} ETH</span>
        <ChevronDown size={14} className={`chevron-icon ${dropdownOpen ? "rotate-180" : ""}`} />
      </button>

      {dropdownOpen && (
        <div className="wallet-dropdown-card">
          <div className="wallet-dropdown-header">
            <div className="status-indicator">
              <span className="network-dot-live"></span>
              <span className="status-label">Hardhat Local (31337)</span>
            </div>
            {wallet.isCurator ? (
              <span className="curator-role-badge">
                <Shield size={12} /> Kurator Resmi
              </span>
            ) : (
              <span className="creator-role-badge">
                <Palette size={12} /> Kreator Seniman
              </span>
            )}
          </div>

          <div className="wallet-address-box">
            <span className="full-address-mono">{wallet.address}</span>
            <button onClick={handleCopy} className="btn-copy-address" title="Salin Alamat">
              {copied ? <CheckCircle2 size={14} className="text-emerald" /> : <Copy size={14} />}
            </button>
          </div>

          <div className="wallet-dropdown-footer">
            <div className="balance-row">
              <span className="balance-label">Saldo Akun:</span>
              <span className="balance-val">{wallet.balance || "0.0"} ETH</span>
            </div>
            <p className="wallet-hint">
              {wallet.isCurator
                ? "✨ Akun ini memiliki hak akses kurator untuk memvalidasi & menerbitkan NFT."
                : "🎨 Akun terhubung sebagai Kreator: Anda dapat mengunggah karya & mengajukan ke kurator."}
            </p>

            {/* Tombol aksi langsung ke halaman peran */}
            <div className="wallet-dropdown-actions">
              {wallet.isCurator ? (
                <Link
                  to="/curate"
                  onClick={() => setDropdownOpen(false)}
                  className="btn-dropdown-action kurator"
                >
                  <ShieldCheck size={14} />
                  <span>Buka Meja Kurasi &rarr;</span>
                </Link>
              ) : (
                <Link
                  to="/submit"
                  onClick={() => setDropdownOpen(false)}
                  className="btn-dropdown-action kreator"
                >
                  <Send size={14} />
                  <span>Kirim Karya Baru &rarr;</span>
                </Link>
              )}

              {onDisconnect && (
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    onDisconnect();
                  }}
                  className="btn-dropdown-disconnect"
                >
                  <LogOut size={14} />
                  <span>Putuskan Dompet (Logout)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
