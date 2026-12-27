/**
 * ALPHAMATH MVP FEATURES MODULE
 * - Honest step-by-step local AI Tutor (arithmetic, linear equations, quadratics, Pythagoras, percentages, formula lookup)
 * - Game Center (3 real playable mini-games: Speed Calculation, Tebak Rumus, Benar/Salah Kilat)
 * - Curated Formula Book (SD - Kuliah)
 */

window.ALPHAMATH_FORMULA_BOOK = [
  { tier: 'SD', topic: 'Kecepatan, Jarak, Waktu', formula: 'v = s / t  |  s = v × t  |  t = s / v', example: 'Jarak 120 km ditempuh dalam 2 jam → v = 120 / 2 = 60 km/jam.' },
  { tier: 'SD', topic: 'Luas Bangun Datar', formula: 'Persegi: s²  |  Persegi panjang: p × l  |  Segitiga: ½ × a × t', example: 'Segitiga alas 10 cm, tinggi 6 cm → L = ½ × 10 × 6 = 30 cm².' },
  { tier: 'SD', topic: 'Lingkaran Dasar', formula: 'K = 2πr  |  L = πr²  (π = 22/7 atau 3,14)', example: 'Jari-jari 7 cm → K = 2 × 22/7 × 7 = 44 cm.' },
  { tier: 'SD', topic: 'Pecahan & Persen', formula: 'a/b + c/d = (ad + bc) / bd  |  Persen = (bagian / total) × 100%', example: '1/2 + 1/3 = (3 + 2)/6 = 5/6.' },
  { tier: 'SMP', topic: 'Teorema Pythagoras', formula: 'a² + b² = c²  (c = sisi miring)', example: 'Sisi tegak 6 dan 8 → c = √(36 + 64) = 10.' },
  { tier: 'SMP', topic: 'Persamaan Garis & Gradien', formula: 'm = (y₂ − y₁) / (x₂ − x₁)  |  y = mx + c', example: 'Garis y = 3x − 5 memiliki gradien m = 3.' },
  { tier: 'SMP', topic: 'Barisan Aritmatika', formula: 'Uₙ = a + (n − 1)b  |  Sₙ = n/2 × (2a + (n − 1)b)', example: '3, 7, 11, ... (a = 3, b = 4) → U₅ = 3 + 4×4 = 19.' },
  { tier: 'SMP', topic: 'Sifat Eksponen', formula: 'aᵐ · aⁿ = aᵐ⁺ⁿ  |  aᵐ / aⁿ = aᵐ⁻ⁿ  |  (aᵐ)ⁿ = aᵐⁿ', example: '2³ × 2⁴ = 2⁷ = 128.' },
  { tier: 'SMA', topic: 'Rumus Kuadratik (ABC)', formula: 'x = (−b ± √(b² − 4ac)) / 2a  |  D = b² − 4ac', example: 'x² − 5x + 6 = 0 → D = 25 − 24 = 1 → x = 2 atau 3.' },
  { tier: 'SMA', topic: 'Identitas Trigonometri', formula: 'sin²θ + cos²θ = 1  |  tan θ = sin θ / cos θ', example: 'sin 30° = ½, cos 60° = ½ → sin 30° + cos 60° = 1.' },
  { tier: 'SMA', topic: 'Logaritma', formula: 'ᵃlog(b · c) = ᵃlog b + ᵃlog c  |  ᵃlog(bⁿ) = n · ᵃlog b', example: '²log 32 = ²log 2⁵ = 5.' },
  { tier: 'SMA', topic: 'Determinan Matriks 2×2', formula: 'det([[a, b], [c, d]]) = ad − bc', example: 'det([[3, 2], [1, 4]]) = 12 − 2 = 10.' },
  { tier: 'Kuliah', topic: 'Aturan Rantai Turunan', formula: 'd/dx [f(g(x))] = f\'(g(x)) · g\'(x)', example: 'd/dx (2x + 1)³ = 3(2x + 1)² · 2 = 6(2x + 1)².' },
  { tier: 'Kuliah', topic: 'Integrasi Parsial', formula: '∫ u dv = uv − ∫ v du', example: 'Pilih u yang makin sederhana saat diturunkan (LIATE).' },
  { tier: 'Kuliah', topic: 'Aturan L\'Hôpital', formula: 'lim f(x)/g(x) = lim f\'(x)/g\'(x) untuk bentuk 0/0 atau ∞/∞', example: 'lim(x→0) sin(3x)/x = lim 3cos(3x)/1 = 3.' },
  { tier: 'Kuliah', topic: 'Nilai Eigen', formula: 'det(A − λI) = 0', example: 'Akar persamaan karakteristik adalah nilai eigen λ.' }
];

class AlphaTutorEngine {
  solve(rawInput, levelTier = 'SD') {
    const q = (rawInput || '').trim();
    const low = q.toLowerCase();

    if (!q) {
      return {
        title: 'Tuliskan pertanyaan',
        steps: ['Contoh: "2x + 6 = 14", "pythagoras 6 8", "turunan 3x^2 + 5x", "15 + 28 * 2", atau "rumus lingkaran".'],
        answer: null,
        honestNote: null
      };
    }

    // 1. Pythagoras pattern: "pythagoras 6 8"
    const pyth = low.match(/pythagoras\s+(\d+(?:\.\d+)?)\s+(?:dan\s+)?(\d+(?:\.\d+)?)/);
    if (pyth) {
      const a = parseFloat(pyth[1]);
      const b = parseFloat(pyth[2]);
      const c2 = a * a + b * b;
      const c = Math.sqrt(c2);
      return {
        title: 'Langkah Teorema Pythagoras',
        steps: [
          `Gunakan rumus sisi miring: c² = a² + b²`,
          `Substitusi nilai a = ${a} dan b = ${b}: c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c2}`,
          `Ambil akar kuadrat: c = √${c2} = ${Number.isInteger(c) ? c : c.toFixed(2)}`
        ],
        answer: `Sisi miring c = ${Number.isInteger(c) ? c : c.toFixed(2)}`,
        honestNote: null
      };
    }

    // 2. Linear equation: ax + b = c
    const lin = low.replace(/\s+/g, '').match(/^(-?\d*)x([+-]\d+)?=(-?\d+)$/);
    if (lin) {
      const a = lin[1] === '' || lin[1] === '+' ? 1 : (lin[1] === '-' ? -1 : parseFloat(lin[1]));
      const b = lin[2] ? parseFloat(lin[2]) : 0;
      const c = parseFloat(lin[3]);
      if (a === 0) {
        return {
          title: 'Persamaan tidak memiliki variabel x',
          steps: [`Koefisien x bernilai 0, sehingga ${b} = ${c}.`],
          answer: b === c ? 'Banyak solusi tak terhingga' : 'Tidak ada solusi',
          honestNote: null
        };
      }
      const rhs = c - b;
      const x = rhs / a;
      return {
        title: 'Langkah Persamaan Linear Satu Variabel',
        steps: [
          `Pindahkan konstanta ${b >= 0 ? '+' + b : b} ke ruas kanan: ${a}x = ${c} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} = ${rhs}`,
          `Bagi kedua ruas dengan koefisien ${a}: x = ${rhs} / ${a}`
        ],
        answer: `x = ${Number.isInteger(x) ? x : x.toFixed(2)}`,
        honestNote: null
      };
    }

    // 3. Basic polynomial derivative: "turunan 3x^2 + 5x"
    if (low.startsWith('turunan')) {
      const expr = low.replace(/^turunan\s+/, '').replace(/\s+/g, '');
      const terms = expr.match(/[+-]?[^+-]+/g) || [];
      const derived = [];
      const steps = ['Gunakan aturan pangkat: d/dx (a·xⁿ) = a·n·xⁿ⁻¹'];
      let understood = false;

      terms.forEach(term => {
        const m = term.match(/^([+-]?\d*)x(?:\^(\d+))?$/);
        if (m) {
          understood = true;
          const coef = m[1] === '' || m[1] === '+' ? 1 : (m[1] === '-' ? -1 : parseFloat(m[1]));
          const pow = m[2] ? parseInt(m[2], 10) : 1;
          const newCoef = coef * pow;
          const newPow = pow - 1;
          if (newPow === 0) {
            derived.push(`${newCoef}`);
            steps.push(`Turunan dari ${term} adalah ${newCoef}`);
          } else if (newPow === 1) {
            derived.push(`${newCoef}x`);
            steps.push(`Turunan dari ${term} adalah ${newCoef}x`);
          } else {
            derived.push(`${newCoef}x^${newPow}`);
            steps.push(`Turunan dari ${term} adalah ${newCoef}x^${newPow}`);
          }
        } else if (/^[+-]?\d+$/.test(term)) {
          understood = true;
          steps.push(`Turunan dari konstanta ${term} adalah 0`);
        }
      });

      if (understood) {
        return {
          title: 'Langkah Turunan Fungsi Polinomial',
          steps,
          answer: derived.length ? `f'(x) = ${derived.join(' + ').replace(/\+ -/g, '- ')}` : "f'(x) = 0",
          honestNote: null
        };
      }
    }

    // 4. Safe arithmetic evaluator (numbers + + - * / ( ) . ^ only)
    const sanitized = q.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.').replace(/\s+/g, '');
    if (/^[0-9+\-*/().^]+$/.test(sanitized) && /[0-9]/.test(sanitized)) {
      try {
        const jsExpr = sanitized.replace(/\^/g, '**');
        const val = Function(`"use strict"; return (${jsExpr});`)();
        if (typeof val === 'number' && Number.isFinite(val)) {
          return {
            title: `Evaluasi Hitungan (${levelTier})`,
            steps: [
              `Susun ekspresi: ${sanitized}`,
              `Kerjakan tanda kurung dan pangkat terlebih dahulu, lalu perkalian/pembagian, terakhir penjumlahan/pengurangan.`
            ],
            answer: `Hasil = ${Number.isInteger(val) ? val : parseFloat(val.toFixed(4))}`,
            honestNote: null
          };
        }
      } catch (_) {}
    }

    // 5. Formula Book keyword lookup
    const hits = window.ALPHAMATH_FORMULA_BOOK.filter(f =>
      f.topic.toLowerCase().includes(low) ||
      f.formula.toLowerCase().includes(low) ||
      low.split(/\s+/).some(w => w.length >= 4 && f.topic.toLowerCase().includes(w))
    );
    if (hits.length > 0) {
      const f = hits[0];
      return {
        title: `Rumus: ${f.topic} (${f.tier})`,
        steps: [
          `Rumus utama: ${f.formula}`,
          `Contoh penerapan: ${f.example}`
        ],
        answer: null,
        honestNote: null
      };
    }

    // 6. Honest uncertainty (per PDF §14: AI Tutor must acknowledge uncertainty!)
    return {
      title: 'Belum bisa diselesaikan otomatis',
      steps: [
        'Tutor lokal saat ini mendukung: hitungan aritmatika dasar, persamaan linear (ax + b = c), Pythagoras ("pythagoras 6 8"), turunan polinomial ("turunan 3x^2 + 5x"), dan pencarian rumus.',
        'Coba pecah soal menjadi bagian lebih kecil, atau buka menu Formula Book di tab Belajar untuk melihat rumus yang cocok.'
      ],
      answer: null,
      honestNote: 'Mode offline: AlphaMath belum terhubung ke model AI cloud eksternal, sehingga tidak mengarang jawaban untuk soal di luar kemampuan solver lokal.'
    };
  }
}

window.alphaTutor = new AlphaTutorEngine();

/* --- MINI GAMES ENGINE (Game Center) --- */
class AlphaGames {
  constructor() {
    this.activeGame = null;
    this.timer = null;
    this.timeLeft = 0;
    this.score = 0;
    this.currentQ = null;
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.activeGame = null;
  }

  generateSpeedQuestion() {
    const ops = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = Math.floor(Math.random() * 15) + 2;
    let b = Math.floor(Math.random() * 12) + 2;
    let ans;
    if (op === '+') ans = a + b;
    else if (op === '-') { if (b > a) [a, b] = [b, a]; ans = a - b; }
    else ans = a * b;

    const options = new Set([ans]);
    while (options.size < 4) {
      const offset = (Math.floor(Math.random() * 7) + 1) * (Math.random() > 0.5 ? 1 : -1);
      if (ans + offset >= 0) options.add(ans + offset);
    }
    return { prompt: `${a} ${op} ${b} = ?`, options: Array.from(options).sort(() => Math.random() - 0.5), answer: String(ans) };
  }

  generateFormulaQuestion() {
    const book = window.ALPHAMATH_FORMULA_BOOK;
    const target = book[Math.floor(Math.random() * book.length)];
    const pool = book.filter(f => f.topic !== target.topic).sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [target.topic, ...pool.map(p => p.topic)].sort(() => Math.random() - 0.5);
    return { prompt: `Rumus ini dipakai untuk topik apa?\n${target.formula}`, options, answer: target.topic };
  }

  generateTFQuestion() {
    const a = Math.floor(Math.random() * 12) + 2;
    const b = Math.floor(Math.random() * 12) + 2;
    const real = a * b;
    const isTrue = Math.random() > 0.45;
    const shown = isTrue ? real : real + (Math.floor(Math.random() * 5) + 1) * (Math.random() > 0.5 ? 1 : -1);
    return { prompt: `Benar atau salah: ${a} × ${b} = ${shown}`, options: ['Benar', 'Salah'], answer: isTrue ? 'Benar' : 'Salah' };
  }

  nextQuestion(kind) {
    if (kind === 'speed') return this.generateSpeedQuestion();
    if (kind === 'formula') return this.generateFormulaQuestion();
    return this.generateTFQuestion();
  }
}

window.alphaGames = new AlphaGames();
