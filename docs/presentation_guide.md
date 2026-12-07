# Panduan Presentasi & Tanya Jawab Ujian MultimediaChain
**Dosen Pengampu:** Muhammad Farman Andrijasa  
**Program Studi:** D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda (2026)

---

## 1. Ringkasan Singkat Setiap Anggota (Elevator Pitch 30 Detik)

### Divani Astia Puri (Frontend & UI/UX)
> *"Saya bertanggung jawab atas antarmuka pengguna MultimediaChain menggunakan React dan Vite. Saya merancang UI estetis bernuansa dark luxury yang mudah dipahami pemula. Pengguna dapat mengunggah gambar, melihat hasil prediksi AI MobileNetV2 dan draf deskripsi LLM, menyetujuinya, lalu setelah di-mint oleh kurator, karya tampil di galeri lengkap dengan nomor Token ID, pemilik, dan status transaksi on-chain."*

### Hilwa Nadia (AI & Machine Learning)
> *"Saya menyiapkan dataset asli sebanyak 390 citra (130 per kategori: fotografi, ilustrasi, poster), dibagi menjadi 300 Training, 60 Validation, dan 30 Testing, lalu melatih model transfer learning CNN MobileNetV2 dan model pembanding SVM berbasis histogram warna dan gradien. Pada pengujian nyata, CNN MobileNetV2 meraih akurasi validasi 96.67% dan akurasi uji 100.00%, mengungguli jauh model SVM sebesar 66.67% (+33.33%). Selain itu, saya merancang fitur LLM draf deskripsi yang diuji bebas halusinasi."*

### Titania Nurdifya Eka Sasti (Smart Contract & IPFS)
> *"Saya mengembangkan smart contract Solidity ERC-721 dengan kontrol peran AccessControl (`CURATOR_ROLE`), pencegahan duplikasi karya melalui hash keccak256 dari CID IPFS, serta integrasi dompet MetaMask. Kontrak telah diuji dengan 17 automated tests, meraih 100% statement and line coverage, serta mencatat konsumsi gas minting rata-rata 129.401 gas."*

### Tiara Risma Ardhyta Adiyati (Integrasi & QA)
> *"Saya mengintegrasikan ketiga komponen utama—Frontend React, Backend AI FastAPI, dan Smart Contract Hardhat—ke dalam satu repositori terpadu. Saya melakukan pengujian sistem end-to-end melalui 9 skenario termasuk kasus gagal seperti ID duplikat dan penolakan akun non-kurator, serta menyusun dokumentasi dan bukti deployment."*

---

## 2. Pertanyaan Dosen yang Sering Muncul & Cara Menjawabnya

**Q1: Mengapa karya harus disetujui kurator sebelum di-mint ke blockchain?**  
*Jawaban:* Model AI memiliki kemungkinan salah prediksi dan LLM bisa menghasilkan kalimat yang kurang sesuai. Tahap kurasi (Langkah 4 alur sistem) adalah mekanisme *Human-in-the-Loop* untuk memastikan hanya metadata berkualitas dan terverifikasi yang tercatat secara permanen di blockchain yang bersifat *immutable* (tidak dapat diubah).

**Q2: Mengapa file gambar tidak disimpan langsung di dalam Smart Contract?**  
*Jawaban:* Menyimpan data biner gambar berukuran megabyte di blockchain membutuhkan biaya gas komputasi yang sangat mahal. Oleh karena itu, arsitektur terbaik adalah menyimpan gambar dan metadata JSON di IPFS (penyimpanan terdesentralisasi), lalu hanya menyimpan alamat hash uniknya (Content Identifier / CID) sebagai `tokenURI` di smart contract.

**Q3: Bagaimana cara sistem memastikan karya yang sama tidak di-mint dua kali?**  
*Jawaban:* Pada fungsi `mintArtwork`, smart contract menerima parameter `artworkId` yang diturunkan dari `keccak256(imageCid)`. Kontrak memiliki mapping `artworkIdUsed[artworkId]`. Jika gambar yang sama diunggah ulang, CID yang dihasilkan akan identik, sehingga smart contract menolak transaksi dengan pesan `"Artwork ID already used"`.

**Q4: Mengapa CNN (MobileNetV2) lebih unggul daripada SVM?**  
*Jawaban:* SVM hanya mengandalkan fitur buatan tangan seperti histogram warna global dan tekstur LBP, yang kesulitan mengenali struktur layout spasial kompleks antara poster dan ilustrasi. Sebaliknya, MobileNetV2 memanfaatkan lapisan konvolusi mendalam yang mampu mengekstraksi representasi fitur hierarkis tingkat tinggi dari citra digital.

**Q5: Bagaimana sistem memisahkan hak akses antara Kreator dan Kurator tanpa akun database Web2?**  
*Jawaban:* MultimediaChain menggunakan prinsip Web3 terdesentralisasi:
- **Kreator** beroperasi di halaman **Kirim Karya (`/submit`)** tanpa memerlukan hak akses blockchain khusus. Kreator cukup mengunggah karya, memanfaatkan inferensi AI (MobileNetV2 dan LLM), lalu mengajukannya ke antrean kurasi.
- **Kurator** beroperasi di halaman **Meja Kurasi (`/curate`)** dengan otentikasi kriptografis dompet MetaMask yang memiliki peran `CURATOR_ROLE` pada smart contract OpenZeppelin AccessControl. Hanya kurator yang dapat memanggil fungsi `mintArtwork` untuk mengesahkan karya ke blockchain.

**Q6: Bagaimana kepemilikan NFT diberikan kepada Kreator saat Kurator melakukan minting?**  
*Jawaban:* Pada fungsi `mintArtwork(address to, bytes32 artworkId, string uri)`, parameter `to` menentukan penerima hak milik NFT di blockchain. Di formulir pengajuan, Kreator dapat mencantumkan alamat dompet MetaMask pribadinya (`creator_wallet`). Saat kurator menyetujui, smart contract akan langsung mencetak NFT atas nama dompet sang kreator, sementara kurator bertindak sebagai penjamin (*verifier*) dan pembayar gas fee.
