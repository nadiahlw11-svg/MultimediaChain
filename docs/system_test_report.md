# Laporan Pengujian & Bukti Sistem MultimediaChain
**Mata Kuliah:** Kecerdasan Buatan dan Teknologi Blockchain  
**Program Studi:** D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda (2026)  
**Penyusun:** Tiara Risma Ardhyta Adiyati (Integrasi & QA) bersama Divani Astia Puri, Hilwa Nadia, Titania Nurdifya

---

## 1. Pemisahan Sumber Bukti Verifikasi

Bukti pengujian dan pencatatan sistem MultimediaChain dipisahkan secara tegas menjadi tiga lapisan berikut:

1. **Bukti Tinjauan Kurator & Penyimpanan IPFS Lokal (`backend/submissions.json` & `backend/ipfs_storage/`):**
   - Mencatat **23 entri pengajuan** (`17 approved`, `5 rejected`, `1 pending`).
   - Pengenal lokal antrean memakai format `sub_<10-hex>` (MD5 dari `image_cid + title`), sedangkan berkas gambar (`bafybeig...`) dan metadata JSON (`bafybeim...`) memiliki **CID SHA-256** yang tersimpan di `backend/ipfs_storage/` (**53 berkas**: 27 gambar dan 26 JSON metadata) dan diambil kembali melalui gateway IPFS lokal `GET /ipfs/{cid}`.
   - Sebaliknya, 6 entri contoh bawaan (`frontend/src/data/mockArtworks.js`) memakai ID lokal `mock-1`..`mock-6` dengan URL Unsplash dan string `ipfs://...` statis tanpa berkas di `backend/ipfs_storage/`.
2. **Bukti Pengujian Kontrak Lokal (`blockchain/test/MultimediaChain.js`):**
   - **17 Automated Unit Tests** pada Hardhat lokal (`17 passing`): **Statements 100% (10/10)**, **Functions 100% (3/3)**, **Lines 100% (11/11)**, **Branches 83,33% (5/6)** (`blockchain/coverage.json`).
   - **Konsumsi Gas (`blockchain/gasReporterOutput.json`):** Deployment **1.497.455 gas**; `mintArtwork()` tipikal/median **129.401 gas** (rentang 112.217–197.323 gas; rata-rata **148.972 gas** pada 13 pemanggilan); `transferFrom()` tipikal **55.030 gas** (rentang 55.030–55.541 gas; rata-rata **55.158 gas** pada 4 pemanggilan); `approve()` **48.686 gas**; `grantRole()` **51.513 gas**; `revokeRole()` **29.571 gas**.
   - Pengujian unit kontrak ini menggunakan **pengenal sintetis lokal** (`ethers.id("karya-...")`) dan string URI tiruan (`ipfs://cid-1`), tanpa koneksi atau pengambilan berkas dari IPFS.
3. **Bukti Pengujian Antarmuka Otomatis dengan Dompet Simulasi (`frontend/tests/frontend.spec.js`):**
   - **7 skenario Playwright black-box** (`frontend/test-results/.last-run.json`: `passed`) menggunakan **mock `window.ethereum`** (alamat Hardhat Akun #1 `0x7099...79C8`) hanya untuk menguji koneksi dompet simulasi dan pengalihan rute `/submit`, serta validasi antarmuka publik/kurasi/unggah. Pengujian Playwright ini tidak menjalankan transaksi minting on-chain dan tidak mengambil berkas dari IPFS.

*Catatan Hukum & Pembuktian:* Penerbitan token ERC-721 membuktikan pencatatan kepemilikan token dan keterikatan hash/URI terhadap berkas yang disimpan di lingkungan uji lokal, namun **tidak membuktikan keaslian karya maupun kepemilikan hak cipta secara hukum**.

---

## 2. Checklist Pengujian Integrasi Manual (9 Skenario)

Selain 7 uji otomatis Playwright di atas, checklist pengujian integrasi interaktif pada lingkungan lokal (React + FastAPI + IPFS lokal + Hardhat + MetaMask) mencakup 9 skenario berikut:

| No | Skenario Pengujian | Masukan / Aksi | Hasil yang Diharapkan | Status | Catatan Validasi |
|:---:|:---|:---|:---|:---:|:---|
| **1** | Unggah gambar poster & analisis AI | Unggah poster, klik "Analisis Karya" | MobileNetV2 memprediksi `poster` dan penyusun draf berbasis templat menyusun draf awal | **LULUS (PASS)** | Klasifikasi & templat draf bekerja lokal |
| **2** | Penyesuaian metadata & pengajuan | Ubah kategori/deskripsi manual, lalu ajukan ke Meja Kurasi | Nilai hasil edit tersimpan di `submissions.json` dengan status `pending` | **LULUS (PASS)** | Pengajuan mendapat ID lokal `sub_...` & `image_cid` |
| **3** | Penerbitan NFT oleh Kurator berwenang | Akun Kurator (`0xf39F...2266`) menekan Setujui & Terbitkan NFT | Berkas gambar diambil dari `/ipfs/{cid}`, metadata JSON disimpan dengan `metadataCid`, Smart Contract mencetak Token ID | **LULUS (PASS)** | Event `ArtworkMinted` terpancar di Hardhat |
| **4** | Penayangan pada Galeri | Navigasi ke halaman Galeri (`/`) | NFT baru tampil pada kartu galeri dengan Token ID, badge kategori, dan pemilik yang sesuai | **LULUS (PASS)** | Query event on-chain & metadata `/ipfs/{cid}` sinkron |
| **5** | **Uji Kasus Negatif:** Pencegahan ID Duplikat | Mengunggah file gambar yang sama persis dan mencoba minting ulang | Transaksi dibatalkan oleh kontrak dengan pesan `Artwork ID already used` | **LULUS (PASS)** | Hash keccak256 dari CID IPFS menolak duplikasi |
| **6** | **Uji Kasus Negatif:** Kontrol Akses Non-Kurator | Menghubungkan akun tanpa `CURATOR_ROLE` dan mengakses/mencoba mint | Akses Meja Kurasi dibatasi UI dan transaksi kontrak ditolak `AccessControlUnauthorizedAccount` | **LULUS (PASS)** | Teruji di UI dan unit test kontrak #7 |
| **7** | **Uji Kasus Negatif:** File bukan gambar | Memilih file `.txt` pada dropzone `/submit` | Sistem menampilkan alert `"Format file tidak didukung"`, aplikasi tidak crash | **LULUS (PASS)** | Teruji otomatis pada Playwright skenario #6 |
| **8** | **Uji Ketahanan:** Backend offline | Menguji alur saat server backend tidak aktif | Frontend beralih ke fallback lokal tanpa white screen | **LULUS (PASS)** | UX tetap terjaga |
| **9** | Uji Transfer Kepemilikan NFT | Memanggil `transferFrom()` dari pemilik sah dan dari pihak tanpa izin | Transfer sah memindahkan token; non-pemilik ditolak (`ERC721InsufficientApproval`) | **LULUS (PASS)** | Terverifikasi pada unit test kontrak #12–#14 |
