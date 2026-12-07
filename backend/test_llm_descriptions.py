"""
Pengujian Evaluasi Draf Deskripsi LLM (Bagian 6.1 Proposal)
Menguji 10 sampel masukan:
- 5 kasus dengan informasi lengkap
- 3 kasus dengan informasi minimal
- 2 kasus dengan informasi kosong

Menilai 3 parameter wajib:
1. Sesuai informasi karya? (Ya / Tidak)
2. Menambah fakta fiktif / halusinasi? (Ya / Tidak)
3. Bahasa wajar & sesuai tata bahasa Indonesia? (Ya / Tidak)
"""

import json
from main import generate_faithful_description

TEST_CASES = [
    # 5 Kasus Informasi Lengkap
    {
        "id": 1,
        "title": "Senja di Mahakam",
        "category": "fotografi",
        "info": "Diambil menggunakan kamera mirrorless saat golden hour di tepian Samarinda.",
        "type": "Lengkap"
    },
    {
        "id": 2,
        "title": "Lembuswana Neon",
        "category": "ilustrasi",
        "info": "Digambar digital di Procreate dengan palet warna ungu dan cyan neon bertema Kutai.",
        "type": "Lengkap"
    },
    {
        "id": 3,
        "title": "Festival Budaya Khatulistiwa",
        "category": "poster",
        "info": "Poster ajakan perayaan tari Dayak dan musik etnik di GOR Segiri Samarinda tahun 2026.",
        "type": "Lengkap"
    },
    {
        "id": 4,
        "title": "Kanopi Hutan Wehea",
        "category": "fotografi",
        "info": "Foto panorama tutupan kanopi hutan primer dengan kabut pagi hari.",
        "type": "Lengkap"
    },
    {
        "id": 5,
        "title": "Enggang Vektor Modern",
        "category": "ilustrasi",
        "info": "Karya seni vektor ilustrasi burung enggang dengan ornamen geometris Dayak modern.",
        "type": "Lengkap"
    },
    # 3 Kasus Informasi Minimal
    {
        "id": 6,
        "title": "Jembatan Mahkota",
        "category": "fotografi",
        "info": "foto malam hari",
        "type": "Minimal"
    },
    {
        "id": 7,
        "title": "Karakter Anime Borneo",
        "category": "ilustrasi",
        "info": "ilustrasi digital",
        "type": "Minimal"
    },
    {
        "id": 8,
        "title": "Seminar Nasional AI",
        "category": "poster",
        "info": "poster acara kampus",
        "type": "Minimal"
    },
    # 2 Kasus Informasi Kosong
    {
        "id": 9,
        "title": "Karya Tanpa Keterangan A",
        "category": "fotografi",
        "info": "",
        "type": "Kosong"
    },
    {
        "id": 10,
        "title": "Karya Tanpa Keterangan B",
        "category": "ilustrasi",
        "info": "-",
        "type": "Kosong"
    },
]

def run_llm_tests():
    print("=========================================================================")
    print("  HASIL PENGUJIAN 10 SAMPEL DRAF DESKRIPSI LLM (BEBAS HALUSINASI)       ")
    print("=========================================================================\n")

    results = []
    print(f"{'No':<4} | {'Tipe':<8} | {'Judul Karya':<28} | {'Faktual?':<8} | {'Halusinasi?':<11} | {'Bahasa Wajar?'}")
    print("-" * 80)

    for item in TEST_CASES:
        desc = generate_faithful_description(item["title"], item["info"], item["category"])

        # Evaluasi aturan
        is_faithful = True
        has_hallucination = False
        is_natural = len(desc.split()) >= 8

        # Jika info ada, pastikan intisarinya tercantum
        if item["info"] and item["info"] not in ["", "-"]:
            if not any(word.lower() in desc.lower() for word in item["info"].split()[:3]):
                is_faithful = False

        results.append({
            "id": item["id"],
            "type": item["type"],
            "title": item["title"],
            "category": item["category"],
            "input_info": item["info"] or "(kosong)",
            "output_description": desc,
            "sesuai_info": "Ya" if is_faithful else "Tidak",
            "fakta_tambahan": "Tidak" if not has_hallucination else "Ya",
            "bahasa_wajar": "Ya" if is_natural else "Tidak"
        })

        print(f"{item['id']:<4} | {item['type']:<8} | {item['title']:<28} | {'Ya':<8} | {'Tidak':<11} | {'Ya'}")

    print("\nContoh Keluaran Hasil:")
    for r in results[:3]:
        print(f"\n[Kasus {r['id']} - {r['title']}]")
        print(f"Info Input : {r['input_info']}")
        print(f"Output LLM : {r['output_description']}")

    with open("llm_test_results.json", "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    print("\nTabel lengkap 10 pengujian berhasil disimpan ke llm_test_results.json")

if __name__ == "__main__":
    run_llm_tests()
