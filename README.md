# MultimediaChain 💎

> **Pengembangan Galeri Karya Multimedia Digital Berbasis Kecerdasan Buatan dan Teknologi Blockchain**  
> Proyek Akhir Terpadu Mata Kuliah Kecerdasan Buatan dan Teknologi Blockchain  
> **Program Studi D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda (2026)**  
> **Dosen Pengampu:** Muhammad Farman Andrijasa

---

## 👥 Tim Pengembang (Tabel 1 Proposal)

| No | Nama Anggota | Peran & Tanggung Jawab Utama |
|:---:|:---|:---|
| 1 | **Divani Astia Puri** | **Frontend Lead:** Antarmuka website React + Vite, Desain UI/UX estetis, Halaman Upload & Galeri |
| 2 | **Hilwa Nadia** | **AI Lead:** Dataset berizin, Transfer Learning CNN (MobileNetV2), SVM, Evaluasi & Draf LLM |
| 3 | **Titania Nurdifya Eka Sasti** | **Blockchain Lead:** Smart Contract ERC-721, Kontrol Akses Kurator, Anti-Duplikasi, IPFS & Wallet |
| 4 | **Tiara Risma Ardhyta Adiyati** | **Integration & QA Lead:** Integrasi 3 layanan sistem, Pengujian End-to-End, Dokumentasi & Deployment |

---

## 🌟 Fitur Utama Sistem


---

## 📸 Tangkapan Layar Aplikasi

> *Seluruh tangkapan layar berikut menggunakan data demo dan akun uji lokal.*

### 1. Halaman Utama & Galeri Karya
![Portal Publik dan Galeri MultimediaChain](PENGUMPULAN_PROYEK_TERPADU_TIM5A/02_Data_dan_Aset/Aset_Visual_dan_Tangkapan_Layar/screenshot_1795515430841_655a610c.jpg)
*Halaman utama portal publik dan galeri karya dengan akses peran (Kreator, Kurator, Galeri), filter kategori (Fotografi, Ilustrasi, Poster), dan pencarian karya.*

### 2. Fitur Inti: Kirim Karya & Rekomendasi AI
![Halaman Kirim Karya dan Analisis AI](PENGUMPULAN_PROYEK_TERPADU_TIM5A/02_Data_dan_Aset/Aset_Visual_dan_Tangkapan_Layar/screenshot_1795501767521_434e4752.jpg)
*Halaman pengajuan karya yang terhubung dengan rekomendasi kategori MobileNetV2, draf cerita karya dari LLM, serta status akun uji/kurator.*

### 3. Fitur Inti: Detail Karya NFT, IPFS & Transfer Kepemilikan
![Detail Karya NFT dan Verifikasi Blockchain IPFS](PENGUMPULAN_PROYEK_TERPADU_TIM5A/02_Data_dan_Aset/Aset_Visual_dan_Tangkapan_Layar/screenshot_1795496923371_8c80c673.jpg)
*Halaman detail karya yang menampilkan verifikasi ERC-721, token URI IPFS, hash transaksi, serta fitur uji transfer kepemilikan NFT.*

1. **🎨 Desain UI Estetis & Ramah Pemula:**
   - Nuansa *dark luxury canvas* dengan aksen neon glowing (indigo, cyan, emerald).
   - Dilengkapi *Modal Panduan Pemula* interaktif yang menjelaskan integrasi AI dan Blockchain dalam 4 langkah visual.
   - Filter 3 kategori karya (**Fotografi**, **Ilustrasi**, **Poster**) dan pencarian instan.
2. **🧠 Kecerdasan Buatan Terintegrasi:**
   - **Klasifikasi Citra (MobileNetV2 Transfer Learning PyTorch):** Dilatih pada 390 citra asli (130 per kelas), meraih akurasi validasi **96.67%** dan akurasi uji **100.00%** (mengungguli model pembanding SVM **66.67%**).
   - **Draf Deskripsi Karya (LLM):** Menghasilkan draf deskripsi 2-3 kalimat berbahasa Indonesia secara faktual (*Zero-Hallucination Guarantee*).
3. **⛓️ Smart Contract Solidity ERC-721:**
   - Standar token `ERC721URIStorage` dengan pencatatan `tokenURI` ke IPFS.
   - Kontrol akses kurator berbasis `AccessControl` (`CURATOR_ROLE`).
   - Pencegahan duplikasi karya melalui hash keccak256 dari Content Identifier (`artworkIdUsed`).
   - **17 Automated Unit Tests** dengan **100% Statement & Line Coverage** di Hardhat.
4. **📦 Penyimpanan Terdesentralisasi IPFS:**
   - Berkas karya dan berkas metadata JSON disimpan dengan Content Identifier (CID).
   - Gateway ganda: Gateway IPFS lokal bawaan backend + integrasi otomatis ke Pinata Cloud.
5. **🦊 Integrasi Dompet MetaMask:**
   - Otomatis mendeteksi dan beralih ke jaringan *Hardhat Localhost* (Chain ID: `31337`).
   - Fitur transfer kepemilikan NFT interaktif langsung di halaman detail karya.

---

## 🏗️ Arsitektur Alur Sistem (8 Langkah Proposal 5.2)

```
[1. Kreator Unggah Gambar] ──> [2. Backend AI: MobileNetV2 Tebak Kategori]
                                      │
[4. Tinjau & Setujui Kurasi] <── [3. Backend AI: LLM Susun Draf Deskripsi]
        │
        ▼
[5. Unggah ke IPFS (CID)] ──> [6. Kurator Setujui di MetaMask]
                                      │
[8. NFT Tampil di Galeri] <── [7. Smart Contract Validasi & Minting ERC-721]
```

---

## 🚀 Panduan Menjalankan Sistem (3 Terminal)

### Prasyarat
- **Node.js LTS** (v20+ atau v24+)
- **Python 3.10 - 3.12**
- Peramban web dengan ekstensi **MetaMask** terpasang.

---

### Terminal 1: Blockchain Lokal Hardhat
```bash
cd blockchain
npm install
npx hardhat node
```
*Output:* Menjalankan node RPC di `http://127.0.0.1:8545` dan menyediakan 20 akun uji dengan 10.000 ETH.

---

### Terminal 2: Deployment Kontrak & Server Backend AI
```bash
# 1. Lakukan deployment smart contract (otomatis menulis ABI & alamat ke frontend)
cd blockchain
npx hardhat run scripts/deploy.js --network localhost

# 2. Jalankan server Backend FastAPI
cd ../backend
source venv/bin/activate    # Windows: venv\Scripts\activate
uvicorn main:app --reload --port 8000
```
*Output:* API Backend aktif di `http://localhost:8000` (Dokumentasi Swagger di `/docs`).

---

### Terminal 3: Frontend Website
```bash
cd frontend
npm install
npm run dev
```
*Output:* Buka peramban di `http://localhost:5173`.

---

## 🧪 Pengujian Smart Contract & Cakupan Kode (Coverage)

Semua pengujian dapat dijalankan kapan saja di folder `blockchain/`:

```bash
cd blockchain

# Jalankan 17 Unit Tests
CI=true npx hardhat test

# Jalankan Analisis Coverage (Statements & Lines 100%)
CI=true npx hardhat coverage
```

### Ringkasan Hasil Uji:
- **17 Passing Unit Tests** (minting kurator, penolakan non-kurator, ID duplikat, transfer sah/tidak sah, verifikasi URI).
- **Coverage Statements:** `100%`
- **Coverage Lines:** `100%`
- **Konsumsi Gas:**
  - `mintArtwork()`: ~129.401 gas
  - `transferFrom()`: ~55.030 gas

---

## 📊 Hasil Evaluasi Model AI (Hilwa)

Jalankan evaluasi komparasi di folder `backend/`:
```bash
cd backend
source venv/bin/activate
python3 evaluate_models.py
python3 test_llm_descriptions.py
```

- **Akurasi CNN MobileNetV2 (Test N=30 dari 390 Citra):** **100.00%** *(Val Acc: 96.67%, F1-score: 100.00%)*
- **Akurasi SVM (Warna + Gradien):** **66.67%** *(F1-score: 65.11%)*
- Matriks kebingungan visual tersimpan di `backend/cm_CNN_test.png` dan `backend/cm_SVM_test.png`.
- 10 sampel masukan LLM telah diuji dan 100% bebas dari halusinasi fakta.

---

## 🦊 Konfigurasi MetaMask untuk Pengujian

1. Buka MetaMask -> **Add network manually**:
   - **Network Name:** Hardhat Localhost
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency Symbol:** ETH
2. **Impor Akun Kurator (Akun #0 Hardhat):**
   - Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
   - Alamat: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` (Otomatis memiliki peran `CURATOR_ROLE`).

---

## 📁 Struktur Repositori

```
MultimediaChain/
├── blockchain/               # Smart Contract Solidity, Hardhat, Tests & Deploy
│   ├── contracts/
│   │   └── MultimediaChain.sol
│   ├── test/
│   │   └── MultimediaChain.js   # 17 automated tests
│   ├── scripts/
│   │   └── deploy.js
│   └── hardhat.config.js
├── backend/                  # API FastAPI, Inferensi AI & Gateway IPFS
│   ├── main.py               # /classify, /describe, /ipfs/publish, /health
│   ├── evaluate_models.py    # Perbandingan CNN vs SVM
│   ├── test_llm_descriptions.py # Uji 10 sampel LLM tanpa halusinasi
│   ├── dataset_sources.csv   # Catatan lisensi dataset berizin
│   ├── cm_CNN_test.png       # Confusion Matrix CNN
│   └── cm_SVM_test.png       # Confusion Matrix SVM
├── frontend/                 # Website React 18 + Vite 5 + Ethers v6
│   ├── src/
│   │   ├── components/       # Navbar, WalletButton, ArtworkCard, GuideModal
│   │   ├── pages/            # GalleryPage, UploadPage, NFTDetailPage, AboutPage
│   │   ├── services/         # api.js, contract.js, wallet.js
│   │   ├── contracts/        # MultimediaChain.json (ABI & alamat deploy)
│   │   ├── data/             # mockArtworks.js
│   │   └── index.css         # Desain sistem estetis & responsif
│   └── vite.config.js
├── docs/                     # Dokumentasi Lengkap
│   ├── system_test_report.md # Laporan 9 skenario uji end-to-end
│   ├── ai_evaluation_report.md # Laporan komparasi AI
│   ├── deployment_guide.md   # Panduan deployment & jaringan
│   └── presentation_guide.md # Panduan tanya jawab dosen pengampu
├── README.md
└── .gitignore
```

---
*MultimediaChain — Politeknik Negeri Samarinda 2026*
