# Panduan Deployment & Konfigurasi MultimediaChain
**Politeknik Negeri Samarinda — D4 Teknik Informatika Multimedia (2026)**

---

## 1. Arsitektur Lingkungan Pengembangan
MultimediaChain dirancang dengan 3 pilar layanan utama yang saling terhubung:
1. **Blockchain Jaringan Lokal (Hardhat Node)** — Port `8545` (Chain ID: `31337`).
2. **Backend AI & Gateway IPFS (Python FastAPI)** — Port `8000`.
3. **Frontend Antarmuka Pengguna (React + Vite)** — Port `5173`.

---

## 2. Cara Menjalankan Ketiga Layanan

### Terminal 1: Blockchain Lokal Hardhat
```bash
cd blockchain
npm install
npx hardhat node
```
*Catatan:* Node ini akan mencetak 20 akun uji dengan 10.000 ETH palsu. Akun `#0` (`0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`) adalah Admin dan Kurator default.

### Terminal 2: Deployment Kontrak & Server Backend AI
```bash
# 1. Deploy Kontrak ke Jaringan Lokal (Otomatis mengekspor ABI & Alamat ke Frontend)
cd blockchain
npx hardhat run scripts/deploy.js --network localhost

# 2. Jalankan Backend FastAPI
cd ../backend
source venv/bin/activate    # Di Windows: venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

### Terminal 3: Frontend Website
```bash
cd frontend
npm install
npm run dev
```
Akses antarmuka website melalui peramban: `http://localhost:5173`.

---

## 3. Konfigurasi Dompet MetaMask untuk Pemula

1. **Pasang Ekstensi MetaMask** pada Google Chrome, Brave, atau Edge melalui situs resmi [metamask.io](https://metamask.io).
2. **Tambahkan Jaringan Hardhat Localhost**:
   - Nama Jaringan: `Hardhat Localhost`
   - URL RPC: `http://127.0.0.1:8545`
   - ID Rantai (Chain ID): `31337`
   - Simbol Mata Uang: `ETH`
3. **Impor Akun Kurator (Akun #0)**:
   - Salin Private Key Akun #0 dari terminal Hardhat:
     `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
   - Di MetaMask, klik ikon profil -> **Import Account** -> Tempel Private Key tersebut.
   - *Peringatan:* Kunci privat ini khusus pengujian lokal dan tidak boleh digunakan pada mainnet dengan aset riil!
