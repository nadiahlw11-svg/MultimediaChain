import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ArtworkCard from "../components/ArtworkCard.jsx";
import { loadArtworks } from "../services/contract.js";
import {
  Search,
  Palette,
  Filter,
  PlusCircle,
  ShieldCheck,
  RefreshCw,
  Wallet,
} from "lucide-react";

const CATEGORIES = ["Semua", "Fotografi", "Ilustrasi", "Poster"];

export default function GalleryPage({ wallet, onConnectWallet }) {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchArtworks = async () => {
    setIsRefreshing(true);
    try {
      const data = await loadArtworks();
      setArtworks(data);
    } catch (err) {
      console.error("Gagal mengambil data galeri:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchArtworks();
  }, []);

  // Filter karya berdasarkan kategori dan pencarian
  const filteredArtworks = artworks.filter((item) => {
    const itemCat = String(item.category || "").trim().toLowerCase();
    const filterCat = String(filterCategory || "").trim().toLowerCase();
    const matchCategory = filterCat === "semua" || itemCat === filterCat;

    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      String(item.tokenId) === q;

    return matchCategory && matchSearch;
  });

  // Hitung jumlah karya per kategori
  const countCategory = (cat) => {
    const targetCat = String(cat).trim().toLowerCase();
    if (targetCat === "semua") return artworks.length;
    return artworks.filter((a) => String(a.category || "").trim().toLowerCase() === targetCat).length;
  };

  return (
    <div className="gallery-page-container">
      {/* Hero Banner Estetik & Colorfull */}
      <section className="gallery-hero-banner">
        <div className="hero-content">
          <div className="hero-tagline">
            <span className="sparkle-chip">
              <Palette size={15} className="text-rose-500 inline mr-1" /> Ruang Pamer Seni & Kreativitas Mahasiswa
            </span>
          </div>
          <h1 className="hero-headline">
            Galeri Seni & Media Digital <br />
            <span className="text-gradient">Koleksi Terkurasi & Bersertifikat NFT</span>
          </h1>
          <p className="hero-subtext">
            Jelajahi karya fotografi, ilustrasi, dan desain poster karya mahasiswa dengan asisten
            kurasi cerdas dan sertifikasi kepemilikan abadi standar token ERC-721.
          </p>

          <div className="hero-cta-group">
            {wallet?.isCurator ? (
              <Link to="/curate" className="btn-hero-primary">
                <ShieldCheck size={18} />
                <span>Buka Meja Kurasi (Kurator) &rarr;</span>
              </Link>
            ) : wallet ? (
              <Link to="/submit" className="btn-hero-primary">
                <PlusCircle size={18} />
                <span>Kirim Karya (Kreator) &rarr;</span>
              </Link>
            ) : (
              <button onClick={onConnectWallet} className="btn-hero-primary">
                <Wallet size={18} />
                <span>Hubungkan Dompet</span>
              </button>
            )}

            <button
              onClick={fetchArtworks}
              className="btn-hero-secondary"
              disabled={isRefreshing}
              title="Sinkronkan dengan Blockchain"
            >
              <RefreshCw size={17} className={isRefreshing ? "spin-animate" : ""} />
              <span>{isRefreshing ? "Sinkron..." : "Sinkronisasi"}</span>
            </button>
          </div>
        </div>

        {/* Counter Statistik */}
        <div className="hero-stats-panel">
          <div className="stat-card">
            <span className="stat-number">{artworks.length}</span>
            <span className="stat-label">Karya Terdaftar</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-card">
            <span className="stat-number">3</span>
            <span className="stat-label">Ragam Media Seni</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-card">
            <span className="stat-number">100%</span>
            <span className="stat-label">Desentral IPFS</span>
          </div>
        </div>
      </section>

      {/* Toolbar Filter & Pencarian */}
      <section className="gallery-controls-section" id="koleksi-karya">
        {/* Kategori Tabs */}
        <div className="category-pill-group">
          {CATEGORIES.map((cat) => {
            const count = countCategory(cat);
            const active = filterCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`category-pill-btn ${active ? "active" : ""}`}
              >
                <span>{cat}</span>
                <span className="category-count-badge">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari judul, kata kunci, atau nomor Token ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input-field"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="btn-clear-search">
              &times;
            </button>
          )}
        </div>
      </section>

      {/* Grid Kartu Karya */}
      <section className="gallery-grid-section">
        {loading ? (
          <div className="gallery-loading-state">
            <div className="spinner-glow"></div>
            <p>Memuat karya dari jaringan terdesentralisasi...</p>
          </div>
        ) : filteredArtworks.length === 0 ? (
          <div className="gallery-empty-state">
            <div className="empty-icon-box">
              <Filter size={36} />
            </div>
            <h3>Karya tidak ditemukan</h3>
            <p>
              Tidak ada karya pada kategori <strong>{filterCategory}</strong> yang sesuai dengan kata pencarian
              kamu.
            </p>
            <button
              onClick={() => {
                setFilterCategory("Semua");
                setSearchQuery("");
              }}
              className="btn-reset-filters"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="artworks-masonry-grid">
            {filteredArtworks.map((art) => (
              <ArtworkCard
                key={art.uniqueId || `${art.isLiveOnChain ? "chain" : "mock"}-${art.tokenId}`}
                art={art}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
