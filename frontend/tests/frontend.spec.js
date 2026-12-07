import { test, expect } from "@playwright/test";

test.describe("Blackbox Testing Frontend MultimediaChain", () => {
    test("1. Beranda tampil kosongan tanpa wallet & navbar hanya Galeri dan Tentang", async ({ page }) => {
        await page.goto("/");
        await expect(page.getByRole("button", { name: /Hubungkan Dompet/i }).first()).toBeVisible();
        await expect(page.getByRole("link", { name: "Galeri" })).toBeVisible();
        await expect(page.getByRole("link", { name: "Tentang" })).toBeVisible();
        await expect(page.getByRole("link", { name: /Meja Kurasi/i })).toHaveCount(0);
    });

    test("2. Filter kategori dan pencarian tidak ditemukan (Kasus Negatif)", async ({ page }) => {
        await page.goto("/");
        await page.getByRole("button", { name: /Poster/i }).click();

        const search = page.getByPlaceholder("Cari judul, kata kunci, atau nomor Token ID...");
        await search.fill("karya-tidak-ada-999");
        await expect(page.getByText("Karya tidak ditemukan")).toBeVisible();

        await page.getByRole("button", { name: "Reset Semua Filter" }).click();
        await expect(page.getByText("Karya tidak ditemukan")).toHaveCount(0);
    });

    test("3. Modal Panduan Pemula bisa dibuka dan ditutup", async ({ page }) => {
        await page.goto("/");
        await page.getByRole("button", { name: /Panduan/i }).click();
        await expect(page.getByText("Cara Kerja MultimediaChain")).toBeVisible();
        await page.getByRole("button", { name: /Saya Sudah Paham/i }).click();
        await expect(page.getByText("Cara Kerja MultimediaChain")).toHaveCount(0);
    });

    test("4. Halaman Tentang menampilkan tabel perbandingan CNN vs SVM", async ({ page }) => {
        await page.goto("/about");
        await expect(page.getByText("Perbandingan Performa CNN vs SVM")).toBeVisible();
    });

    test("5. Proteksi Meja Kurasi (/curate) menolak akses jika bukan Kurator", async ({ page }) => {
        await page.goto("/curate");
        await expect(page.getByText("Meja Kurasi Hanya Dapat Diakses oleh Akun Kurator")).toBeVisible();
    });

    test("6. Halaman Kirim Karya (/submit): tombol disabled & tolak file non-gambar", async ({ page }) => {
        await page.goto("/submit");

        // Tombol Analisis Karya harus nonaktif saat form kosong
        const analyzeBtn = page.getByRole("button", { name: /Analisis Karya/i });
        await expect(analyzeBtn).toBeDisabled();

        // Uji kasus negatif: upload file .txt
        const fileInput = page.locator("#submit-file-input");
        await fileInput.setInputFiles({
            name: "catatan.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("ini bukan gambar"),
        });

        await expect(page.getByText(/Format file tidak didukung/i)).toBeVisible();
    });

    test("7. Simulasi Connect Wallet Kreator otomatis arahkan ke /submit", async ({ page }) => {
        // Mock window.ethereum di browser uji Playwright sebagai akun Kreator
        await page.addInitScript(() => {
            let connected = false;
            const mockAccount = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";

            window.ethereum = {
                isMetaMask: true,
                on: () => { },
                removeListener: () => { },
                request: async ({ method }) => {
                    if (method === "eth_requestAccounts") {
                        connected = true;
                        return [mockAccount];
                    }
                    if (method === "eth_accounts") {
                        return connected ? [mockAccount] : [];
                    }
                    if (method === "eth_chainId") return "0x7a69";
                    if (method === "wallet_switchEthereumChain") return null;
                    return null;
                },
            };
        });

        await page.goto("/");
        await page.getByRole("button", { name: /Hubungkan Dompet/i }).first().click();
        await expect(page).toHaveURL(/\/submit/);
        await expect(page.getByText("Kirim Karya Seni Kamu")).toBeVisible();
    });
});