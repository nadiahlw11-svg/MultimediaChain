"""
Skrip Pelatihan & Evaluasi Nyata Model AI MultimediaChain pada Dataset Asli (390 Citra):
Membandingkan secara langsung pada pembagian dataset yang sama (300 Train, 60 Val, 30 Test):
1. CNN (MobileNetV2 Transfer Learning berbasis PyTorch) -> disimpan ke mobilenet_v2.pth
2. SVM (Histogram Warna RGB + Statistik HSV + Tekstur Gradien) -> disimpan ke svm_model.joblib

Menghasilkan:
- Metrik Evaluasi Riil: Accuracy, Macro Precision, Recall, F1-Score, Weighted F1, Latency
- Confusion Matrix visual dari data uji asli: cm_CNN_test.png dan cm_SVM_test.png
- Laporan JSON: evaluation_report.json
"""

import json
import random
import time
from pathlib import Path

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from sklearn.metrics import (
    ConfusionMatrixDisplay,
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from torch.utils.data import DataLoader, Dataset

from cnn_model import (
    CLASSES,
    build_mobilenet_v2,
    get_device,
    get_eval_transform,
    get_train_transform,
)
from train_models import extract_visual_features

BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "dataset"
SEED = 42


def set_seed(seed: int = SEED):
    """Menetapkan random seed agar hasil pelatihan dan evaluasi konsisten."""
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)


class ArtworkImageDataset(Dataset):
    """Dataset PyTorch yang membaca gambar asli langsung dari folder split dataset."""

    def __init__(self, split_name: str, transform=None):
        self.samples = []
        self.transform = transform
        for label_idx, cat in enumerate(CLASSES):
            folder = DATASET_DIR / split_name / cat
            if not folder.exists():
                continue
            for p in sorted(folder.glob("*.*")):
                if p.name.startswith("."):
                    continue
                self.samples.append((p, label_idx))

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        img_path, label = self.samples[idx]
        with Image.open(img_path) as im:
            rgb = im.convert("RGB")
        if self.transform:
            rgb = self.transform(rgb)
        return rgb, label


def train_and_evaluate_cnn(device: torch.device):
    """Melatih MobileNetV2 Transfer Learning pada train/val asli lalu menguji pada test set."""
    print("\n--- [1/2] Melatih & Menguji CNN (MobileNetV2 Transfer Learning) ---")
    train_ds = ArtworkImageDataset("train", transform=get_train_transform())
    val_ds = ArtworkImageDataset("val", transform=get_eval_transform())
    test_ds = ArtworkImageDataset("test", transform=get_eval_transform())

    train_loader = DataLoader(train_ds, batch_size=16, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_ds, batch_size=16, shuffle=False, num_workers=0)

    model = build_mobilenet_v2(num_classes=len(CLASSES), pretrained=True).to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.AdamW(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=3e-4,
        weight_decay=1e-4,
    )
    epochs = 10
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    best_val_acc = -1.0
    best_val_loss = float("inf")
    best_state = None

    for epoch in range(1, epochs + 1):
        model.train()
        train_correct = 0
        for imgs, labels in train_loader:
            imgs, labels = imgs.to(device), labels.to(device)
            optimizer.zero_grad()
            logits = model(imgs)
            loss = criterion(logits, labels)
            loss.backward()
            optimizer.step()
            train_correct += int((logits.argmax(dim=1) == labels).sum().item())
        scheduler.step()

        # Evaluasi di Validation set untuk memilih checkpoint terbaik
        model.eval()
        val_loss = 0.0
        val_correct = 0
        with torch.no_grad():
            for imgs, labels in val_loader:
                imgs, labels = imgs.to(device), labels.to(device)
                logits = model(imgs)
                val_loss += float(criterion(logits, labels).item()) * len(labels)
                val_correct += int((logits.argmax(dim=1) == labels).sum().item())

        train_acc = train_correct / len(train_ds)
        val_acc = val_correct / len(val_ds)
        avg_val_loss = val_loss / len(val_ds)
        print(
            f"Epoch {epoch:02d}/{epochs} | "
            f"Train Acc: {train_acc * 100:.2f}% | "
            f"Val Acc: {val_acc * 100:.2f}% | Val Loss: {avg_val_loss:.4f}"
        )

        if val_acc > best_val_acc or (val_acc == best_val_acc and avg_val_loss < best_val_loss):
            best_val_acc = val_acc
            best_val_loss = avg_val_loss
            best_state = {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}

    # Simpan bobot terbaik MobileNetV2
    weights_path = BASE_DIR / "mobilenet_v2.pth"
    torch.save(best_state, weights_path)
    model.load_state_dict(best_state)
    model.to(device)
    model.eval()
    print(f"Bobot MobileNetV2 terbaik (Val Acc {best_val_acc * 100:.2f}%) disimpan ke: {weights_path}")

    # Uji inferensi satu per satu pada Test set untuk mendapatkan akurasi & waktu inferensi riil
    y_true, y_pred = [], []
    # Warm-up 1 citra
    sample_img, _ = test_ds[0]
    with torch.no_grad():
        _ = model(sample_img.unsqueeze(0).to(device))

    t_start = time.perf_counter()
    with torch.no_grad():
        for img_tensor, label in test_ds:
            logits = model(img_tensor.unsqueeze(0).to(device))
            pred = int(logits.argmax(dim=1).item())
            y_true.append(label)
            y_pred.append(pred)
    elapsed_ms = ((time.perf_counter() - t_start) * 1000.0) / max(1, len(test_ds))

    return np.array(y_true), np.array(y_pred), elapsed_ms, len(train_ds), len(val_ds), len(test_ds)


def load_svm_features(split_name: str):
    """Mengekstrak fitur visual (Histogram Warna + HSV + Gradien) untuk model pembanding SVM."""
    X, y = [], []
    for label_idx, cat in enumerate(CLASSES):
        folder = DATASET_DIR / split_name / cat
        if not folder.exists():
            continue
        for p in sorted(folder.glob("*.*")):
            if p.name.startswith("."):
                continue
            X.append(extract_visual_features(p))
            y.append(label_idx)
    return np.array(X), np.array(y)


def train_and_evaluate_svm():
    """Melatih SVM RBF pada data latih asli lalu menguji pada data uji asli yang sama."""
    print("\n--- [2/2] Melatih & Menguji SVM (Histogram Warna + Tekstur Gradien) ---")
    X_train, y_train = load_svm_features("train")
    X_test, y_test = load_svm_features("test")

    svm_pipeline = make_pipeline(
        StandardScaler(),
        SVC(kernel="rbf", C=10.0, probability=True, random_state=SEED),
    )
    svm_pipeline.fit(X_train, y_train)

    svm_path = BASE_DIR / "svm_model.joblib"
    joblib.dump(svm_pipeline, svm_path)
    print(f"Model SVM disimpan ke: {svm_path}")

    t_start = time.perf_counter()
    y_pred = svm_pipeline.predict(X_test)
    elapsed_ms = ((time.perf_counter() - t_start) * 1000.0) / max(1, len(X_test))

    return y_test, y_pred, elapsed_ms


def save_metrics_and_cm(name: str, y_true, y_pred, latency_ms: float, file_prefix: str, total_n: int):
    """Menghitung metrik evaluasi sklearn dan menyimpan gambar Confusion Matrix."""
    acc = accuracy_score(y_true, y_pred)
    p, r, f1, _ = precision_recall_fscore_support(y_true, y_pred, average="macro", zero_division=0)
    _, _, f1_weighted, _ = precision_recall_fscore_support(y_true, y_pred, average="weighted", zero_division=0)
    cm = confusion_matrix(y_true, y_pred)

    print(f"\n=== Hasil Uji Asli: {name} (N Test = {len(y_true)} dari {total_n} Citra) ===")
    print(f"Accuracy          : {acc * 100:.2f}%")
    print(f"Macro Precision   : {p * 100:.2f}%")
    print(f"Macro Recall      : {r * 100:.2f}%")
    print(f"Macro F1-Score    : {f1 * 100:.2f}%")
    print(f"Weighted F1-Score : {f1_weighted * 100:.2f}%")
    print(f"Waktu Inferensi   : {latency_ms:.2f} ms / citra")
    print("\nLaporan Klasifikasi Per Kategori:")
    print(classification_report(y_true, y_pred, target_names=CLASSES, digits=4, zero_division=0))

    fig, ax = plt.subplots(figsize=(6, 5))
    cmap = "Blues" if "CNN" in name else "Purples"
    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=CLASSES)
    disp.plot(cmap=cmap, ax=ax, colorbar=True)
    ax.set_title(
        f"Confusion Matrix — {name}\n(Dataset Uji Asli MultimediaChain, N={len(y_true)} dari {total_n} Citra)",
        fontsize=10.5,
        fontweight="bold",
        pad=12,
    )
    plt.tight_layout()

    out_path = BASE_DIR / file_prefix
    plt.savefig(out_path, dpi=160)
    plt.close()
    print(f"Gambar Confusion Matrix disimpan ke: {out_path}")

    return {
        "accuracy": round(float(acc), 4),
        "macro_precision": round(float(p), 4),
        "macro_recall": round(float(r), 4),
        "macro_f1": round(float(f1), 4),
        "weighted_f1": round(float(f1_weighted), 4),
        "avg_inference_ms": round(float(latency_ms), 2),
        "confusion_matrix": cm.tolist(),
    }


def run_evaluation():
    set_seed(SEED)
    device = get_device()
    print("=======================================================================")
    print("  EVALUASI NYATA MODEL AI MULTIMEDIACHAIN PADA DATASET ASLI (390 CITRA) ")
    print("=======================================================================")
    print(f"Perangkat Komputasi: {device}")

    y_true_cnn, y_pred_cnn, cnn_ms, n_train, n_val, n_test = train_and_evaluate_cnn(device)
    y_true_svm, y_pred_svm, svm_ms = train_and_evaluate_svm()

    total_n = n_train + n_val + n_test
    results = {
        "dataset_summary": {
            "total_images": total_n,
            "per_category": total_n // len(CLASSES),
            "train_count": n_train,
            "val_count": n_val,
            "test_count": n_test,
            "seed": SEED,
        },
        "CNN (MobileNetV2)": save_metrics_and_cm(
            "CNN (MobileNetV2)", y_true_cnn, y_pred_cnn, cnn_ms, "cm_CNN_test.png", total_n
        ),
        "SVM (Warna + Tekstur)": save_metrics_and_cm(
            "SVM (Warna + Tekstur)", y_true_svm, y_pred_svm, svm_ms, "cm_SVM_test.png", total_n
        ),
    }

    report_file = BASE_DIR / "evaluation_report.json"
    with open(report_file, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print(f"\nData evaluasi asli lengkap disimpan ke: {report_file}")


if __name__ == "__main__":
    run_evaluation()
