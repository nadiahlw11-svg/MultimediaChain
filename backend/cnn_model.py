"""
Modul Model CNN MobileNetV2 Transfer Learning untuk MultimediaChain.
Digunakan bersama oleh skrip pelatihan/evaluasi (evaluate_models.py) dan backend FastAPI (main.py).
"""

from pathlib import Path
from typing import Dict, Tuple

import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms

CLASSES = ["fotografi", "ilustrasi", "poster"]
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def get_device() -> torch.device:
    """Memilih akselerator MPS (Apple Silicon) atau CPU."""
    if torch.backends.mps.is_available():
        return torch.device("mps")
    return torch.device("cpu")


def get_train_transform() -> transforms.Compose:
    """Transformasi augmentasi ringan & normalisasi ImageNet untuk data latih."""
    return transforms.Compose([
        transforms.Resize((240, 240)),
        transforms.RandomResizedCrop(224, scale=(0.85, 1.0)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


def get_eval_transform() -> transforms.Compose:
    """Transformasi standar ImageNet (224x224) untuk validasi, pengujian, dan inferensi."""
    return transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


def build_mobilenet_v2(num_classes: int = len(CLASSES), pretrained: bool = True) -> nn.Module:
    """Membangun arsitektur MobileNetV2 Transfer Learning dengan head klasifikasi 3 kategori."""
    weights = models.MobileNet_V2_Weights.IMAGENET1K_V1 if pretrained else None
    model = models.mobilenet_v2(weights=weights)

    # Bekukan layer awal, buka fine-tuning pada 4 blok terakhir + classifier
    for param in model.features[:-4].parameters():
        param.requires_grad = False

    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.25),
        nn.Linear(in_features, num_classes),
    )
    return model


def load_mobilenet_model(weights_path: Path, device: torch.device | None = None) -> nn.Module:
    """Memuat bobot MobileNetV2 terlatih dari berkas .pth untuk mode inferensi."""
    target_device = device or torch.device("cpu")
    model = build_mobilenet_v2(num_classes=len(CLASSES), pretrained=False)
    state = torch.load(weights_path, map_location=target_device, weights_only=True)
    model.load_state_dict(state)
    model.to(target_device)
    model.eval()
    return model


def predict_pil_image(
    model: nn.Module,
    pil_img: Image.Image,
    device: torch.device | None = None,
) -> Tuple[str, float, Dict[str, float]]:
    """Menjalankan inferensi klasifikasi 3 kategori pada objek PIL Image."""
    target_device = device or next(model.parameters()).device
    tensor = get_eval_transform()(pil_img.convert("RGB")).unsqueeze(0).to(target_device)

    with torch.no_grad():
        logits = model(tensor)
        probs = torch.softmax(logits, dim=1)[0].cpu().numpy()

    pred_idx = int(probs.argmax())
    pred_category = CLASSES[pred_idx]
    confidence = float(probs[pred_idx])
    prob_dict = {cls_name: round(float(probs[i]), 4) for i, cls_name in enumerate(CLASSES)}
    return pred_category, confidence, prob_dict
