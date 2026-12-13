# Analisis Proyek & Prompt Artikel: MultimediaChain

Dokumen ini berisi analisis menyeluruh terhadap proyek **MultimediaChain** beserta *prompt* siap pakai untuk menghasilkan artikel (blog teknis, Medium, portofolio, atau publikasi kampus) menggunakan LLM.

---

## 1. Analisis Proyek MultimediaChain

### Gambaran Umum
**MultimediaChain** adalah platform galeri karya multimedia digital (NFT) yang menggabungkan **Kecerdasan Buatan (AI)** dan **Teknologi Blockchain** untuk membantu kreator pemula mengelola, mendeskripsikan, dan menerbitkan karya seni digital secara terkurasi dan terdesentralisasi.

Proyek ini dikembangkan oleh Tim 5A Program Studi D4 Teknik Informatika Multimedia, Politeknik Negeri Samarinda (2026):
- **Divani Astia Puri** — Frontend Lead (React + Vite, UI/UX, integrasi Ethers.js)
- **Hilwa Nadia** — AI Lead (Dataset, CNN MobileNetV2, SVM, Evaluasi & LLM)
- **Titania Nurdifya Eka Sasti** — Blockchain Lead (Smart Contract ERC-721, RBAC, Anti-Duplikasi, IPFS)
- **Tiara Risma Ardhyta Adiyati** — Integration & QA Lead (Integrasi sistem, E2E Testing, Deployment)

### Arsitektur & Alur Kerja (8 Langkah)
1. **Unggah Karya:** Kreator mengunggah citra (Fotografi, Ilustrasi, atau Poster) melalui antarmuka React + Vite.
2. **Klasifikasi Otomatis (AI):** Backend FastAPI menjalankan model **CNN MobileNetV2** (Transfer Learning PyTorch) untuk memprediksi kategori karya beserta tingkat keyakinan (*confidence*).
3. **Draf Deskripsi (LLM):** Model bahasa menyusun draf deskripsi karya 2–3 kalimat berbahasa Indonesia secara faktual berdasarkan input kreator (*Zero-Hallucination*).
4. **Kurasi & Persetujuan:** Kreator/kurator meninjau hasil AI, melakukan penyesuaian jika perlu, dan menyetujui metadata.
5. **Penyimpanan Terdesentralisasi (IPFS):** Berkas gambar dan metadata JSON disimpan ke IPFS (gateway lokal + Pinata Cloud) untuk memperoleh Content Identifier (CID).
6. **Otorisasi Dompet (MetaMask):** Kurator menyetujui transaksi melalui MetaMask pada jaringan *Hardhat Localhost* (Chain ID `31337`).
7. **Validasi & Minting Smart Contract (ERC-721):** Kontrak `MultimediaChain.sol` memverifikasi peran `CURATOR_ROLE` (`AccessControl`) dan keunikan karya menggunakan hash `keccak256` dari CID IPFS (`artworkIdUsed`) agar karya duplikat ditolak.
8. **Penayangan Galeri & Transfer:** NFT tampil di galeri lengkap dengan detail metadata, Token ID, serta fitur transfer kepemilikan (`transferFrom`).

### Stack Teknologi
- **Frontend:** React 18, Vite 5, Ethers.js v6, Lucide React, Playwright (E2E)
- **Backend & AI:** Python, FastAPI, PyTorch (MobileNetV2 Transfer Learning), Scikit-learn (SVM pembanding), LLM untuk deskripsi faktual, IPFS lokal + Pinata Cloud
- **Blockchain:** Solidity, Hardhat, OpenZeppelin (`ERC721URIStorage`, `AccessControl`), MetaMask

### Metrik Kunci & Keunggulan Terverifikasi
- **Performa AI (Dataset 390 citra: 130 per kelas — Fotografi, Ilustrasi, Poster; split 300 train / 60 val / 30 test):**
  - **CNN (MobileNetV2):** Akurasi Validasi **96,67%**, Akurasi Uji **100,00%** (Macro Precision, Recall, dan F1-Score **100,00%**), waktu inferensi ~**16,65 ms/citra**.
  - **SVM (Histogram Warna RGB+HSV + Gradien):** Akurasi Uji **66,67%** (Macro F1-Score **65,11%**), waktu inferensi ~**0,04 ms/citra**.
  - **Uji LLM:** 10 sampel skenario (informasi lengkap, minimal, dan kosong) **100% bebas halusinasi fakta**.
- **Keamanan & Pengujian Smart Contract:**
  - **17 Automated Unit Tests** lulus 100% di Hardhat.
  - **Code Coverage:** **100% Statements**, **100% Lines**, **100% Functions**, **83,33% Branches**.
  - **Konsumsi Gas:** Deployment **1.497.455 gas**, `mintArtwork()` ~**129.401 gas**, `transferFrom()` ~**55.030 gas**.
- **Ketahanan Sistem (E2E):**
  - 9 skenario uji E2E lulus, termasuk penolakan ID duplikat (`Artwork ID already used`), penolakan non-kurator (`AccessControlUnauthorizedAccount`), validasi tipe file, dan *fallback* elegan jika backend AI sedang offline.

### Sudut Pandang Menarik untuk Artikel
1. **Sinergi AI + Web3 yang Praktis:** AI bukan sekadar tempelan, melainkan menyelesaikan masalah nyata kreator pemula (klasifikasi kategori otomatis dan penulisan deskripsi tanpa halusinasi) sebelum masuk ke proses minting NFT yang permanen.
2. **Pembuktian Empiris Model AI:** Perbandingan nyata antara *handcrafted features* (SVM) vs *deep transfer learning* (MobileNetV2) pada domain seni visual (terutama tantangan membedakan poster berteks dari ilustrasi dan fotografi).
3. **Desain Keamanan & Anti-Duplikasi On-Chain:** Kombinasi `AccessControl` (`CURATOR_ROLE`) dan hashing `keccak256(CID)` untuk mencegah spam dan duplikasi aset digital.

---

## 2. Prompt Siap Pakai untuk Membuat Artikel

Salin *prompt* di bawah ini ke asisten AI (Claude, ChatGPT, Gemini, dll.) untuk menghasilkan artikel yang akurat dan menarik.

```markdown
Bertindaklah sebagai penulis teknologi berpengalaman (Technical Writer & Tech Blogger) yang ahli di bidang Kecerdasan Buatan (AI) dan Web3/Blockchain.

Tugasmu adalah menulis sebuah artikel yang informatif, terstruktur, menarik, dan akurat berdasarkan data proyek **MultimediaChain** di bawah ini. Jangan mengarang angka, fitur, atau klaim di luar fakta yang diberikan, dan jangan menyertakan data pribadi sensitif seperti NIM atau alamat email.

### Target Pembaca & Gaya Penulisan
- **Target Pembaca:** Mahasiswa IT, developer web, pegiat AI/ML, dan pemula Web3 yang ingin memahami cara mengintegrasikan AI dan Blockchain dalam satu aplikasi nyata.
- **Gaya Bahasa:** Bahasa Indonesia yang komunikatif, profesional, namun tetap ramah pemula (hindari jargon berlebihan tanpa penjelasan singkat).
- **Format:** Artikel blog teknis (setara Medium / Dev.to) dengan panjang sekitar 1.200–1.600 kata, lengkap dengan subjudul, poin-poin ringkas, dan tabel perbandingan jika relevan.

### Fakta & Data Proyek MultimediaChain
- **Nama Proyek:** MultimediaChain — Galeri Karya Multimedia Digital Berbasis Kecerdasan Buatan dan Teknologi Blockchain.
- **Konteks:** Proyek Akhir Terpadu Mata Kuliah Kecerdasan Buatan dan Teknologi Blockchain, Program Studi D4 Teknik Informatika Multimedia, Politeknik Negeri Samarinda (2026).
- **Tim Pengembang:** Divani Astia Puri (Frontend Lead), Hilwa Nadia (AI Lead), Titania Nurdifya Eka Sasti (Blockchain Lead), Tiara Risma Ardhyta Adiyati (Integration & QA Lead).
- **Masalah yang Diselesaikan:** Kreator pemula sering kesulitan mengkategorikan karya, menulis deskripsi yang menarik, serta memahami proses penerbitan NFT yang aman dari duplikasi.
- **Alur Sistem (8 Langkah):**
  1. Kreator mengunggah gambar (Fotografi, Ilustrasi, atau Poster) di frontend React 18 + Vite 5.
  2. Backend FastAPI mengklasifikasikan gambar menggunakan CNN MobileNetV2 (PyTorch).
  3. LLM menyusun draf deskripsi 2–3 kalimat berbahasa Indonesia secara faktual (Zero-Hallucination).
  4. Kreator/kurator meninjau dan menyetujui metadata.
  5. Gambar dan metadata JSON disimpan ke IPFS (gateway lokal + Pinata Cloud) untuk mendapatkan CID.
  6. Kurator menyetujui transaksi melalui MetaMask (jaringan Hardhat Localhost, Chain ID 31337).
  7. Smart contract Solidity `MultimediaChain.sol` (ERC-721 `ERC721URIStorage`) memvalidasi hak akses `CURATOR_ROLE` (`AccessControl`) dan mencegah duplikasi karya dengan hash `keccak256` dari CID IPFS (`artworkIdUsed`), lalu mencetak NFT.
  8. NFT tampil di galeri dan mendukung transfer kepemilikan (`transferFrom`).
- **Hasil Evaluasi AI (Dataset 390 citra asli: 130 per kategori; 300 train, 60 validasi, 30 uji):**
  - CNN MobileNetV2 (Transfer Learning): Akurasi validasi 96,67%, Akurasi uji 100,00%, Macro F1-Score 100,00%, waktu inferensi ~16,65 ms/citra.
  - SVM (Histogram Warna RGB+HSV + Gradien): Akurasi uji 66,67%, Macro F1-Score 65,11%, waktu inferensi ~0,04 ms/citra.
  - Kesimpulan AI: MobileNetV2 jauh lebih unggul dalam membedakan tipografi poster, guratan ilustrasi, dan gradien fotografi dibandingkan fitur warna buatan tangan pada SVM.
  - Pengujian LLM: 10 sampel (informasi lengkap, minimal, kosong) lulus 100% tanpa halusinasi fakta.
- **Hasil Pengujian Blockchain & Sistem:**
  - 17 automated unit test lulus 100% di Hardhat.
  - Code coverage: 100% Statements, 100% Lines, 100% Functions, 83,33% Branches.
  - Konsumsi gas: Deployment 1.497.455 gas, `mintArtwork()` ~129.401 gas, `transferFrom()` ~55.030 gas.
  - 9 skenario uji End-to-End lulus (termasuk penolakan duplikat, penolakan non-kurator, validasi tipe file, dan fallback UI saat backend offline).

### Struktur Artikel yang Diharapkan
1. **Judul yang Menarik** (berikan 3 opsi judul alternatif di awal).
2. **Pendahuluan:** Latar belakang mengapa integrasi AI dan Blockchain relevan untuk galeri karya digital dan kreator pemula.
3. **Mengenal MultimediaChain & Arsitektur 8 Langkah:** Penjelasan alur dari unggah gambar hingga NFT tampil di galeri.
4. **Peran AI: MobileNetV2 vs SVM & LLM Anti-Halusinasi:** Bahas mengapa Transfer Learning mengalahkan SVM pada dataset citra seni, serta pentingnya deskripsi faktual.
5. **Keamanan Blockchain: ERC-721, Kurator, dan Anti-Duplikasi IPFS:** Jelaskan bagaimana smart contract menjaga keaslian karya.
6. **Hasil Pengujian & Kualitas Sistem:** Sajikan ringkasan metrik uji AI, coverage smart contract, dan uji ketahanan E2E.
7. **Penutup:** Kesimpulan, pembelajaran dari kolaborasi tim, dan potensi pengembangan ke depan (misalnya deployment ke testnet/mainnet publik).
```

---

## 3. Variasi Tambahan (Opsional)

Jika ingin membuat versi **Bahasa Inggris** (untuk Medium/LinkedIn internasional) atau versi **Ringkas untuk LinkedIn Post**, tambahkan instruksi berikut di akhir *prompt* di atas:
- **Versi LinkedIn:** *"Ringkas artikel di atas menjadi satu postingan LinkedIn sepanjang 200–250 kata dengan hook yang kuat, 4 poin pencapaian utama, dan call-to-action di akhir."*
- **Versi Bahasa Inggris:** *"Tulis seluruh artikel dalam Bahasa Inggris yang natural dan profesional untuk audiens pengembang global di Medium."*
