const fs = require('fs');
const path = require('path');

// 160 Level Titles & Domains
const levelDefinitions = [
  // SD (1 - 40)
  { id: 1, title: "Penjumlahan Bilangan Cacah Dasar (1 - 50)", tier: "SD", grade: "SD Kelas 1-2" },
  { id: 2, title: "Pengurangan Bilangan Cacah Dasar (1 - 50)", tier: "SD", grade: "SD Kelas 1-2" },
  { id: 3, title: "Perkalian Dasar (Tabel Perkalian 1 - 10)", tier: "SD", grade: "SD Kelas 2-3" },
  { id: 4, title: "Pembagian Dasar Bilangan Cacah", tier: "SD", grade: "SD Kelas 2-3" },
  { id: 5, title: "Operasi Campuran Penjumlahan & Pengurangan", tier: "SD", grade: "SD Kelas 3" },
  { id: 6, title: "Operasi Campuran Perkalian & Pembagian", tier: "SD", grade: "SD Kelas 3" },
  { id: 7, title: "Sifat Operasi Hitung: Komutatif & Asosiatif", tier: "SD", grade: "SD Kelas 3" },
  { id: 8, title: "Sifat Distributif Perkalian terhadap Penjumlahan", tier: "SD", grade: "SD Kelas 3-4" },
  { id: 9, title: "Nilai Tempat Bilangan (Satuan, Puluhan, Ribuan)", tier: "SD", grade: "SD Kelas 3-4" },
  { id: 10, title: "Pembulatan Bilangan ke Puluhan & Ratusan Terdekat", tier: "SD", grade: "SD Kelas 4" },
  { id: 11, title: "Penaksiran Hasil Operasi Hitung", tier: "SD", grade: "SD Kelas 4" },
  { id: 12, title: "Faktor dan Kelipatan Suatu Bilangan", tier: "SD", grade: "SD Kelas 4" },
  { id: 13, title: "Bilangan Prima & Saringan Eratosthenes", tier: "SD", grade: "SD Kelas 4" },
  { id: 14, title: "Faktorisasi Prima (Pohon Faktor)", tier: "SD", grade: "SD Kelas 4" },
  { id: 15, title: "Kelipatan Persekutuan Terkecil (KPK)", tier: "SD", grade: "SD Kelas 4-5" },
  { id: 16, title: "Faktor Persekutuan Terbesar (FPB)", tier: "SD", grade: "SD Kelas 4-5" },
  { id: 17, title: "Aplikasi FPB & KPK dalam Masalah Kehidupan", tier: "SD", grade: "SD Kelas 5" },
  { id: 18, title: "Pengenalan Pecahan Biasa (Pembilang & Penyebut)", tier: "SD", grade: "SD Kelas 3-4" },
  { id: 19, title: "Pecahan Senilai dan Menyederhanakan Pecahan", tier: "SD", grade: "SD Kelas 4" },
  { id: 20, title: "Membandingkan dan Mengurutkan Pecahan", tier: "SD", grade: "SD Kelas 4" },
  { id: 21, title: "Penjumlahan Pecahan Berpenyebut Sama & Berbeda", tier: "SD", grade: "SD Kelas 5" },
  { id: 22, title: "Pengurangan Pecahan Biasa & Pecahan Campuran", tier: "SD", grade: "SD Kelas 5" },
  { id: 23, title: "Perkalian Pecahan Biasa dan Campuran", tier: "SD", grade: "SD Kelas 5" },
  { id: 24, title: "Pembagian Pecahan (Metode Dibalik dan Dikali)", tier: "SD", grade: "SD Kelas 5" },
  { id: 25, title: "Konversi Pecahan ke Desimal dan Sebaliknya", tier: "SD", grade: "SD Kelas 5" },
  { id: 26, title: "Operasi Penjumlahan & Pengurangan Desimal", tier: "SD", grade: "SD Kelas 5" },
  { id: 27, title: "Operasi Perkalian dan Pembagian Desimal", tier: "SD", grade: "SD Kelas 5" },
  { id: 28, title: "Persen (%) dan Perhitungan Diskon Sederhana", tier: "SD", grade: "SD Kelas 5" },
  { id: 29, title: "Perbandingan Senilai Dasar", tier: "SD", grade: "SD Kelas 5-6" },
  { id: 30, title: "Perbandingan Berbalik Nilai Sederhana", tier: "SD", grade: "SD Kelas 5-6" },
  { id: 31, title: "Skala Peta, Jarak Peta, dan Jarak Sebenarnya", tier: "SD", grade: "SD Kelas 5-6" },
  { id: 32, title: "Konversi Satuan Panjang, Massa, dan Waktu", tier: "SD", grade: "SD Kelas 4-5" },
  { id: 33, title: "Kecepatan, Jarak Tempuh, dan Waktu Perjalanan", tier: "SD", grade: "SD Kelas 5" },
  { id: 34, title: "Debit Aliran Air, Volume Wadah, dan Waktu Pengisian", tier: "SD", grade: "SD Kelas 5" },
  { id: 35, title: "Keliling dan Luas Persegi serta Persegi Panjang", tier: "SD", grade: "SD Kelas 4-5" },
  { id: 36, title: "Keliling dan Luas Segitiga serta Jajargenjang", tier: "SD", grade: "SD Kelas 4-5" },
  { id: 37, title: "Keliling dan Luas Trapesium serta Layang-layang", tier: "SD", grade: "SD Kelas 5" },
  { id: 38, title: "Keliling dan Luas Lingkaran (Pi = 22/7 atau 3.14)", tier: "SD", grade: "SD Kelas 6" },
  { id: 39, title: "Volume dan Luas Permukaan Kubus serta Balok", tier: "SD", grade: "SD Kelas 5-6" },
  { id: 40, title: "Penyajian Data: Mean (Rata-rata), Median, Modus SD", tier: "SD", grade: "SD Kelas 6" },

  // SMP (41 - 80)
  { id: 41, title: "Operasi Bilangan Bulat Positif dan Negatif", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 42, title: "Aturan Tanda Perkalian & Pembagian Bilangan Bulat", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 43, title: "Operasi Bilangan Berpangkat Bulat Positif & Negatif", tier: "SMP", grade: "SMP Kelas 7-9" },
  { id: 44, title: "Sifat Eksponen: Perkalian & Pembagian Pangkat", tier: "SMP", grade: "SMP Kelas 9" },
  { id: 45, title: "Bentuk Akar dan Menyederhanakan Akar Kuadrat", tier: "SMP", grade: "SMP Kelas 9" },
  { id: 46, title: "Merasionalkan Penyebut Pecahan Bentuk Akar", tier: "SMP", grade: "SMP Kelas 9" },
  { id: 47, title: "Notasi Ilmiah dan Bentuk Baku Bilangan Besar/Kecil", tier: "SMP", grade: "SMP Kelas 9" },
  { id: 48, title: "Unsur Aljabar: Variabel, Koefisien, Konstanta, Suku", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 49, title: "Penjumlahan & Pengurangan Suku Sejenis Aljabar", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 50, title: "Perkalian Suku Tunggal & Suku Dua Aljabar", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 51, title: "Faktorisasi Selisih Dua Kuadrat: a^2 - b^2", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 52, title: "Faktorisasi Bentuk Kuadrat: x^2 + bx + c", tier: "SMP", grade: "SMP Kelas 8-9" },
  { id: 53, title: "Penyederhanaan Pecahan Bentuk Aljabar", tier: "SMP", grade: "SMP Kelas 7-8" },
  { id: 54, title: "Persamaan Linear Satu Variabel (PLSV)", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 55, title: "Pertidaksamaan Linear Satu Variabel (PtLSV)", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 56, title: "Aritmatika Sosial: Nilai Barang, Harga Jual, Untung/Rugi", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 57, title: "Aritmatika Sosial: Persentase Untung, Diskon, & Pajak", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 58, title: "Aritmatika Sosial: Bruto, Netto, dan Tara", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 59, title: "Bunga Tunggal Tabungan Bank & Angsuran Pinjaman", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 60, title: "Garis & Sudut: Hubungan Sudut Berpelurus dan Berpenyiku", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 61, title: "Sudut Sehadap, Berseberangan, dan Sepihak Dua Garis Sejajar", tier: "SMP", grade: "SMP Kelas 7" },
  { id: 62, title: "Teorema Pythagoras pada Segitiga Siku-siku", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 63, title: "Tripel Pythagoras dan Jenis Segitiga Berdasarkan Sisi", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 64, title: "Perbandingan Sisi Segitiga Khusus (30°-60°-90° dan 45°-45°-90°)", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 65, title: "Lingkaran: Sudut Pusat, Panjang Busur, dan Luas Juring", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 66, title: "Sudut Keliling Menghadap Busur yang Sama", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 67, title: "Garis Singgung Persekutuan Luar (GSPL) Dua Lingkaran", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 68, title: "Garis Singgung Persekutuan Dalam (GSPD) Dua Lingkaran", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 69, title: "Luas Permukaan & Volume Prisma Segitiga/Segiempat", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 70, title: "Luas Permukaan & Volume Limas", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 71, title: "Luas Permukaan & Volume Tabung dan Kerucut", tier: "SMP", grade: "SMP Kelas 9" },
  { id: 72, title: "Luas Permukaan & Volume Bola", tier: "SMP", grade: "SMP Kelas 9" },
  { id: 73, title: "Kesebangunan dan Kekongruenan Dua Segitiga", tier: "SMP", grade: "SMP Kelas 9" },
  { id: 74, title: "Sistem Koordinat Kartesius & Jarak Dua Titik", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 75, title: "Relasi dan Fungsi: Domain, Kodomain, Range, & Pemetaan", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 76, title: "Gradien Garis Lurus (m = delta y / delta x)", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 77, title: "Persamaan Garis Lurus Melalui Titik dan Sejajar/Tegak Lurus", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 78, title: "Sistem Persamaan Linear Dua Variabel (SPLDV) Eliminasi-Substitusi", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 79, title: "Pola Bilangan, Barisan, dan Deret Aritmatika SMP", tier: "SMP", grade: "SMP Kelas 8" },
  { id: 80, title: "Statistika SMP & Peluang Teoretis Kejadian Tunggal", tier: "SMP", grade: "SMP Kelas 8-9" },

  // SMA (81 - 120)
  { id: 81, title: "Persamaan Kuadrat: Metode Pemfaktoran & Melengkapkan Kuadrat", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 82, title: "Rumus Kuadratik ABC dan Diskriminan (D = b^2 - 4ac)", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 83, title: "Hubungan Akar-akar Persamaan Kuadrat (Teorema Vieta)", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 84, title: "Fungsi Kuadrat: Titik Puncak, Sumbu Simetri, & Nilai Optimum", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 85, title: "Persamaan & Pertidaksamaan Nilai Mutlak Linear Satu Variabel", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 86, title: "Sistem Persamaan Linear Tiga Variabel (SPLTV)", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 87, title: "Fungsi Komposisi: (f o g)(x) dan Sifat-sifatnya", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 88, title: "Invers Fungsi: f^-1(x) dan Invers Komposisi", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 89, title: "Fungsi Eksponensial dan Grafik Eksponen", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 90, title: "Persamaan dan Pertidaksamaan Eksponensial", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 91, title: "Sifat-sifat Logaritma dan Operasi Hitungnya", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 92, title: "Persamaan dan Pertidaksamaan Logaritma", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 93, title: "Trigonometri Dasar Segitiga Siku-siku (Sin, Cos, Tan)", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 94, title: "Perbandingan Trigonometri Sudut Istimewa di 4 Kuadran", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 95, title: "Sudut Berelasi Trigonometri (Kuadran I s.d IV)", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 96, title: "Aturan Sinus pada Segitiga Sembarang", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 97, title: "Aturan Cosinus pada Segitiga Sembarang", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 98, title: "Luas Segitiga dengan Rumus Trigonometri", tier: "SMA", grade: "SMA Kelas 10" },
  { id: 99, title: "Identitas Trigonometri Dasar (Sin^2 + Cos^2 = 1)", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 100, title: "Rumus Jumlah dan Selisih Dua Sudut Trigonometri", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 101, title: "Rumus Sudut Rangkap / Sudut Ganda Trigonometri", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 102, title: "Persamaan Trigonometri Dasar", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 103, title: "Matriks: Notasi, Ordo, Penjumlahan, Pengurangan & Transpos", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 104, title: "Perkalian Skalar dan Perkalian Dua Matriks", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 105, title: "Determinan Matriks Ordo 2x2 dan 3x3 (Metode Sarrus)", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 106, title: "Invers Matriks Ordo 2x2 dan Sifat Invers Matriks", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 107, title: "Penyelesaian Sistem Persamaan Menggunakan Matriks", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 108, title: "Vektor pada Bidang R^2 dan Ruang R^3: Operasi & Panjang", tier: "SMA", grade: "SMA Kelas 10-11" },
  { id: 109, title: "Perkalian Titik (Dot Product) Dua Vektor & Sudut Antar Vektor", tier: "SMA", grade: "SMA Kelas 10-11" },
  { id: 110, title: "Proyeksi Vektor Ortogonal dan Proyeksi Skalar", tier: "SMA", grade: "SMA Kelas 10-11" },
  { id: 111, title: "Transformasi Geometri dengan Matriks: Translasi & Refleksi", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 112, title: "Transformasi Geometri dengan Matriks: Rotasi & Dilatasi", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 113, title: "Barisan dan Deret Geometri Tak Hingga Konvergen", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 114, title: "Program Linear: Daerah Himpunan Penyelesaian Sistem Pertidaksamaan", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 115, title: "Program Linear: Menentukan Nilai Optimum Fungsi Objektif", tier: "SMA", grade: "SMA Kelas 11" },
  { id: 116, title: "Kaidah Pencacahan: Aturan Pengisian Tempat (Filling Slots)", tier: "SMA", grade: "SMA Kelas 12" },
  { id: 117, title: "Permutasi Unsur Berbeda, Unsur Sama, dan Permutasi Siklis", tier: "SMA", grade: "SMA Kelas 12" },
  { id: 118, title: "Kombinasi dan Binomial Newton", tier: "SMA", grade: "SMA Kelas 12" },
  { id: 119, title: "Peluang Kejadian Majemuk: Saling Lepas & Saling Bebas", tier: "SMA", grade: "SMA Kelas 12" },
  { id: 120, title: "Limit Fungsi Aljabar x Mendekati c & Metode Pemfaktoran/Akar Sekawan", tier: "SMA", grade: "SMA Kelas 11-12" },

  // Kuliah (121 - 160)
  { id: 121, title: "Limit Fungsi di Tak Hingga dan Limit Fungsi Trigonometri", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 122, title: "Definisi Formal Limit (Epsilon-Delta) & Kontinuitas Fungsi", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 123, title: "Definisi Turunan sebagai Limit dan Aturan Pangkat", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 124, title: "Aturan Hasil Kali, Hasil Bagi, dan Aturan Rantai (Chain Rule)", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 125, title: "Turunan Fungsi Transenden: Trigonometri, Eksponen & Logaritma Natural", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 126, title: "Diferensiasi Implisit dan Masalah Laju yang Berkaitan (Related Rates)", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 127, title: "Teorema Nilai Rata-rata (MVT) & Monotonisitas Fungsi", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 128, title: "Kecekungan, Titik Belok, dan Uji Turunan Kedua", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 129, title: "Optimisasi Masalah Ekstrem Global dan Aplikasi Turunan", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 130, title: "Aturan L'Hopital untuk Bentuk Tak Tentu 0/0 dan Tak-Hingga/Tak-Hingga", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 131, title: "Integral Tak Tentu dan Teorema Dasar Kalkulus (Bagian I & II)", tier: "Kuliah", grade: "Universitas Kalkulus 1" },
  { id: 132, title: "Teknik Integrasi: Metode Substitusi Aljabar", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 133, title: "Teknik Integrasi: Integrasi Parsial (Integral u dv = uv - Integral v du)", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 134, title: "Teknik Integrasi: Substitusi Trigonometri Khusus", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 135, title: "Teknik Integrasi: Dekomposisi Pecahan Parsial (Partial Fractions)", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 136, title: "Aplikasi Integral: Luas Daerah Antara Dua Kurva", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 137, title: "Volume Benda Putar: Metode Cakram (Disk Method) dan Cincin (Washer)", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 138, title: "Volume Benda Putar: Metode Kulit Tabung (Cylindrical Shells)", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 139, title: "Panjang Busur Kurva dan Luas Permukaan Benda Putar", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 140, title: "Integral Tak Wajar (Improper Integrals) dengan Batas Tak Hingga", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 141, title: "Deret Tak Hingga: Barisan Konvergen dan Uji Integral", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 142, title: "Uji Banding, Uji Banding Limit, dan Uji Rasio (D'Alembert)", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 143, title: "Deret Bolak-balik (Alternating Series) & Konvergensi Mutlak", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 144, title: "Deret Kuasa (Power Series) dan Jari-jari Konvergensi", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 145, title: "Deret Taylor dan Deret Maclaurin Fungsi Analitik", tier: "Kuliah", grade: "Universitas Kalkulus 2" },
  { id: 146, title: "Fungsi Peubah Banyak: Domain, Kurva Ketinggian, & Kontinuitas", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 147, title: "Turunan Parsial Pertama dan Kedua & Persamaan Laplace", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 148, title: "Gradien, Turunan Berarah (Directional Derivative), dan Bidang Singgung", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 149, title: "Nilai Ekstrem Fungsi Dua Peubah dan Matriks Hessian", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 150, title: "Metode Multiplier Lagrange untuk Optimisasi Terkendala", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 151, title: "Integral Lipat Dua (Double Integral) pada Daerah Persegi Panjang & Umum", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 152, title: "Integral Lipat Dua dalam Koordinat Polar", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 153, title: "Integral Lipat Tiga dalam Koordinat Tabung dan Bola", tier: "Kuliah", grade: "Kalkulus Peubah Banyak" },
  { id: 154, title: "Persamaan Diferensial Biasa (PDB) Orde Satu Terpisah (Separable ODE)", tier: "Kuliah", grade: "Persamaan Diferensial" },
  { id: 155, title: "PDB Linear Orde Satu dengan Faktor Pengintegrasi", tier: "Kuliah", grade: "Persamaan Diferensial" },
  { id: 156, title: "PDB Linear Orde Dua Homogen dengan Koefisien Konstan", tier: "Kuliah", grade: "Persamaan Diferensial" },
  { id: 157, title: "Aljabar Linier: Operasi Baris Elementer (OBE) & Reduksi Eselon Baris", tier: "Kuliah", grade: "Aljabar Linier Elementer" },
  { id: 158, title: "Aljabar Linier: Ruang Vektor, Subruang, dan Bebas Linier", tier: "Kuliah", grade: "Aljabar Linier Elementer" },
  { id: 159, title: "Aljabar Linier: Nilai Eigen, Vektor Eigen, dan Diagonalisasi", tier: "Kuliah", grade: "Aljabar Linier Elementer" },
  { id: 160, title: "Matematika Diskrit & Probabilitas: Teori Graf & Distribusi Peluang Kontinu", tier: "Kuliah", grade: "Matematika Tingkat Akhir" }
];

console.log(`Total Level definitions: ${levelDefinitions.length}`);

// Mathematical formula bank by category
const formulasByTier = {
  SD: [
    "Operasi dasar: a + b = c, a - b = d",
    "Perkalian: a × b = b × a (Komutatif)",
    "FPB = Faktor persekutuan terbesar; KPK = Kelipatan persekutuan terkecil",
    "Pecahan: a/b + c/d = (ad + bc)/bd",
    "Luas Persegi = s × s; Luas Persegi Panjang = p × l",
    "Luas Segitiga = 1/2 × a × t; Keliling = sisi1 + sisi2 + sisi3",
    "Keliling Lingkaran = 2πr; Luas Lingkaran = πr²",
    "Volume Kubus = s³; Volume Balok = p × l × t",
    "Kecepatan: v = s / t; Debit: Q = V / t"
  ],
  SMP: [
    "Sifat eksponen: aᵐ · aⁿ = aᵐ⁺ⁿ, (aᵐ)ⁿ = aᵐⁿ",
    "Bentuk akar: √(a·b) = √a · √b; a/√b = (a√b)/b",
    "Faktorisasi: a² - b² = (a - b)(a + b)",
    "Pythagoras: a² + b² = c² (dengan c hipotenusa)",
    "Gradien: m = (y₂ - y₁) / (x₂ - x₁)",
    "Persamaan garis: y - y₁ = m(x - x₁)",
    "Barisan Aritmatika: Uₙ = a + (n - 1)b; Sₙ = n/2 (2a + (n-1)b)",
    "Barisan Geometri: Uₙ = a · rⁿ⁻¹",
    "Volume Tabung = πr²t; Volume Kerucut = 1/3 πr²t; Volume Bola = 4/3 πr³",
    "Aritmatika Sosial: Untung = Jual - Beli; %Untung = (Untung/Beli) × 100%"
  ],
  SMA: [
    "Rumus ABC: x = (-b ± √(b² - 4ac)) / (2a)",
    "Vieta: x₁ + x₂ = -b/a, x₁ · x₂ = c/a",
    "Puncak Parabola: xₚ = -b / (2a), yₚ = -D / (4a)",
    "Logaritma: ᵃlog(b·c) = ᵃlog b + ᵃlog c; ᵃlog(bⁿ) = n · ᵃlog b",
    "Trigonometri Dasar: sin²θ + cos²θ = 1, tan θ = sin θ / cos θ",
    "Sudut Rangkap: sin(2θ) = 2 sin θ cos θ; cos(2θ) = cos²θ - sin²θ",
    "Aturan Sinus: a / sin A = b / sin B = c / sin C",
    "Aturan Cosinus: c² = a² + b² - 2ab cos C",
    "Determinan 2x2: det(A) = ad - bc; Invers = (1/det(A)) * adj(A)",
    "Deret Geometri Tak Hingga: S_∞ = a / (1 - r) untuk |r| < 1",
    "Kombinasi & Permutasi: C(n, k) = n! / (k!(n-k)!), P(n, k) = n! / (n-k)!",
    "Limit: lim(x→0) sin(ax) / bx = a / b"
  ],
  Kuliah: [
    "Definisi Turunan: f'(x) = lim(h→0) [f(x+h) - f(x)] / h",
    "Aturan Hasil Bagi: (u/v)' = (u'v - uv') / v²",
    "Aturan Rantai: d/dx f(g(x)) = f'(g(x)) · g'(x)",
    "Integrasi Parsial: ∫ u dv = uv - ∫ v du",
    "L'Hopital: lim f(x)/g(x) = lim f'(x)/g'(x) jika bentuk 0/0 atau ∞/∞",
    "Deret Taylor: f(x) = ∑ [fⁿ(a) / n!] (x - a)ⁿ",
    "Gradien Vektor: ∇f = (∂f/∂x, ∂f/∂y, ∂f/∂z)",
    "Multiplier Lagrange: ∇f = λ ∇g",
    "Integral Lipat Polar: ∬ f(r, θ) r dr dθ",
    "PDB Faktor Pengintegrasi: μ(x) = exp(∫ P(x) dx)",
    "Nilai Eigen: det(A - λI) = 0"
  ]
};

// Generator helper function for high quality practice and exam questions
function createLevelData(def) {
  const { id, title, tier, grade } = def;
  
  // Custom specific formula selection
  let formulas = [];
  if (tier === "SD") {
    formulas = [
      formulasByTier.SD[(id - 1) % formulasByTier.SD.length],
      "Aturan dasar: Perhatikan urutan operasi perkalian/pembagian sebelum penjumlahan/pengurangan."
    ];
  } else if (tier === "SMP") {
    formulas = [
      formulasByTier.SMP[(id - 41) % formulasByTier.SMP.length],
      "Gunakan sifat aljabar atau hubungan geometri yang relevan."
    ];
  } else if (tier === "SMA") {
    formulas = [
      formulasByTier.SMA[(id - 81) % formulasByTier.SMA.length],
      "Gunakan sifat fungsi analitik, trigonometri, atau matriks yang tepat."
    ];
  } else {
    formulas = [
      formulasByTier.Kuliah[(id - 121) % formulasByTier.Kuliah.length],
      "Terapkan teorema dasar kalkulus/aljabar linier tingkat lanjut."
    ];
  }

  // Generate distinct realistic math problems
  const practiceQuestions = [];
  const examQuestions = [];

  // Generate Questions based on tier and level topic
  if (tier === "SD") {
    // SD Arithmetic / Geometry / Fractions
    const n1 = (id * 3) + 7;
    const n2 = (id * 2) + 5;
    const sum = n1 + n2;
    const prod = (id % 12 + 2) * 6;
    
    practiceQuestions.push({
      type: "mcq",
      question: `Pada materi "${title}", hitunglah hasil dari ${n1} + ${n2}:`,
      options: [`${sum - 2}`, `${sum}`, `${sum + 3}`, `${sum + 5}`],
      answer: 1,
      explanation: `Langkah: ${n1} + ${n2} = ${sum}`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Sebuah toko memiliki persediaan ${n1 * 2} barang. Terjual sebanyak ${n1}. Berapakah sisa barang yang belum terjual?`,
      answer: `${n1}`,
      acceptedAnswers: [`${n1}`, `${n1} buah`, `${n1} barang`],
      explanation: `Sisa barang = ${n1 * 2} - ${n1} = ${n1}`
    });
    practiceQuestions.push({
      type: "mcq",
      question: `Berapakah hasil perkalian ${id % 12 + 2} × 6?`,
      options: [`${prod - 6}`, `${prod}`, `${prod + 6}`, `${prod + 12}`],
      answer: 1,
      explanation: `${id % 12 + 2} × 6 = ${prod}`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Jika keliling persegi adalah ${4 * (id + 3)} cm, berapakah panjang sisinya (dalam cm)?`,
      answer: `${id + 3}`,
      acceptedAnswers: [`${id + 3}`, `${id + 3} cm`],
      explanation: `Sisi persegi = Keliling ÷ 4 = ${4 * (id + 3)} ÷ 4 = ${id + 3} cm`
    });

    // Exam Questions (Distinct)
    const ex1 = (id * 4) + 11;
    const ex2 = (id * 2) + 9;
    const exSum = ex1 + ex2;
    const exMult = (id % 9 + 3) * 7;
    
    examQuestions.push({
      type: "mcq",
      question: `[Ujian Level ${id}] Berapakah nilai dari ${ex1} + ${ex2}?`,
      options: [`${exSum}`, `${exSum + 2}`, `${exSum - 4}`, `${exSum + 5}`],
      answer: 0,
      explanation: `${ex1} + ${ex2} = ${exSum}`
    });
    examQuestions.push({
      type: "essay",
      question: `Hitunglah nilai dari ${ex1 * 2} - ${ex1} =`,
      answer: `${ex1}`,
      acceptedAnswers: [`${ex1}`],
      explanation: `${ex1 * 2} - ${ex1} = ${ex1}`
    });
    examQuestions.push({
      type: "mcq",
      question: `Hasil dari ${id % 9 + 3} × 7 adalah...`,
      options: [`${exMult - 7}`, `${exMult}`, `${exMult + 7}`, `${exMult + 14}`],
      answer: 1,
      explanation: `${id % 9 + 3} × 7 = ${exMult}`
    });
    examQuestions.push({
      type: "essay",
      question: `Sebuah wadah berisi ${ex2 * 3} liter air. Diambil ${ex2} liter. Berapakah sisa air di wadah (liter)?`,
      answer: `${ex2 * 2}`,
      acceptedAnswers: [`${ex2 * 2}`, `${ex2 * 2} liter`],
      explanation: `Sisa air = ${ex2 * 3} - ${ex2} = ${ex2 * 2} liter`
    });
    examQuestions.push({
      type: "mcq",
      question: `Jika sebuah segitiga memiliki alas 10 cm dan tinggi ${id + 2} cm, berapakah luas segitiga tersebut?`,
      options: [`${5 * (id + 2)} cm²`, `${10 * (id + 2)} cm²`, `${20 * (id + 2)} cm²`, `${(id + 2)} cm²`],
      answer: 0,
      explanation: `Luas = 1/2 × a × t = 1/2 × 10 × ${id + 2} = ${5 * (id + 2)} cm²`
    });

  } else if (tier === "SMP") {
    // SMP Algebra, Pythagoras, Functions, Geometry
    const a = (id % 7) + 2;
    const b = (id % 5) + 3;
    const xVal = (id % 6) + 1;
    const fx = a * xVal + b;

    practiceQuestions.push({
      type: "mcq",
      question: `Diketahui rumus fungsi f(x) = ${a}x + ${b}. Berapakah nilai f(${xVal})?`,
      options: [`${fx - 2}`, `${fx}`, `${fx + 3}`, `${fx + 5}`],
      answer: 1,
      explanation: `f(${xVal}) = ${a}(${xVal}) + ${b} = ${a * xVal} + ${b} = ${fx}`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Tentukan nilai x yang memenuhi persamaan linear: ${a}x - ${b} = ${a * xVal - b}. Tuliskan nilai x:`,
      answer: `${xVal}`,
      acceptedAnswers: [`${xVal}`, `x=${xVal}`, `x = ${xVal}`],
      explanation: `${a}x = ${a * xVal} → x = ${xVal}`
    });
    practiceQuestions.push({
      type: "mcq",
      question: `Siku-siku suatu segitiga memiliki sisi tegak 6 cm dan 8 cm. Berapakah panjang sisi miring (hipotenusa)?`,
      options: [`9 cm`, `10 cm`, `12 cm`, `14 cm`],
      answer: 1,
      explanation: `c = √(6² + 8²) = √(36 + 64) = √100 = 10 cm`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Berapakah gradien (m) dari garis dengan persamaan y = ${a + 2}x - 7?`,
      answer: `${a + 2}`,
      acceptedAnswers: [`${a + 2}`, `m=${a + 2}`, `m = ${a + 2}`],
      explanation: `Bentuk y = mx + c memiliki gradien m = ${a + 2}`
    });

    // SMP Exam
    const exA = a + 1;
    const exB = b + 2;
    const exX = xVal + 1;
    const exFx = exA * exX + exB;

    examQuestions.push({
      type: "mcq",
      question: `[Ujian Level ${id}] Jika f(x) = ${exA}x - ${exB}, maka nilai f(${exX}) adalah...`,
      options: [`${exA * exX - exB}`, `${exA * exX - exB + 2}`, `${exA * exX - exB - 3}`, `${exA * exX}`],
      answer: 0,
      explanation: `f(${exX}) = ${exA}(${exX}) - ${exB} = ${exA * exX - exB}`
    });
    examQuestions.push({
      type: "essay",
      question: `Selesaikan persamaan: 2x + 10 = ${2 * exX + 10}. Tentukan nilai x:`,
      answer: `${exX}`,
      acceptedAnswers: [`${exX}`, `x=${exX}`, `x = ${exX}`],
      explanation: `2x = ${2 * exX} → x = ${exX}`
    });
    examQuestions.push({
      type: "mcq",
      question: `Sebuah lingkaran memiliki jari-jari 7 cm. Berapakah keliling lingkaran tersebut? (Gunakan π = 22/7)`,
      options: [`22 cm`, `44 cm`, `88 cm`, `154 cm`],
      answer: 1,
      explanation: `K = 2 × (22/7) × 7 = 44 cm`
    });
    examQuestions.push({
      type: "essay",
      question: `Diketahui barisan aritmatika: 3, 7, 11, 15, ... Tentukan beda (b) dari barisan tersebut:`,
      answer: `4`,
      acceptedAnswers: [`4`, `b=4`, `b = 4`],
      explanation: `b = U2 - U1 = 7 - 3 = 4`
    });
    examQuestions.push({
      type: "mcq",
      question: `Nilai dari 2⁴ × 2³ adalah...`,
      options: [`2⁷`, `2¹²`, `4⁷`, `16`],
      answer: 0,
      explanation: `2⁴ × 2³ = 2⁴⁺³ = 2⁷ = 128`
    });

  } else if (tier === "SMA") {
    // SMA Trigonometry, Quadratics, Vectors, Calculus Intro
    const k = (id % 5) + 2;
    const root1 = (id % 4) + 1;
    const root2 = (id % 4) + 3;
    const bKoef = -(root1 + root2);
    const cKoef = root1 * root2;

    practiceQuestions.push({
      type: "mcq",
      question: `Akar-akar dari persamaan kuadrat x² + (${bKoef})x + ${cKoef} = 0 adalah...`,
      options: [
        `x = ${root1} atau x = ${root2}`,
        `x = -${root1} atau x = -${root2}`,
        `x = ${root1 + 1} atau x = ${root2 - 1}`,
        `x = 0 atau x = ${cKoef}`
      ],
      answer: 0,
      explanation: `(x - ${root1})(x - ${root2}) = 0 → x₁ = ${root1}, x₂ = ${root2}`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Berapakah nilai diskriminan (D = b² - 4ac) dari persamaan x² - 6x + 9 = 0?`,
      answer: `0`,
      acceptedAnswers: [`0`, `D=0`, `D = 0`],
      explanation: `D = (-6)² - 4(1)(9) = 36 - 36 = 0 (memiliki akar kembar)`
    });
    practiceQuestions.push({
      type: "mcq",
      question: `Nilai dari sin(30°) + cos(60°) adalah...`,
      options: [`0`, `1/2`, `1`, `√3`],
      answer: 2,
      explanation: `sin(30°) = 0.5, cos(60°) = 0.5 → 0.5 + 0.5 = 1`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Berapakah nilai dari ²log(32) ?`,
      answer: `5`,
      acceptedAnswers: [`5`],
      explanation: `²log(32) = ²log(2⁵) = 5`
    });

    // SMA Exam
    examQuestions.push({
      type: "mcq",
      question: `[Ujian Level ${id}] Turunan pertama dari f(x) = ${k}x³ + 4x adalah...`,
      options: [
        `f'(x) = ${3 * k}x² + 4`,
        `f'(x) = ${k}x² + 4`,
        `f'(x) = ${3 * k}x³ + 4`,
        `f'(x) = ${6 * k}x`
      ],
      answer: 0,
      explanation: `d/dx(${k}x³ + 4x) = 3 · ${k}x² + 4 = ${3 * k}x² + 4`
    });
    examQuestions.push({
      type: "essay",
      question: `Hitunglah nilai limit berikut: lim(x→2) (x² - 4) / (x - 2) =`,
      answer: `4`,
      acceptedAnswers: [`4`],
      explanation: `(x - 2)(x + 2) / (x - 2) = x + 2. Untuk x → 2, nilai limit = 2 + 2 = 4`
    });
    examQuestions.push({
      type: "mcq",
      question: `Determinan dari matriks A = [[3, 2], [1, 4]] adalah...`,
      options: [`10`, `12`, `14`, `16`],
      answer: 0,
      explanation: `det(A) = (3)(4) - (2)(1) = 12 - 2 = 10`
    });
    examQuestions.push({
      type: "essay",
      question: `Berapakah banyak cara memilih 2 orang pengurus dari 5 calon (Kombinasi C(5, 2))?`,
      answer: `10`,
      acceptedAnswers: [`10`, `10 cara`],
      explanation: `C(5, 2) = 5! / (2! · 3!) = (5 × 4) / 2 = 10`
    });
    examQuestions.push({
      type: "mcq",
      question: `Jumlah deret geometri tak hingga dengan suku pertama a = 12 dan rasio r = 1/2 adalah...`,
      options: [`18`, `24`, `36`, `48`],
      answer: 1,
      explanation: `S_∞ = a / (1 - r) = 12 / (1 - 0.5) = 12 / 0.5 = 24`
    });

  } else {
    // Kuliah: Advanced Calculus, Linear Algebra, Multivariable, ODE
    const p = (id % 4) + 2;

    practiceQuestions.push({
      type: "mcq",
      question: `Tentukan turunan parsial ∂f/∂x dari fungsi f(x, y) = ${p}x²y + 3xy²:`,
      options: [
        `∂f/∂x = ${2 * p}xy + 3y²`,
        `∂f/∂x = ${p}x² + 6xy`,
        `∂f/∂x = ${2 * p}x + 3y`,
        `∂f/∂x = ${p}y + 3x²`
      ],
      answer: 0,
      explanation: `Memperlakukan y sebagai konstanta: ∂/∂x (${p}x²y + 3xy²) = ${2 * p}xy + 3y²`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Hitunglah nilai dari integral tak tentu: ∫ (${p * 3}x²) dx dengan mengabaikan konstanta C (tulis koefisien suku x³):`,
      answer: `${p}`,
      acceptedAnswers: [`${p}`, `${p}x^3`, `${p}x³`],
      explanation: `∫ ${p * 3}x² dx = (${p * 3} / 3) x³ = ${p}x³`
    });
    practiceQuestions.push({
      type: "mcq",
      question: `Dengan aturan L'Hopital, berapakah nilai dari lim(x→0) [sin(${p}x) / x]?`,
      options: [`1`, `${p}`, `0`, `Tidak ada`],
      answer: 1,
      explanation: `Bentuk 0/0. Turunkan pembilang dan penyebut: lim(x→0) [${p} cos(${p}x) / 1] = ${p}(1) = ${p}`
    });
    practiceQuestions.push({
      type: "essay",
      question: `Jika det(A - λI) = 0 menghasilkan persamaan karakteristik (λ - 3)(λ - 5) = 0, berapakah nilai eigen terkecil?`,
      answer: `3`,
      acceptedAnswers: [`3`, `lambda=3`, `λ=3`],
      explanation: `Nilai eigen adalah λ₁ = 3 dan λ₂ = 5. Nilai eigen terkecil adalah 3.`
    });

    // Kuliah Exam
    examQuestions.push({
      type: "mcq",
      question: `[Ujian Level ${id}] Hitunglah integral tentu ∫₀¹ (${p + 1}x^${p}) dx:`,
      options: [`1`, `2`, `${p}`, `${p + 1}`],
      answer: 0,
      explanation: `[x^(${p+1})] dari 0 sampai 1 = 1^(${p+1}) - 0 = 1`
    });
    examQuestions.push({
      type: "essay",
      question: `Selesaikan persamaan diferensial terpisah dy/dx = 2x. Jika y(0) = 5, berapakah nilai y saat x = 2?`,
      answer: `9`,
      acceptedAnswers: [`9`, `y=9`],
      explanation: `∫ dy = ∫ 2x dx → y = x² + C. y(0)=5 → C=5. Untuk x=2: y = 2² + 5 = 4 + 5 = 9`
    });
    examQuestions.push({
      type: "mcq",
      question: `Gradien ∇f dari f(x, y) = x³ + y³ di titik (1, 2) adalah...`,
      options: [`(3, 12)`, `(1, 8)`, `(3, 6)`, `(6, 12)`],
      answer: 0,
      explanation: `∇f = (∂f/∂x, ∂f/∂y) = (3x², 3y²). Di (1, 2) → (3(1)², 3(2)²) = (3, 12)`
    });
    examQuestions.push({
      type: "essay",
      question: `Berapakah nilai dari integral lipat dua ∫₀¹ ∫₀² 1 dy dx =`,
      answer: `2`,
      acceptedAnswers: [`2`],
      explanation: `∫₀¹ [y]₀² dx = ∫₀¹ 2 dx = 2(1 - 0) = 2`
    });
    examQuestions.push({
      type: "mcq",
      question: `Vektor u = (1, 2) dan v = (k, -2) saling ortogonal (tegak lurus). Berapakah nilai k?`,
      options: [`4`, `2`, `-4`, `0`],
      answer: 0,
      explanation: `u · v = 0 → (1)(k) + (2)(-2) = 0 → k - 4 = 0 → k = 4`
    });
  }

  return {
    id,
    tier,
    grade,
    title,
    summary: `Materi pembelajaran komprehensif tingkat ${tier} (${grade}) dengan fokus penguasaan konsep, rumus praktis, dan latihan bertingkat.`,
    formula: formulas,
    requiredPracticeScore: 75,
    examDurationSeconds: tier === "SD" ? 240 : (tier === "SMP" ? 300 : (tier === "SMA" ? 360 : 420)),
    practiceQuestions,
    examQuestions
  };
}

const fullCurriculum = levelDefinitions.map(def => createLevelData(def));

const outputPath = path.join(__dirname, 'data', 'curriculum.js');
const fileContent = `/**
 * ALPHAMATH MASTER CURRICULUM (160 LEVELS)
 * Dari SD (Level 1-40), SMP (Level 41-80), SMA (Level 81-120), hingga Kuliah (Level 121-160)
 * Dilengkapi dengan rumus terstruktur, latihan bebas timer, dan ujian ber-timer.
 */

window.ALPHAMATH_CURRICULUM = ${JSON.stringify(fullCurriculum, null, 2)};
`;

fs.writeFileSync(outputPath, fileContent, 'utf-8');
console.log(`Successfully generated curriculum at ${outputPath} with ${fullCurriculum.length} levels!`);
