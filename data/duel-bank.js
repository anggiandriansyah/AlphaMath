/**
 * ALPHAMATH DUEL QUESTION BANK (80 DISTINCT QUESTIONS)
 * Terpisah dari 200 level Belajar. Terbagi 4 tingkat kesulitan:
 * Easy (20), Medium (20), Hard (20), Expert (20).
 */

window.ALPHAMATH_DUEL_BANK = {
  easy: [
    { q: "Berapakah 18 + 27?", o: ["43", "45", "47", "49"], a: 1, e: "18 + 27 = 45" },
    { q: "Berapakah 64 − 29?", o: ["33", "35", "37", "39"], a: 1, e: "64 − 29 = 35" },
    { q: "Hasil dari 8 × 7 adalah...", o: ["54", "56", "58", "64"], a: 1, e: "8 × 7 = 56" },
    { q: "Berapakah 72 ÷ 9?", o: ["6", "7", "8", "9"], a: 2, e: "72 ÷ 9 = 8" },
    { q: "50% dari 80 adalah...", o: ["20", "30", "40", "50"], a: 2, e: "0,5 × 80 = 40" },
    { q: "Keliling persegi bersisi 9 cm adalah...", o: ["18 cm", "27 cm", "36 cm", "81 cm"], a: 2, e: "K = 4 × 9 = 36 cm" },
    { q: "Luas persegi panjang 12 cm × 5 cm adalah...", o: ["34 cm²", "50 cm²", "60 cm²", "70 cm²"], a: 2, e: "L = 12 × 5 = 60 cm²" },
    { q: "Berapakah 15 + 6 × 2?", o: ["27", "42", "30", "24"], a: 0, e: "6 × 2 = 12; 15 + 12 = 27" },
    { q: "Angka berikutnya dari pola 4, 8, 12, 16, ...", o: ["18", "20", "22", "24"], a: 1, e: "Bertambah 4 setiap langkah → 20" },
    { q: "Berapakah ¼ dari 100?", o: ["20", "25", "40", "50"], a: 1, e: "100 ÷ 4 = 25" },
    { q: "2 jam sama dengan berapa menit?", o: ["90", "100", "120", "150"], a: 2, e: "2 × 60 = 120 menit" },
    { q: "Faktor persekutuan terbesar (FPB) dari 12 dan 18 adalah...", o: ["3", "4", "6", "9"], a: 2, e: "FPB(12, 18) = 6" },
    { q: "Kelipatan persekutuan terkecil (KPK) dari 4 dan 6 adalah...", o: ["8", "12", "18", "24"], a: 1, e: "KPK(4, 6) = 12" },
    { q: "Manakah yang termasuk bilangan prima?", o: ["9", "15", "19", "21"], a: 2, e: "19 hanya habis dibagi 1 dan 19" },
    { q: "Luas segitiga alas 10 cm, tinggi 6 cm adalah...", o: ["16 cm²", "30 cm²", "40 cm²", "60 cm²"], a: 1, e: "L = ½ × 10 × 6 = 30 cm²" },
    { q: "Berapakah 100 − (35 + 28)?", o: ["35", "37", "39", "43"], a: 1, e: "35 + 28 = 63; 100 − 63 = 37" },
    { q: "Desimal dari 3/4 adalah...", o: ["0,25", "0,5", "0,75", "0,8"], a: 2, e: "3 ÷ 4 = 0,75" },
    { q: "Jumlah sudut dalam segitiga selalu...", o: ["90°", "180°", "270°", "360°"], a: 1, e: "Total sudut segitiga = 180°" },
    { q: "Berapakah 9 × 9 − 11?", o: ["60", "70", "72", "80"], a: 1, e: "81 − 11 = 70" },
    { q: "Rata-rata dari 6, 8, dan 10 adalah...", o: ["7", "8", "9", "10"], a: 1, e: "(6 + 8 + 10) ÷ 3 = 8" }
  ],
  medium: [
    { q: "Nilai dari (−12) × (−5) − 18 adalah...", o: ["42", "52", "−78", "78"], a: 0, e: "60 − 18 = 42" },
    { q: "Jika 3x − 7 = 20, nilai x adalah...", o: ["7", "8", "9", "10"], a: 2, e: "3x = 27 → x = 9" },
    { q: "Sisi miring segitiga siku-siku dengan sisi 9 dan 12 adalah...", o: ["13", "14", "15", "18"], a: 2, e: "√(81 + 144) = √225 = 15" },
    { q: "Hasil dari 2³ × 2⁴ ÷ 2² adalah...", o: ["16", "32", "64", "128"], a: 1, e: "2^(3+4−2) = 2⁵ = 32" },
    { q: "Sederhana dari √75 adalah...", o: ["3√5", "5√3", "5√5", "15√3"], a: 1, e: "√(25 × 3) = 5√3" },
    { q: "Gradien garis y = −4x + 9 adalah...", o: ["−4", "4", "9", "−9"], a: 0, e: "Pada y = mx + c, gradien m = −4" },
    { q: "Harga baju Rp200.000 diskon 25%. Harga bayarnya...", o: ["Rp125.000", "Rp140.000", "Rp150.000", "Rp175.000"], a: 2, e: "200.000 × 0,75 = 150.000" },
    { q: "Suku ke-7 barisan 5, 9, 13, 17, ... adalah...", o: ["25", "27", "29", "33"], a: 2, e: "U7 = 5 + 6 × 4 = 29" },
    { q: "Keliling lingkaran berjari-jari 14 cm (π = 22/7)...", o: ["44 cm", "66 cm", "88 cm", "154 cm"], a: 2, e: "K = 2 × 22/7 × 14 = 88 cm" },
    { q: "Hasil pemfaktoran x² − 49 adalah...", o: ["(x−7)²", "(x+7)²", "(x−7)(x+7)", "(x−49)(x+1)"], a: 2, e: "Selisih dua kuadrat: (x−7)(x+7)" },
    { q: "Median dari data 3, 7, 2, 9, 5 adalah...", o: ["3", "5", "6", "7"], a: 1, e: "Urutan 2, 3, 5, 7, 9 → median 5" },
    { q: "Peluang muncul angka genap pada 1 dadu adalah...", o: ["1/6", "1/3", "1/2", "2/3"], a: 2, e: "{2,4,6} → 3/6 = 1/2" },
    { q: "Jika 4 pekerja selesai 6 hari, 8 pekerja selesai berapa hari?", o: ["2 hari", "3 hari", "4 hari", "12 hari"], a: 1, e: "Perbandingan berbalik: 24 ÷ 8 = 3 hari" },
    { q: "Penyelesaian 2x + y = 10 dan x − y = 2: nilai x adalah...", o: ["2", "3", "4", "6"], a: 2, e: "Jumlahkan: 3x = 12 → x = 4" },
    { q: "Volume kubus berusuk 6 cm adalah...", o: ["36 cm³", "108 cm³", "216 cm³", "256 cm³"], a: 2, e: "V = 6³ = 216 cm³" },
    { q: "Sudut pelurus dari 65° adalah...", o: ["25°", "105°", "115°", "125°"], a: 2, e: "180° − 65° = 115°" },
    { q: "Sudut penyiku dari 38° adalah...", o: ["42°", "52°", "62°", "142°"], a: 1, e: "90° − 38° = 52°" },
    { q: "Jarak dua titik (1, 2) dan (4, 6) adalah...", o: ["3", "4", "5", "7"], a: 2, e: "√((4−1)² + (6−2)²) = √25 = 5" },
    { q: "Bentuk baku dari 45.000 adalah...", o: ["4,5 × 10³", "4,5 × 10⁴", "45 × 10⁴", "0,45 × 10⁵"], a: 1, e: "4,5 × 10⁴" },
    { q: "Jika f(x) = 3x − 5, maka f(6) =", o: ["11", "13", "15", "18"], a: 1, e: "3(6) − 5 = 18 − 5 = 13" }
  ],
  hard: [
    { q: "Nilai diskriminan dari 2x² − 5x + 3 = 0 adalah...", o: ["−1", "1", "7", "49"], a: 1, e: "D = (−5)² − 4(2)(3) = 25 − 24 = 1" },
    { q: "Jumlah akar-akar x² − 8x + 15 = 0 adalah...", o: ["−8", "8", "15", "−15"], a: 1, e: "x₁ + x₂ = −b/a = 8" },
    { q: "Nilai dari ²log 16 + ³log 9 adalah...", o: ["5", "6", "7", "8"], a: 1, e: "4 + 2 = 6" },
    { q: "Nilai dari sin 30° + cos 60° + tan 45° adalah...", o: ["1", "1,5", "2", "2,5"], a: 2, e: "0,5 + 0,5 + 1 = 2" },
    { q: "Determinan matriks [[5, 3], [2, 4]] adalah...", o: ["12", "14", "18", "26"], a: 1, e: "(5)(4) − (3)(2) = 14" },
    { q: "Jumlah deret geometri tak hingga a = 16, r = 1/2...", o: ["24", "32", "48", "64"], a: 1, e: "S∞ = 16 / (1 − 0,5) = 32" },
    { q: "Banyak kombinasi C(6, 2) adalah...", o: ["12", "15", "20", "30"], a: 1, e: "6 × 5 ÷ 2 = 15" },
    { q: "Banyak permutasi P(5, 2) adalah...", o: ["10", "15", "20", "25"], a: 2, e: "5 × 4 = 20" },
    { q: "Jika f(x) = 2x + 1 dan g(x) = x², maka (f ∘ g)(3) =", o: ["13", "19", "49", "18"], a: 1, e: "g(3) = 9 → f(9) = 19" },
    { q: "Invers dari fungsi f(x) = 4x − 8 adalah...", o: ["(x+8)/4", "(x−8)/4", "4x+8", "x/4+8"], a: 0, e: "y = 4x − 8 → x = (y+8)/4" },
    { q: "Nilai lim(x→3) (x² − 9)/(x − 3) adalah...", o: ["0", "3", "6", "9"], a: 2, e: "lim (x+3) = 6" },
    { q: "Turunan pertama f(x) = 4x³ − 2x di x = 1 adalah...", o: ["8", "10", "12", "14"], a: 1, e: "f'(x) = 12x² − 2 → f'(1) = 10" },
    { q: "Dot product vektor u = (3, −2) dan v = (4, 5) adalah...", o: ["2", "10", "22", "−2"], a: 0, e: "3(4) + (−2)(5) = 12 − 10 = 2" },
    { q: "Nilai dari ⁵log 125 − ²log 8 adalah...", o: ["0", "1", "2", "3"], a: 0, e: "3 − 3 = 0" },
    { q: "Sumbu simetri parabola y = x² − 6x + 5 adalah...", o: ["x = −3", "x = 2", "x = 3", "x = 6"], a: 2, e: "x = −b/(2a) = 6/2 = 3" },
    { q: "Nilai dari cos 0° + sin 90° adalah...", o: ["0", "1", "2", "√2"], a: 2, e: "1 + 1 = 2" },
    { q: "Panjang vektor (3, 4, 12) adalah...", o: ["12", "13", "15", "19"], a: 1, e: "√(9 + 16 + 144) = √169 = 13" },
    { q: "Suku tengah antara 4 dan 36 (barisan geometri positif)...", o: ["12", "16", "20", "24"], a: 0, e: "√(4 × 36) = √144 = 12" },
    { q: "Banyak susunan huruf dari kata 'MAT' adalah...", o: ["3", "6", "9", "12"], a: 1, e: "3! = 6" },
    { q: "Nilai dari 2sin(15°)cos(15°) adalah...", o: ["1/4", "1/2", "√2/2", "√3/2"], a: 1, e: "sin(30°) = 1/2" }
  ],
  expert: [
    { q: "Nilai dari lim(x→0) sin(5x) / (2x) adalah...", o: ["2/5", "5/2", "5", "0"], a: 1, e: "Aturan L'Hôpital / identitas → 5/2" },
    { q: "Integral tentu ∫₀² 3x² dx =", o: ["4", "6", "8", "12"], a: 2, e: "[x³]₀² = 8 − 0 = 8" },
    { q: "Sisa pembagian 7²⁰²⁶ mod 6 adalah...", o: ["0", "1", "2", "5"], a: 1, e: "7 ≡ 1 (mod 6) → 1²⁰²⁶ ≡ 1" },
    { q: "Banyak faktor positif dari 36 adalah...", o: ["6", "8", "9", "12"], a: 2, e: "36 = 2²·3² → (2+1)(2+1) = 9" },
    { q: "Jika x + 1/x = 5, maka x² + 1/x² =", o: ["21", "23", "25", "27"], a: 1, e: "5² − 2 = 23" },
    { q: "Banyak diagonal pada segi-8 beraturan adalah...", o: ["16", "20", "24", "28"], a: 1, e: "8(8−3)/2 = 20" },
    { q: "Nilai eigen matriks diagonal [[4, 0], [0, −2]] adalah...", o: ["4 dan 2", "4 dan −2", "2 dan −2", "0 dan 4"], a: 1, e: "Elemen diagonal utama: 4 dan −2" },
    { q: "Turunan parsial ∂/∂x dari f(x,y) = x³y² + 4y di (1,2)...", o: ["6", "12", "16", "24"], a: 1, e: "3x²y² di (1,2) = 3(1)(4) = 12" },
    { q: "Jika dy/dx = 3x² dan y(0) = 2, maka y(2) =", o: ["6", "8", "10", "12"], a: 2, e: "y = x³ + 2 → y(2) = 8 + 2 = 10" },
    { q: "Ada 7 orang saling berjabat tangan 1x. Totalnya...", o: ["14", "21", "28", "42"], a: 1, e: "C(7,2) = 7 × 6 ÷ 2 = 21" },
    { q: "Digit satuan dari 3⁵ adalah...", o: ["1", "3", "7", "9"], a: 1, e: "3⁵ = 243 → digit satuan 3" },
    { q: "Integral tak wajar ∫₀^∞ e^(−x) dx =", o: ["0", "1", "e", "∞"], a: 1, e: "[−e^(−x)]₀^∞ = 0 − (−1) = 1" },
    { q: "Nilai minimum f(x) = x² − 4x + 11 adalah...", o: ["5", "7", "9", "11"], a: 1, e: "f'(x)=2x−4=0 → x=2 → f(2)=7" },
    { q: "Untuk a, b > 0 dan a + b = 12, nilai maksimum a·b adalah...", o: ["24", "32", "36", "48"], a: 2, e: "AM-GM: maksimum saat a=b=6 → 36" },
    { q: "Biner 1011₂ dalam desimal adalah...", o: ["9", "10", "11", "13"], a: 2, e: "8 + 0 + 2 + 1 = 11" },
    { q: "Konversi 25₁₀ ke biner adalah...", o: ["11001", "11011", "10101", "11100"], a: 0, e: "16 + 8 + 1 = 25 → 11001₂" },
    { q: "Integral lipat ∫₀¹ ∫₀³ 2 dy dx =", o: ["3", "4", "6", "9"], a: 2, e: "2 × 3 × 1 = 6" },
    { q: "Nilai dari lim(x→∞) (6x² + 1)/(2x² − 5) =", o: ["0", "2", "3", "6"], a: 2, e: "Rasio koefisien pangkat tertinggi: 6/2 = 3" },
    { q: "Turunan kedua dari f(x) = x⁴ di x = 1 adalah...", o: ["4", "8", "12", "24"], a: 2, e: "f''(x) = 12x² → f''(1) = 12" },
    { q: "Jumlah 1 + 2 + 3 + ... + 20 adalah...", o: ["190", "200", "210", "220"], a: 2, e: "20 × 21 ÷ 2 = 210" }
  ]
};

/* Pick N deterministic-shuffled questions from the dedicated Duel Bank (NEVER from Belajar) */
window.pickDuelBankQuestions = function(difficulty = 'easy', count = 10, seedStr = '') {
  const bank = window.ALPHAMATH_DUEL_BANK[difficulty] || window.ALPHAMATH_DUEL_BANK.easy;
  const arr = [...bank];
  let seed = 0;
  if (seedStr) {
    for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) % 999983;
  } else {
    seed = Math.floor(Math.random() * 999900) + 1;
  }
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(count, arr.length)).map(item => ({
    type: 'mcq',
    question: item.q,
    options: item.o,
    answer: item.a,
    explanation: item.e
  }));
};
