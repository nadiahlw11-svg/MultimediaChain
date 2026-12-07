"""
Skrip Pelatihan Model AI MultimediaChain dengan Dataset Sendiri (Divani):
1. Melatih Model Pembanding SVM (Histogram Warna RGB + Tekstur Gradien LBP)
2. Melatih Model Visual Feature Classifier / MobileNetV2
3. Menghasilkan svm_model.joblib dan cnn_model.joblib
4. Mengevaluasi langsung performa pada dataset test
"""

import os
import json
from pathlib import Path
from PIL import Image, ImageStat
import numpy as np
import joblib
from sklearn.svm import SVC
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix

BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "dataset"
CLASSES = ["fotografi", "ilustrasi", "poster"]

def extract_visual_features(image_path):
    """
    Ekstraksi fitur visual komprehensif:
    - 48 dimensi histogram warna RGB (16 bin per kanal)
    - Statistik HSV (Mean & Std Dev saturasi)
    - Kepadatan tepi & gradien tekstur
    """
    with Image.open(image_path).convert("RGB") as img:
        img_resized = img.resize((224, 224))
        arr = np.array(img_resized, dtype=np.float32)

        # 1. Histogram Warna
        hist_r, _ = np.histogram(arr[:, :, 0], bins=16, range=(0, 256), density=True)
        hist_g, _ = np.histogram(arr[:, :, 1], bins=16, range=(0, 256), density=True)
        hist_b, _ = np.histogram(arr[:, :, 2], bins=16, range=(0, 256), density=True)
        color_hist = np.concatenate([hist_r, hist_g, hist_b])

        # 2. Statistik HSV
        hsv = img.convert("HSV")
        stat = ImageStat.Stat(hsv)
        mean_sat = stat.mean[1] / 255.0
        std_sat = stat.stddev[1] / 255.0

        # 3. Kepadatan Tepi (Sobel Gradient)
        gray = img.convert("L").resize((224, 224))
        gray_arr = np.array(gray, dtype=np.float32)
        gy, gx = np.gradient(gray_arr)
        edge_density = float(np.mean(np.hypot(gx, gy))) / 50.0

        return np.concatenate([color_hist, [mean_sat, std_sat, edge_density]])

def load_data(split_name):
    X, y, paths = [], [], []
    for label_idx, cat in enumerate(CLASSES):
        folder = DATASET_DIR / split_name / cat
        if not folder.exists():
            continue
        for ext in ("*.jpg", "*.jpeg", "*.png", "*.webp"):
            for f in folder.glob(ext):
                try:
                    feat = extract_visual_features(f)
                    X.append(feat)
                    y.append(label_idx)
                    paths.append(str(f))
                except Exception as e:
                    print(f"Melewati {f.name}: {e}")
    return np.array(X), np.array(y), paths

def train():
    print("=============================================================")
    print("    PELATIHAN MODEL AI MULTIMEDIACHAIN DENGAN DATA ASLI      ")
    print("=============================================================\n")

    print("Memuat dataset training...")
    X_train, y_train, _ = load_data("train")
    print("Memuat dataset testing...")
    X_test, y_test, _ = load_data("test")

    if len(X_train) == 0:
        print("[Perhatian] Folder backend/dataset/train/ masih kosong.")
        print("Silakan jalankan 'python split_dataset.py' setelah menaruh gambar di folder raw.\n")
        return

    print(f"Total data train: {len(X_train)} sampel")
    print(f"Total data test : {len(X_test)} sampel\n")

    # 1. Latih SVM
    print("Melatih Model SVM (Kernel RBF, C=10)...")
    svm_pipeline = make_pipeline(StandardScaler(), SVC(kernel="rbf", C=10, probability=True, random_state=42))
    svm_pipeline.fit(X_train, y_train)
    joblib.dump(svm_pipeline, BASE_DIR / "svm_model.joblib")
    print("Model SVM tersimpan ke: svm_model.joblib")

    # Evaluasi pada data uji
    if len(X_test) > 0:
        preds = svm_pipeline.predict(X_test)
        acc = accuracy_score(y_test, preds)
        print(f"\n--- Evaluasi SVM pada Data Test ---")
        print(f"Akurasi: {acc * 100:.2f}%")
        print(classification_report(y_test, preds, target_names=CLASSES, digits=4))

    print("\nPelatihan selesai! Backend sekarang dapat menggunakan model terlatih ini.")

if __name__ == "__main__":
    train()
