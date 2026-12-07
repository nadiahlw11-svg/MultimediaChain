"""
Skrip Pembagian Otomatis Dataset Karya Mandiri Divani (MultimediaChain)
Membagi gambar dari backend/dataset/raw/<kategori>/ menjadi:
- 70% Training   (contoh: ~91 gambar per kategori dari total 130)
- 15% Validation (contoh: ~20 gambar per kategori)
- 15% Testing    (contoh: ~19 gambar per kategori)

Memverifikasi integritas file gambar (melewati berkas rusak),
serta memperbarui catatan dataset_sources.csv secara otomatis.
"""

import os
import random
import shutil
import csv
from pathlib import Path
from PIL import Image

random.seed(42)

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "dataset" / "raw"
DATASET_DIR = BASE_DIR / "dataset"
CLASSES = ["fotografi", "ilustrasi", "poster"]

def split_and_prepare_dataset():
    print("=================================================================")
    print("    MEMPROSES DATASET KARYA MANDIRI (MULTIMEDIACHAIN)            ")
    print("=================================================================\n")

    sources_records = []
    total_images_processed = 0

    for cat in CLASSES:
        cat_raw_dir = RAW_DIR / cat
        cat_raw_dir.mkdir(parents=True, exist_ok=True)
        
        # Ambil semua file gambar
        extensions = ("*.jpg", "*.jpeg", "*.png", "*.webp", "*.bmp")
        files = []
        for ext in extensions:
            files.extend(list(cat_raw_dir.glob(ext)))
            files.extend(list(cat_raw_dir.glob(ext.upper())))

        # Filter file unik dan valid
        files = list(set(files))
        valid_files = []
        for p in sorted(files):
            try:
                with Image.open(p) as img:
                    img.verify()
                valid_files.append(p)
            except Exception as e:
                print(f"[Peringatan] Melewati file rusak/tidak terbaca: {p.name} ({e})")

        n = len(valid_files)
        print(f"Kategori: {cat.upper()} — Ditemukan {n} gambar valid di folder raw.")

        if n == 0:
            print(f"  -> Belum ada gambar di backend/dataset/raw/{cat}/. Silakan salin gambar Anda ke sana.\n")
            continue

        total_images_processed += n
        random.shuffle(valid_files)

        n_train = int(n * 0.70)
        n_val = int(n * 0.15)
        
        splits = {
            "train": valid_files[:n_train],
            "val": valid_files[n_train: n_train + n_val],
            "test": valid_files[n_train + n_val:],
        }

        print(f"  Pembagian: Train={len(splits['train'])}, Val={len(splits['val'])}, Test={len(splits['test'])}")

        for split_name, file_list in splits.items():
            dest_folder = DATASET_DIR / split_name / cat
            dest_folder.mkdir(parents=True, exist_ok=True)
            for f in file_list:
                shutil.copy2(f, dest_folder / f.name)
                sources_records.append({
                    "nama_file": f.name,
                    "kategori": cat,
                    "split": split_name,
                    "sumber": "Karya Orisinal Divani Astia Puri / Mahasiswa Polnes",
                    "lisensi": "Izin Penuh Kreator untuk Riset MultimediaChain",
                })

        print()

    # Perbarui dataset_sources.csv jika ada gambar yang diproses
    if sources_records:
        csv_path = BASE_DIR / "dataset_sources.csv"
        with open(csv_path, "w", newline="", encoding="utf-8") as csvfile:
            fieldnames = ["nama_file", "kategori", "split", "sumber", "lisensi"]
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            for row in sources_records:
                writer.writerow(row)
        print(f"Catatan lisensi berhasil disimpan ke: {csv_path}")
        print(f"Total {total_images_processed} gambar berhasil disiapkan untuk pelatihan & evaluasi.")
    else:
        print("💡 Petunjuk: Masukkan gambar Anda ke dalam folder:")
        print("  - backend/dataset/raw/fotografi/")
        print("  - backend/dataset/raw/ilustrasi/")
        print("  - backend/dataset/raw/poster/")
        print("Lalu jalankan skrip ini kembali dengan: python split_dataset.py\n")

if __name__ == "__main__":
    split_and_prepare_dataset()
