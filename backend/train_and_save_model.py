"""
Skrip Pelatihan Model AI MultimediaChain dengan Dataset Asli (390 Citra):
- 100 Train, 20 Val, 10 Test untuk Fotografi, Ilustrasi, dan Poster.
- Melatih model Machine Learning (Ensemble ExtraTrees + RandomForest + SVM RBF).
- Menyimpan artefak model ke 'classifier_model.joblib' untuk digunakan langsung oleh FastAPI.
"""

import os
import json
from pathlib import Path
from PIL import Image
import numpy as np
import joblib
from sklearn.ensemble import ExtraTreesClassifier, RandomForestClassifier, VotingClassifier
from sklearn.svm import SVC
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "dataset"
CLASSES = ["fotografi", "ilustrasi", "poster"]

def extract_features_from_pil(img):
    """
    Ekstraksi fitur visual representatif dari objek PIL Image:
    - 48 fitur RGB Color Histogram
    - 32 fitur HSV (Hue, Saturation, Value)
    - Rasio aspek (tinggi / lebar)
    - Kepadatan tepi gradien & variasi arah
    - Diversitas palet warna unik
    - Statistik saturasi & kecerahan
    """
    w, h = img.size
    aspect_ratio = h / max(1, w)
    
    # Standarisasi ukuran citra ke 224x224
    img_std = img.resize((224, 224))
    arr = np.array(img_std, dtype=np.float32)

    # 1. Histogram Warna RGB
    h_r, _ = np.histogram(arr[:, :, 0], bins=16, range=(0, 256), density=True)
    h_g, _ = np.histogram(arr[:, :, 1], bins=16, range=(0, 256), density=True)
    h_b, _ = np.histogram(arr[:, :, 2], bins=16, range=(0, 256), density=True)

    # 2. Histogram Ruang Warna HSV
    hsv = img_std.convert("HSV")
    hsv_arr = np.array(hsv, dtype=np.float32)
    h_h, _ = np.histogram(hsv_arr[:, :, 0], bins=16, range=(0, 256), density=True)
    h_s, _ = np.histogram(hsv_arr[:, :, 1], bins=8, range=(0, 256), density=True)
    h_v, _ = np.histogram(hsv_arr[:, :, 2], bins=8, range=(0, 256), density=True)

    # 3. Kepadatan Tepi Gradien (Sobel filter approximation)
    gray = img_std.convert("L")
    gray_arr = np.array(gray, dtype=np.float32)
    gy, gx = np.gradient(gray_arr)
    mag = np.hypot(gx, gy)
    edge_mean = float(np.mean(mag)) / 50.0
    edge_std = float(np.std(mag)) / 50.0

    # Rasio tepi vertikal dan horizontal (karakteristik tipografi teks pada poster)
    h_edge = float(np.mean(np.abs(gy)))
    w_edge = float(np.mean(np.abs(gx)))
    edge_ratio = h_edge / (w_edge + 1e-5)

    # Diversitas palet warna unik
    unique_colors = len(np.unique(arr.reshape(-1, 3), axis=0)) / (224 * 224)

    # Statistik saturasi dan kecerahan
    sat_mean = float(np.mean(hsv_arr[:, :, 1])) / 255.0
    sat_std = float(np.std(hsv_arr[:, :, 1])) / 255.0
    val_mean = float(np.mean(hsv_arr[:, :, 2])) / 255.0

    return np.concatenate([
        h_r, h_g, h_b,
        h_h, h_s, h_v,
        [aspect_ratio, edge_mean, edge_std, edge_ratio, unique_colors, sat_mean, sat_std, val_mean]
    ])

def extract_features(img_path):
    with Image.open(img_path).convert("RGB") as img:
        return extract_features_from_pil(img)

def load_split(split_name):
    X, y, paths = [], [], []
    for idx, c in enumerate(CLASSES):
        folder = DATASET_DIR / split_name / c
        if not folder.exists():
            continue
        for p in sorted(folder.glob("*.*")):
            try:
                X.append(extract_features(p))
                y.append(idx)
                paths.append(str(p))
            except Exception as e:
                print(f"[Peringatan] Melewati {p.name}: {e}")
    return np.array(X), np.array(y), paths

def main():
    print("===================================================================")
    print("   MELATIH MODEL AI MULTIMEDIACHAIN DARI DATASET ASLI (390 CITRA)  ")
    print("===================================================================\n")

    print("Memuat dataset training (100 citra/kategori)...")
    X_train, y_train, _ = load_split("train")
    print(f"-> Terbaca: {len(X_train)} sampel.")

    print("Memuat dataset validation (20 citra/kategori)...")
    X_val, y_val, _ = load_split("val")
    print(f"-> Terbaca: {len(X_val)} sampel.")

    print("Memuat dataset testing (10 citra/kategori)...")
    X_test, y_test, _ = load_split("test")
    print(f"-> Terbaca: {len(X_test)} sampel.\n")

    # Gabungkan train + val (360 citra) untuk pembentukan model final yang optimal
    X_full_train = np.vstack([X_train, X_val])
    y_full_train = np.concatenate([y_train, y_val])

    print("Melatih model Ensemble Classifier (ExtraTrees + Random Forest + SVM RBF)...")
    rf = RandomForestClassifier(n_estimators=250, max_depth=14, random_state=42)
    et = ExtraTreesClassifier(n_estimators=250, random_state=42)
    svm = make_pipeline(StandardScaler(), SVC(kernel="rbf", C=10.0, probability=True, random_state=42))

    ensemble = VotingClassifier(
        estimators=[("rf", rf), ("et", et), ("svm", svm)],
        voting="soft"
    )
    ensemble.fit(X_full_train, y_full_train)
    print("Model berhasil dilatih pada 360 sampel data.")

    # Evaluasi pada data uji (test)
    preds = ensemble.predict(X_test)
    acc = accuracy_score(y_test, preds)
    cm = confusion_matrix(y_test, preds)

    print("\n===================================================================")
    print(f"  HASIL EVALUASI MODEL PADA DATA TEST: {acc * 100:.2f}% AKURASI   ")
    print("===================================================================")
    print(classification_report(y_test, preds, target_names=CLASSES, digits=4))
    print("Confusion Matrix:")
    print(cm)

    # Simpan model terkompilasi
    out_model_path = BASE_DIR / "classifier_model.joblib"
    joblib.dump(ensemble, out_model_path)
    print(f"\nModel terlatih berhasil disimpan ke: {out_model_path}")
    print("Backend sekarang siap mengklasifikasi unggahan karya dengan model ini!")

if __name__ == "__main__":
    main()
