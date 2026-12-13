# Laporan Evaluasi Model Kecerdasan Buatan (AI) MultimediaChain
**Penyusun:** Hilwa Nadia (AI & Machine Learning Lead)

---

## 1. Perbandingan Deskriptif CNN (MobileNetV2 Transfer Learning) vs SVM (Histogram Warna + Gradien)

Kedua model dilatih dan dievaluasi pada **Dataset MultimediaChain v1.0** (`Dataset_MultimediaChain.zip`, arsip 26 November 2026; tercatat pada `backend/dataset_sources.csv` sebanyak 390 baris) untuk 3 kategori (**Fotografi**, **Ilustrasi**, **Poster**) sebanyak **390 citra** (**130 citra per kategori**) dengan pembagian identik (`SEED = 42` pada `backend/evaluate_models.py`): **300 Training** (100/kelas; 76,92%), **60 Validation** (20/kelas; 15,38%), dan **30 Testing** (10/kelas; 7,69%). Log metrik tersimpan di `backend/evaluation_report.json` (4 Desember 2026).

### Tabel Evaluasi Kuantitatif (Hasil Deskriptif pada N = 30 Citra Uji)

| Metrik Evaluasi | CNN (MobileNetV2) | SVM (Warna + Gradien) | Selisih Deskriptif (N = 30) |
|:---|:---:|:---:|:---:|
| **Akurasi (Overall Accuracy)** | **100,00% (30/30)** *(Val: 96,67%)* | **66,67% (20/30)** | **+33,33 poin persentase** |
| **Macro Precision** | **100,00%** | 65,46% | **+34,54 poin persentase** |
| **Macro Recall** | **100,00%** | 66,67% | **+33,33 poin persentase** |
| **Macro F1-Score** | **100,00%** | 65,11% | **+34,89 poin persentase** |
| **Weighted F1-Score** | **100,00%** | 65,11% | **+34,89 poin persentase** |
| **Waktu Inferensi Rata-rata** | 12,75 ms / citra | 0,02 ms / citra | +12,73 ms / citra |

*Catatan metodologis:* Selisih skor di atas dilaporkan sebagai **hasil deskriptif pada 30 gambar uji** (`N = 30`), bukan perbedaan yang diuji signifikansinya secara statistik maupun klaim keunggulan umum di luar sampel uji ini.

### Analisis Confusion Matrix (`cm_CNN_test.png` dan `cm_SVM_test.png`)
1. **CNN (MobileNetV2 Transfer Learning):**
   - Validation Set (`N = 60`): **96,67%** akurasi terbaik saat pemilihan checkpoint dari 10 epoch pelatihan (`AdamW`, `lr = 3e-4`, `weight_decay = 1e-4`, `CosineAnnealingLR`).
   - Testing Set (`N = 30`), matriks `[[10, 0, 0], [0, 10, 0], [0, 0, 10]]`:
     - Fotografi: 10 benar dari 10 (100,0% Recall).
     - Ilustrasi: 10 benar dari 10 (100,0% Recall).
     - Poster: 10 benar dari 10 (100,0% Recall).
2. **SVM (51 Fitur: Histogram RGB 48-dim + HSV 2-dim + Gradien 1-dim, RBF C=10):**
   - Testing Set (`N = 30`), matriks `[[9, 0, 1], [1, 7, 2], [3, 3, 4]]`:
     - Fotografi: 9 benar dari 10 (90,0% Recall; 1 salah diprediksi sebagai poster).
     - Ilustrasi: 7 benar dari 10 (70,0% Recall; 1 sebagai fotografi, 2 sebagai poster).
     - Poster: 4 benar dari 10 (40,0% Recall; 3 sebagai fotografi, 3 sebagai ilustrasi).
   - *Observasi deskriptif:* Fitur warna dan gradien manual pada 30 sampel uji ini sering tertukar ketika poster memiliki palet warna atau komposisi latar yang mirip dengan fotografi maupun ilustrasi.

---

## 2. Pemeriksaan Fungsi Penyusun Draf Berbasis Templat (`generate_faithful_description`)

Skrip `backend/test_llm_descriptions.py` memanggil langsung fungsi Python deterministik `generate_faithful_description()` di `backend/main.py` — **skrip ini tidak memanggil LLM dan tidak mengukur penambahan fakta** (variabel `is_faithful` dan `has_hallucination` bernilai tetap di dalam skrip, sementara pemeriksaan otomatis yang dijalankan hanya memeriksa panjang kata minimal `>= 8` kata serta kecocokan kata awal jika `info` tidak kosong).

Kalimat `"Karya ini dipublikasikan secara resmi melalui galeri MultimediaChain."` yang sebelumnya muncul pada templat masukan kosong sebelum persetujuan kurator telah dihapus dari `backend/main.py` dan diganti dengan kalimat draf netral pra-kurasi. Berikut ringkasan 10 masukan uji untuk **pemeriksaan fungsi templat**:

| No | Tipe Kasus | Judul Karya | Kategori | Panjang Kata >= 8? | Kata Awal Info Tercakup? |
|:---:|:---|:---|:---|:---:|:---:|
| 1 | Informasi Lengkap | Senja di Mahakam | fotografi | Ya | Ya |
| 2 | Informasi Lengkap | Lembuswana Neon | ilustrasi | Ya | Ya |
| 3 | Informasi Lengkap | Festival Budaya Khatulistiwa | poster | Ya | Ya |
| 4 | Informasi Lengkap | Kanopi Hutan Wehea | fotografi | Ya | Ya |
| 5 | Informasi Lengkap | Enggang Vektor Modern | ilustrasi | Ya | Ya |
| 6 | Informasi Minimal | Jembatan Mahkota | fotografi | Ya | Ya |
| 7 | Informasi Minimal | Karakter Anime Borneo | ilustrasi | Ya | Ya |
| 8 | Informasi Minimal | Seminar Nasional AI | poster | Ya | Ya |
| 9 | Informasi Kosong | Karya Tanpa Keterangan A | fotografi | Ya | N/A (cabang kosong) |
| 10 | Informasi Kosong | Karya Tanpa Keterangan B | ilustrasi | Ya | N/A (cabang kosong) |

*Catatan:* Pemeriksaan 10 masukan ini semata-mata memverifikasi perilaku cabang templat (masukan lengkap, minimal, dan kosong) serta kelengkapan field judul/kategori/catatan kreator pada keluaran teks.
