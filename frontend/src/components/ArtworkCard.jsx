import React from "react";
import { Link } from "react-router-dom";
import { truncateAddress } from "../services/wallet.js";
import { ShieldCheck, Tag, ExternalLink } from "lucide-react";

export default function ArtworkCard({ art }) {
  const getCategoryColor = (cat) => {
    switch (cat?.toLowerCase()) {
      case "fotografi":
        return "badge-fotografi";
      case "ilustrasi":
        return "badge-ilustrasi";
      case "poster":
        return "badge-poster";
      default:
        return "badge-default";
    }
  };

  return (
    <Link to={`/nft/${art.tokenId}`} className="artwork-card-link">
      <article className="artwork-card">
        {/* Gambar Karya */}
        <div className="card-media-wrapper">
          <img
            src={art.image}
            alt={art.title}
            loading="lazy"
            className="artwork-image"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80";
            }}
          />
          <div className="card-media-overlay">
            <span className="btn-view-detail">Lihat Detail NFT &rarr;</span>
          </div>

          {/* Kategori Badge di atas gambar */}
          <span className={`category-floating-badge ${getCategoryColor(art.category)}`}>
            <Tag size={12} />
            <span>{art.category}</span>
          </span>
        </div>

        {/* Informasi Karya */}
        <div className="artwork-card-content">
          <div className="card-top-meta">
            <span className="token-id-pill">Token #{art.tokenId}</span>
            <span className="erc721-proof-badge" title="Tervalidasi di Smart Contract ERC-721">
              <ShieldCheck size={13} />
              <span>ERC-721</span>
            </span>
          </div>

          <h3 className="artwork-card-title">{art.title}</h3>
          <div className="artwork-creator-tag">
            <span className="creator-by">Kreator:</span>
            <span className="creator-val">{art.creatorName || "Kreator Komunitas"}</span>
          </div>
          <p className="artwork-card-description">{art.description}</p>

          <div className="artwork-card-footer">
            <div className="owner-info">
              <span className="owner-label">Pemilik NFT</span>
              <span className="owner-address mono">{truncateAddress(art.owner)}</span>
            </div>

            {art.txHash && (
              <div className="tx-status-indicator" title="Transaksi Terverifikasi di Blockchain">
                <span className="tx-dot"></span>
                <span className="tx-text">Minted</span>
              </div>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
