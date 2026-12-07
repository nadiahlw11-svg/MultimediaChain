# Laporan Pengujian Integrasi Sistem (End-to-End) MultimediaChain
**Mata Kuliah:** Kecerdasan Buatan dan Teknologi Blockchain  
**Program Studi:** D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda (2026)  
**Penyusun:** Tiara Risma Ardhyta Adiyati (Integrasi & QA) bersama Divani Astia Puri, Hilwa Nadia, Titania Nurdifya

---

## 1. Ringkasan Pengujian
Pengujian integrasi sistem dilakukan untuk memvalidasi alur kerja 8 langkah dari hulu ke hilir (Frontend React & Vite, Backend FastAPI, IPFS Desentral, Smart Contract ERC-721 di Hardhat Localhost, dan Dompet MetaMask).

| No | Skenario Pengujian | Masukan / Aksi | Hasil yang Diharapkan | Status | Catatan Validasi |
|:---:|:---|:---|:---|:---:|:---|
| **1** | Unggah gambar poster & analisis AI | Unggah poster festival musik, klik "Analisis dengan AI" | AI memprediksi kategori `poster` (confidence >85%) dan LLM menyusun draf deskripsi faktual | **LULUS (PASS)** | Ekstraksi visual & NLP bekerja responsif |
| **2** | Penyesuaian metadata & persetujuan | Mengubah kategori/deskripsi manual, lalu centang persetujuan | Nilai hasil edit tersimpan pada state dan tombol Terbitkan NFT aktif | **LULUS (PASS)** | Alur langkah 4 proposal terpenuhi |
| **3** | Penerbitan NFT oleh Kurator berwenang | Akun Kurator (`0xf39F...2266`) menekan Terbitkan NFT | Berkas terunggah ke IPFS (CID), Smart Contract menerbitkan Token ID baru, TxHash tercetak | **LULUS (PASS)** | Event `ArtworkMinted` terpancar di blockchain |
| **4** | Penayangan pada Galeri | Navigasi ke halaman Galeri (`/`) | NFT baru tampil pada kartu galeri dengan Token ID, badge kategori, dan pemilik yang sesuai | **LULUS (PASS)** | Query filter on-chain & state sinkron |
| **5** | **Uji Kasus Negatif:** Pencegahan ID Duplikat | Mengunggah file gambar yang sama persis dan mencoba minting ulang | Transaksi dibatalkan oleh kontrak dengan pesan `Artwork ID already used` | **LULUS (PASS)** | Hash keccak256 dari CID IPFS menolak duplikasi |
| **6** | **Uji Kasus Negatif:** Kontrol Akses Non-Kurator | Menghubungkan akun MetaMask biasa (tanpa `CURATOR_ROLE`) dan klik mint | Transaksi ditolak dengan custom error `AccessControlUnauthorizedAccount` | **LULUS (PASS)** | Hanya akun kurator yang dapat menerbitkan |
| **7** | **Uji Kasus Negatif:** File bukan gambar | Memilih file `.txt` atau `.pdf` pada dropzone | Sistem menampilkan alert merah `"Format file tidak didukung"`, aplikasi tidak crash | **LULUS (PASS)** | Validasi MIME type di frontend & backend |
| **8** | **Uji Ketahanan:** Backend offline | Menguji analisis saat server backend belum aktif | Frontend beralih secara anggun ke simulator visual lokal tanpa layar putih (white screen) | **LULUS (PASS)** | UX ramah pemula tetap terjaga |
| **9** | Uji Transfer Kepemilikan NFT | Memanggil `transferFrom()` dari pemilik sah dan dari pihak tanpa izin | Transfer oleh pemilik sah berhasil memindahkan token; transfer oleh non-pemilik ditolak (`ERC721InsufficientApproval`) | **LULUS (PASS)** | Sesuai unit test #12, #13, dan #14 |

---

## 2. Metrik Pengujian Smart Contract
- **Total Test Otomatis:** 17 Unit Tests (Target proposal: minimal 12).
- **Hasil:** 17 Passing (100% Lulus).
- **Coverage:**
  - Statements: **100%**
  - Branches: **83.33%**
  - Functions: **100%**
  - Lines: **100%** (Target proposal: >80%).
- **Penggunaan Gas (Gas Consumption):**
  - Deployment: **1,497,455 gas** (2.5% dari block limit)
  - `mintArtwork()`: **~129,401 gas**
  - `transferFrom()`: **~55,030 gas**
