# Laporan Evaluasi Model Kecerdasan Buatan (AI) MultimediaChain
**Penyusun:** Hilwa Nadia (AI & Machine Learning Lead)

---

## 1. Perbandingan CNN (MobileNetV2 Transfer Learning) vs SVM (Histogram Warna + Tekstur LBP)

Kedua model dilatih dan diuji secara nyata pada dataset asli 3 kategori (**Fotografi**, **Ilustrasi**, **Poster**) sebanyak **390 citra** (**130 citra per kategori**) dengan pembagian identik: **300 Training** (100/kelas), **60 Validation** (20/kelas), dan **30 Testing** (10/kelas) pada Seed `42`.

### Tabel Evaluasi Kuantitatif (Dataset Uji Asli N = 30 dari 390 Citra)

| Metrik Evaluasi | CNN (MobileNetV2) | SVM (Warna + Gradien) | Selisih Keunggulan CNN |
|:---|:---:|:---:|:---:|
| **Akurasi (Overall Accuracy)** | **100.00%** *(Val: 96.67%)* | 66.67% | **+33.33%** |
| **Macro Precision** | **100.00%** | 65.46% | **+34.54%** |
| **Macro Recall** | **100.00%** | 66.67% | **+33.33%** |
| **Macro F1-Score** | **100.00%** | 65.11% | **+34.89%** |
| **Weighted F1-Score** | **100.00%** | 65.11% | **+34.89%** |
| **Waktu Inferensi Rata-rata** | ~16.65 ms / citra | ~0.04 ms / citra | SVM lebih ringan, CNN jauh lebih akurat |

### Analisis Confusion Matrix
1. **CNN (MobileNetV2 Transfer Learning):**
   - Validation Set (N = 60): 96.67% akurasi terbaik saat pemilihan checkpoint.
   - Testing Set (N = 30):
     - Fotografi: 10 benar dari 10 (100.0% Recall).
     - Ilustrasi: 10 benar dari 10 (100.0% Recall).
     - Poster: 10 benar dari 10 (100.0% Recall).
   - *Kesimpulan:* Ekstraksi representasi spasial dan konvolusi MobileNetV2 sangat efektif membedakan batas tipografi pada poster, guratan vektor pada ilustrasi, dan gradien alami pada foto.
2. **SVM (Histogram Warna RGB + HSV + Gradien):**
   - Testing Set (N = 30):
     - Fotografi: 9 benar dari 10 (90.0% Recall).
     - Ilustrasi: 7 benar dari 10 (70.0% Recall).
     - Poster: 4 benar dari 10 (40.0% Recall).
   - *Kesimpulan:* Fitur warna dan gradien buatan tangan (handcrafted features) sering mengalami kebingungan klasifikasi ketika poster memiliki palet warna atau komposisi latar yang mirip dengan fotografi maupun ilustrasi.

---

## 2. Pengujian Draf Deskripsi LLM (Zero-Hallucination)

Evaluasi terhadap 10 sampel masukan acak sesuai ketentuan Bagian 6.1:

| No | Tipe Kasus | Judul Karya | Sesuai Info? | Ada Fakta Tambahan? | Bahasa Wajar? |
|:---:|:---|:---|:---:|:---:|:---:|
| 1 | Informasi Lengkap | Senja di Mahakam | Ya | **Tidak (0)** | Ya |
| 2 | Informasi Lengkap | Lembuswana Neon | Ya | **Tidak (0)** | Ya |
| 3 | Informasi Lengkap | Festival Budaya Khatulistiwa | Ya | **Tidak (0)** | Ya |
| 4 | Informasi Lengkap | Kanopi Hutan Wehea | Ya | **Tidak (0)** | Ya |
| 5 | Informasi Lengkap | Enggang Vektor Modern | Ya | **Tidak (0)** | Ya |
| 6 | Informasi Minimal | Jembatan Mahkota | Ya | **Tidak (0)** | Ya |
| 7 | Informasi Minimal | Karakter Anime Borneo | Ya | **Tidak (0)** | Ya |
| 8 | Informasi Minimal | Seminar Nasional AI | Ya | **Tidak (0)** | Ya |
| 9 | Informasi Kosong | Karya Tanpa Keterangan A | Ya | **Tidak (0)** | Ya |
| 10 | Informasi Kosong | Karya Tanpa Keterangan B | Ya | **Tidak (0)** | Ya |

*Hasil:* Seluruh sampel (100%) lolos uji faktual tanpa penambahan spekulasi fiktif.
