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

/* --- UNIVERSAL CHARACTER ACCESSORIES (Unlocked by Total EXP, works on ALL characters) --- */
window.ALPHAMATH_OWL_OUTFITS = [
  { id: 'none', name: 'Polos', minExp: 0 },
  { id: 'glasses', name: 'Kacamata Pintar', minExp: 50 },
  { id: 'bow', name: 'Pita Merah', minExp: 100 },
  { id: 'scarf', name: 'Syal Hangat', minExp: 200 },
  { id: 'leaf', name: 'Tunas Matcha', minExp: 300 },
  { id: 'sunglasses', name: 'Kacamata Keren', minExp: 450 },
  { id: 'beanie', name: 'Kupluk Rajut', minExp: 600 },
  { id: 'headphones', name: 'Headphone Fokus', minExp: 800 },
  { id: 'gradcap', name: 'Topi Toga', minExp: 1000 },
  { id: 'crown', name: 'Mahkota Alpha', minExp: 1500 }
];

window.getOutfitOverlaySvg = function(outfitId = 'none', charId = 'owl') {
  if (!outfitId || outfitId === 'none') return '';

  const eyeMap = {
    owl: { lx: 76, rx: 120, y: 88, r: 21, cx: 98 },
    cat: { lx: 76, rx: 124, y: 102, r: 19, cx: 100 },
    fox: { lx: 76, rx: 124, y: 108, r: 16, cx: 100 },
    frog: { lx: 68, rx: 132, y: 68, r: 18, cx: 100 },
    bunny: { lx: 80, rx: 120, y: 116, r: 16, cx: 100 },
    bear: { lx: 78, rx: 122, y: 104, r: 17, cx: 100 }
  };
  const topYMap = { owl: 52, cat: 58, fox: 66, frog: 66, bunny: 76, bear: 62 };
  const neckYMap = { owl: 128, cat: 136, fox: 140, frog: 136, bunny: 144, bear: 140 };
  const e = eyeMap[charId] || eyeMap.owl;
  const topY = topYMap[charId] || 56;
  const neckY = neckYMap[charId] || 132;
  const cx = e.cx;

  if (outfitId === 'glasses') {
    return `
      <circle cx="${e.lx}" cy="${e.y}" r="${e.r}" fill="none" stroke="#B84A27" stroke-width="5"/>
      <circle cx="${e.rx}" cy="${e.y}" r="${e.r}" fill="none" stroke="#B84A27" stroke-width="5"/>
      <path d="M${e.lx + e.r} ${e.y} Q${cx} ${e.y - 8} ${e.rx - e.r} ${e.y}" stroke="#B84A27" stroke-width="4.5" fill="none"/>
    `;
  }
  if (outfitId === 'sunglasses') {
    const rw = e.r + 2;
    const rh = Math.round(e.r * 0.72);
    return `
      <rect x="${e.lx - rw}" y="${e.y - rh}" width="${rw * 2}" height="${rh * 2}" rx="8" fill="#1F2922" stroke="#2B3A2E" stroke-width="4"/>
      <rect x="${e.rx - rw}" y="${e.y - rh}" width="${rw * 2}" height="${rh * 2}" rx="8" fill="#1F2922" stroke="#2B3A2E" stroke-width="4"/>
      <line x1="${e.lx + rw}" y1="${e.y - 2}" x2="${e.rx - rw}" y2="${e.y - 2}" stroke="#2B3A2E" stroke-width="5"/>
      <line x1="${e.lx - rw + 7}" y1="${e.y - rh + 5}" x2="${e.lx - 4}" y2="${e.y + rh - 5}" stroke="#FEFCF6" stroke-opacity="0.45" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="${e.rx - rw + 7}" y1="${e.y - rh + 5}" x2="${e.rx - 4}" y2="${e.y + rh - 5}" stroke="#FEFCF6" stroke-opacity="0.45" stroke-width="3.5" stroke-linecap="round"/>
    `;
  }
  if (outfitId === 'bow') {
    const by = topY + (charId === 'frog' ? -2 : 4);
    return `
      <path d="M${cx} ${by} L${cx - 24} ${by - 12} Q${cx - 28} ${by} ${cx - 22} ${by + 12} Z" fill="#E05A47" stroke="#2B3A2E" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M${cx} ${by} L${cx + 24} ${by - 12} Q${cx + 28} ${by} ${cx + 22} ${by + 12} Z" fill="#E05A47" stroke="#2B3A2E" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="${cx}" cy="${by}" r="7" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3"/>
    `;
  }
  if (outfitId === 'scarf') {
    return `
      <path d="M${cx - 42} ${neckY} Q${cx} ${neckY + 18} ${cx + 42} ${neckY} L${cx + 38} ${neckY + 15} Q${cx} ${neckY + 32} ${cx - 38} ${neckY + 15} Z" fill="#B84A27" stroke="#2B3A2E" stroke-width="3.5"/>
      <path d="M${cx + 16} ${neckY + 12} L${cx + 28} ${neckY + 36} L${cx + 12} ${neckY + 34} L${cx + 6} ${neckY + 14} Z" fill="#B84A27" stroke="#2B3A2E" stroke-width="3"/>
    `;
  }
  if (outfitId === 'leaf') {
    const ly = topY;
    return `
      <path d="M${cx} ${ly + 8} Q${cx} ${ly - 14} ${cx + 8} ${ly - 22}" fill="none" stroke="#2B3A2E" stroke-width="4" stroke-linecap="round"/>
      <path d="M${cx + 6} ${ly - 18} Q${cx + 28} ${ly - 26} ${cx + 30} ${ly - 6} Q${cx + 12} ${ly - 4} ${cx + 6} ${ly - 18} Z" fill="#6BBF8A" stroke="#2B3A2E" stroke-width="3" stroke-linejoin="round"/>
      <path d="M${cx + 2} ${ly - 12} Q${cx - 18} ${ly - 24} ${cx - 18} ${ly - 6} Q${cx - 4} ${ly - 4} ${cx + 2} ${ly - 12} Z" fill="#A8E0C0" stroke="#2B3A2E" stroke-width="3" stroke-linejoin="round"/>
    `;
  }
  if (outfitId === 'beanie') {
    const by = topY + 6;
    return `
      <path d="M${cx - 42} ${by} Q${cx - 36} ${by - 36} ${cx} ${by - 36} Q${cx + 36} ${by - 36} ${cx + 42} ${by} Z" fill="#B84A27" stroke="#2B3A2E" stroke-width="4"/>
      <rect x="${cx - 46}" y="${by - 6}" width="92" height="14" rx="7" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3.5"/>
      <circle cx="${cx}" cy="${by - 40}" r="9" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="3.5"/>
    `;
  }
  if (outfitId === 'headphones') {
    const hy = e.y;
    const bandTop = topY - 12;
    return `
      <path d="M${cx - 56} ${hy} C${cx - 58} ${bandTop}, ${cx + 58} ${bandTop}, ${cx + 56} ${hy}" fill="none" stroke="#1D4A6B" stroke-width="8" stroke-linecap="round"/>
      <rect x="${cx - 66}" y="${hy - 16}" width="18" height="32" rx="8" fill="#5FA8D3" stroke="#2B3A2E" stroke-width="3.5"/>
      <rect x="${cx + 48}" y="${hy - 16}" width="18" height="32" rx="8" fill="#5FA8D3" stroke="#2B3A2E" stroke-width="3.5"/>
    `;
  }
  if (outfitId === 'gradcap') {
    const gy = topY;
    return `
      <polygon points="${cx},${gy - 30} ${cx + 48},${gy - 8} ${cx},${gy + 8} ${cx - 48},${gy - 8}" fill="#2B3A2E" stroke="#F4D35E" stroke-width="3"/>
      <rect x="${cx - 24}" y="${gy}" width="48" height="12" rx="4" fill="#2B3A2E"/>
      <line x1="${cx + 46}" y1="${gy - 7}" x2="${cx + 52}" y2="${gy + 18}" stroke="#F4D35E" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${cx + 52}" cy="${gy + 20}" r="4.5" fill="#F4D35E"/>
    `;
  }
  if (outfitId === 'crown') {
    const ky = topY + 6;
    return `
      <path d="M${cx - 34} ${ky} L${cx - 26} ${ky - 30} L${cx - 10} ${ky - 12} L${cx} ${ky - 36} L${cx + 10} ${ky - 12} L${cx + 26} ${ky - 30} L${cx + 34} ${ky} Z" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="${cx}" cy="${ky - 12}" r="4.5" fill="#B84A27"/>
    `;
  }
  return '';
};

window.renderAlphaOwlSvg = function(outfitId = 'none', size = 84) {
  const accessory = window.getOutfitOverlaySvg(outfitId, 'owl');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Alpha Owl">
    <rect x="12" y="12" width="176" height="176" rx="52" fill="#A8E0C0"/>
    <rect x="12" y="12" width="176" height="176" rx="52" fill="none" stroke="#2B3A2E" stroke-width="5"/>
    <path d="M148 38 C166 36 168 54 150 62 C142 54 140 44 148 38 Z" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3.5"/>
    <ellipse cx="98" cy="108" rx="56" ry="52" fill="#2B3A2E"/>
    <ellipse cx="98" cy="126" rx="34" ry="26" fill="#FEFCF6"/>
    <ellipse cx="46" cy="116" rx="13" ry="24" transform="rotate(16 46 116)" fill="#B84A27" stroke="#2B3A2E" stroke-width="4"/>
    <ellipse cx="150" cy="116" rx="13" ry="24" transform="rotate(-16 150 116)" fill="#B84A27" stroke="#2B3A2E" stroke-width="4"/>
    <path d="M56 72 L48 44 L76 60 Z" fill="#2B3A2E"/>
    <path d="M140 72 L148 44 L120 60 Z" fill="#2B3A2E"/>
    <circle cx="76" cy="88" r="19" fill="#FEFCF6" stroke="#F4D35E" stroke-width="4"/>
    <circle cx="120" cy="88" r="19" fill="#FEFCF6" stroke="#F4D35E" stroke-width="4"/>
    <circle cx="78" cy="89" r="8.5" fill="#2B3A2E"/>
    <circle cx="118" cy="89" r="8.5" fill="#2B3A2E"/>
    <circle cx="75" cy="86" r="3" fill="#FFFFFF"/>
    <circle cx="115" cy="86" r="3" fill="#FFFFFF"/>
    <path d="M90 100 L106 100 L98 113 Z" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3" stroke-linejoin="round"/>
    <path d="M112 119 C108 128 103 136 93 136 C87 136 83 132 83 127 C83 121 88 117 95 117 C101 117 104 122 106 128 C108 132 110 136 115 136" fill="none" stroke="#B84A27" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="82" cy="160" rx="10" ry="6" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3"/>
    <ellipse cx="114" cy="160" rx="10" ry="6" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3"/>
    ${accessory}
  </svg>`;
};

/* --- DETERMINISTIC 6-DIGIT ROOM DUEL (Same code = same 5 questions for friends!) --- */
window.generateDuelQuestions = function(roomCode) {
  let seed = 0;
  const code = String(roomCode || '123456').replace(/\D/g, '').padStart(6, '0').slice(0, 6);
  for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 999983;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const questions = [];
  for (let i = 0; i < 5; i++) {
    const typePick = Math.floor(nextRand() * 3);
    const a = Math.floor(nextRand() * 20) + 5;
    const b = Math.floor(nextRand() * 12) + 2;
    let prompt, ans, explanation;
    if (typePick === 0) {
      ans = a + b * 2;
      prompt = `[Room ${code}] Hitunglah: ${a} + ${b} × 2`;
      explanation = `${b} × 2 = ${b * 2}, lalu ${a} + ${b * 2} = ${ans}`;
    } else if (typePick === 1) {
      ans = a;
      const rhs = 2 * a + b;
      prompt = `[Room ${code}] Jika 2x + ${b} = ${rhs}, berapakah x?`;
      explanation = `2x = ${rhs - b} → x = ${ans}`;
    } else {
      ans = a * b;
      prompt = `[Room ${code}] Berapakah hasil dari ${a} × ${b}?`;
      explanation = `${a} × ${b} = ${ans}`;
    }
    const opts = new Set([ans]);
    while (opts.size < 4) {
      const off = (Math.floor(nextRand() * 9) + 1) * (nextRand() > 0.5 ? 1 : -1);
      if (ans + off >= 0) opts.add(ans + off);
    }
    const arr = Array.from(opts).sort(() => nextRand() - 0.5);
    questions.push({
      type: 'mcq',
      question: prompt,
      options: arr.map(String),
      answer: arr.indexOf(ans),
      explanation
    });
  }
  return { code, questions };
};

/* --- DUEL 1V1 CHARACTERS (Matcha & Peach SVG Mascots) --- */
window.ALPHAMATH_DUEL_CHARS = [
  { id: 'owl', name: 'Alpha Owl', tag: 'Penjelajah', desc: 'Memakai outfit Alpha Owl pilihanmu.', price: 0 },
  { id: 'cat', name: 'Mochi Cat', tag: 'Cerdik', desc: 'Kucing krem berkacamata yang teliti.', price: 0 },
  { id: 'fox', name: 'Berry Fox', tag: 'Cepat', desc: 'Rubah lincah ber-bandana madu.', price: 0 },
  { id: 'frog', name: 'Matcha Frog', tag: 'Fokus', desc: 'Katak kalem pemakai ikat bintang.', price: 0 },
  { id: 'bunny', name: 'Sky Bunny', tag: 'Eksklusif', desc: 'Kelinci biru langit yang gesit.', price: 150 },
  { id: 'bear', name: 'Honey Bear', tag: 'Eksklusif', desc: 'Beruang madu tenang dan kuat.', price: 220 }
];

window.renderDuelCharSvg = function(charId = 'owl', size = 84, owlOutfit = 'none') {
  if (charId === 'owl') return window.renderAlphaOwlSvg(owlOutfit, size);
  const extra = window.getOutfitOverlaySvg ? window.getOutfitOverlaySvg(owlOutfit, charId) : '';

  if (charId === 'cat') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Mochi Cat">
      <rect x="12" y="12" width="176" height="176" rx="52" fill="#FDE7DF"/>
      <rect x="12" y="12" width="176" height="176" rx="52" fill="none" stroke="#7A2D15" stroke-width="5"/>
      <path d="M52 84 L44 38 Q46 30 56 36 L84 58 Z" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="5" stroke-linejoin="round"/>
      <path d="M148 84 L156 38 Q154 30 144 36 L116 58 Z" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="5" stroke-linejoin="round"/>
      <path d="M56 72 L52 46 L72 60 Z" fill="#FF8FA3"/>
      <path d="M144 72 L148 46 L128 60 Z" fill="#FF8FA3"/>
      <ellipse cx="100" cy="112" rx="58" ry="50" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="5"/>
      <circle cx="76" cy="102" r="16" fill="#DCEEF8" fill-opacity="0.65" stroke="#1D4A6B" stroke-width="4.5"/>
      <circle cx="124" cy="102" r="16" fill="#DCEEF8" fill-opacity="0.65" stroke="#1D4A6B" stroke-width="4.5"/>
      <line x1="92" y1="102" x2="108" y2="102" stroke="#1D4A6B" stroke-width="4.5"/>
      <circle cx="76" cy="102" r="5.5" fill="#2B3A2E"/>
      <circle cx="124" cy="102" r="5.5" fill="#2B3A2E"/>
      <circle cx="74" cy="100" r="2" fill="#FFFFFF"/>
      <circle cx="122" cy="100" r="2" fill="#FFFFFF"/>
      <path d="M95 118 L105 118 L100 124 Z" fill="#FF8FA3" stroke="#2B3A2E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M90 128 Q95 134 100 128 Q105 134 110 128" fill="none" stroke="#2B3A2E" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="34" y1="112" x2="54" y2="115" stroke="#2B3A2E" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="146" y1="115" x2="166" y2="112" stroke="#2B3A2E" stroke-width="3.5" stroke-linecap="round"/>
      ${extra}
    </svg>`;
  }

  if (charId === 'fox') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Berry Fox">
      <rect x="12" y="12" width="176" height="176" rx="52" fill="#DCEEF8"/>
      <rect x="12" y="12" width="176" height="176" rx="52" fill="none" stroke="#1D4A6B" stroke-width="5"/>
      <path d="M48 92 L38 36 L88 64 Z" fill="#B84A27" stroke="#2B3A2E" stroke-width="5" stroke-linejoin="round"/>
      <path d="M152 92 L162 36 L112 64 Z" fill="#B84A27" stroke="#2B3A2E" stroke-width="5" stroke-linejoin="round"/>
      <path d="M56 76 L50 48 L74 62 Z" fill="#FEFCF6"/>
      <path d="M144 76 L150 48 L126 62 Z" fill="#FEFCF6"/>
      <path d="M40 108 C40 68 160 68 160 108 C160 144 128 162 100 162 C72 162 40 144 40 108 Z" fill="#B84A27" stroke="#2B3A2E" stroke-width="5"/>
      <path d="M46 118 Q100 132 100 160 Q68 158 46 118 Z" fill="#FEFCF6"/>
      <path d="M154 118 Q100 132 100 160 Q132 158 154 118 Z" fill="#FEFCF6"/>
      <!-- Honey headband -->
      <path d="M48 80 Q100 68 152 80 L154 92 Q100 80 46 92 Z" fill="#F4D35E" stroke="#2B3A2E" stroke-width="3.5"/>
      <circle cx="76" cy="108" r="7" fill="#2B3A2E"/>
      <circle cx="124" cy="108" r="7" fill="#2B3A2E"/>
      <circle cx="74" cy="106" r="2.5" fill="#FFFFFF"/>
      <circle cx="122" cy="106" r="2.5" fill="#FFFFFF"/>
      <ellipse cx="100" cy="134" rx="10" ry="7" fill="#2B3A2E"/>
      <path d="M90 146 Q100 153 110 146" fill="none" stroke="#2B3A2E" stroke-width="3.5" stroke-linecap="round"/>
      ${extra}
    </svg>`;
  }

  if (charId === 'bunny') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Sky Bunny">
      <rect x="12" y="12" width="176" height="176" rx="52" fill="#DCEEF8"/>
      <rect x="12" y="12" width="176" height="176" rx="52" fill="none" stroke="#1D4A6B" stroke-width="5"/>
      <ellipse cx="76" cy="56" rx="15" ry="34" transform="rotate(-10 76 56)" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="5"/>
      <ellipse cx="124" cy="56" rx="15" ry="34" transform="rotate(10 124 56)" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="5"/>
      <ellipse cx="76" cy="58" rx="7" ry="20" transform="rotate(-10 76 58)" fill="#FF8FA3"/>
      <ellipse cx="124" cy="58" rx="7" ry="20" transform="rotate(10 124 58)" fill="#FF8FA3"/>
      <ellipse cx="100" cy="122" rx="52" ry="44" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="5"/>
      <circle cx="80" cy="116" r="6" fill="#2B3A2E"/>
      <circle cx="120" cy="116" r="6" fill="#2B3A2E"/>
      <circle cx="78" cy="114" r="2.2" fill="#FFFFFF"/>
      <circle cx="118" cy="114" r="2.2" fill="#FFFFFF"/>
      <ellipse cx="64" cy="130" rx="8" ry="5" fill="#FF8FA3"/>
      <ellipse cx="136" cy="130" rx="8" ry="5" fill="#FF8FA3"/>
      <path d="M94 128 L106 128 L100 135 Z" fill="#FF8FA3"/>
      <path d="M92 140 Q100 146 108 140" fill="none" stroke="#2B3A2E" stroke-width="3.5" stroke-linecap="round"/>
      ${extra}
    </svg>`;
  }

  if (charId === 'bear') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Honey Bear">
      <rect x="12" y="12" width="176" height="176" rx="52" fill="#F4D35E"/>
      <rect x="12" y="12" width="176" height="176" rx="52" fill="none" stroke="#5C4308" stroke-width="5"/>
      <circle cx="56" cy="64" r="22" fill="#8C5A3C" stroke="#2B3A2E" stroke-width="5"/>
      <circle cx="144" cy="64" r="22" fill="#8C5A3C" stroke="#2B3A2E" stroke-width="5"/>
      <circle cx="56" cy="64" r="10" fill="#FDE7DF"/>
      <circle cx="144" cy="64" r="10" fill="#FDE7DF"/>
      <ellipse cx="100" cy="114" rx="56" ry="50" fill="#8C5A3C" stroke="#2B3A2E" stroke-width="5"/>
      <ellipse cx="100" cy="132" rx="28" ry="20" fill="#FDE7DF"/>
      <circle cx="78" cy="104" r="6.5" fill="#2B3A2E"/>
      <circle cx="122" cy="104" r="6.5" fill="#2B3A2E"/>
      <circle cx="76" cy="102" r="2.2" fill="#FFFFFF"/>
      <circle cx="120" cy="102" r="2.2" fill="#FFFFFF"/>
      <ellipse cx="100" cy="126" rx="10" ry="7" fill="#2B3A2E"/>
      <path d="M90 138 Q100 144 110 138" fill="none" stroke="#2B3A2E" stroke-width="3.5" stroke-linecap="round"/>
      ${extra}
    </svg>`;
  }

  // Matcha Frog
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Matcha Frog">
    <rect x="12" y="12" width="176" height="176" rx="52" fill="#F9E79F"/>
    <rect x="12" y="12" width="176" height="176" rx="52" fill="none" stroke="#5C4308" stroke-width="5"/>
    <!-- Frog eye bumps -->
    <circle cx="68" cy="68" r="24" fill="#6BBF8A" stroke="#2B3A2E" stroke-width="5"/>
    <circle cx="132" cy="68" r="24" fill="#6BBF8A" stroke="#2B3A2E" stroke-width="5"/>
    <!-- Head/body -->
    <ellipse cx="100" cy="116" rx="60" ry="48" fill="#6BBF8A" stroke="#2B3A2E" stroke-width="5"/>
    <ellipse cx="100" cy="130" rx="40" ry="26" fill="#C9F0DA"/>
    <!-- Big friendly eyes -->
    <circle cx="68" cy="68" r="13" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="3.5"/>
    <circle cx="132" cy="68" r="13" fill="#FEFCF6" stroke="#2B3A2E" stroke-width="3.5"/>
    <circle cx="70" cy="68" r="6" fill="#2B3A2E"/>
    <circle cx="134" cy="68" r="6" fill="#2B3A2E"/>
    <circle cx="68" cy="66" r="2.2" fill="#FFFFFF"/>
    <circle cx="132" cy="66" r="2.2" fill="#FFFFFF"/>
    <!-- Little star sticker on forehead -->
    <path d="M100 76 L103 84 L111 86 L103 89 L100 97 L97 89 L89 86 L97 84 Z" fill="#F4D35E" stroke="#2B3A2E" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- Rosy cheeks & calm smile -->
    <ellipse cx="62" cy="118" rx="9" ry="5.5" fill="#FF8FA3"/>
    <ellipse cx="138" cy="118" rx="9" ry="5.5" fill="#FF8FA3"/>
    <path d="M84 126 Q100 138 116 126" fill="none" stroke="#2B3A2E" stroke-width="4.5" stroke-linecap="round"/>
    ${extra}
  </svg>`;
};

/* --- ENHANCED LOCAL SOLVER + FUNNY NON-MATH EXCUSES --- */
AlphaTutorEngine.prototype.funnyExcuses = [
  'Waduh, bulu Alpha Owl langsung merinding! Otak burung hantu ini cuma diisi angka dan rumus—pertanyaan itu di luar jurusan matematika saya. Coba tanya pecahan, aljabar, atau Pythagoras deh.',
  'Hoot hoot! Saya sudah bongkar Buku Rumus dari halaman 1 sampai 200, tapi tidak ketemu rumus untuk itu. Alpha Owl cuma jago matematika!',
  'Aduh, kalau soal itu saya angkat sayap! Spesialisasi saya cuma berhitung, bukan jadi konsultan kehidupan. Lempar soal matematika sini, saya siap bantu!',
  'Sistem Alpha Owl mendeteksi pertanyaan non-matematika. Chip di kepala saya hampir berasap! Tanya persamaan, persen, atau integral saja ya.'
];

AlphaTutorEngine.prototype.isClearlyNonMath = function(low) {
  const mathSignals = /[0-9+\-*/=^√π∫∑]|rumus|hitung|luas|keliling|volume|sudut|segitiga|lingkaran|persegi|aljabar|persamaan|turunan|integral|limit|matriks|vektor|peluang|statistika|mean|median|modus|log|sin|cos|tan|persen|pecahan|pythagoras|faktorial|prima|fpb|kpk|deret|barisan|eigen|modulo|akar|pangkat/;
  if (mathSignals.test(low)) return false;
  const offTopic = /makan|masak|resep|pacar|cinta|jodoh|film|anime|bola|tidur|cuaca|hujan|lagu|musik|gosip|presiden|curhat|capek|lapar|ngantuk|kucing|anjing|game|roblox|minecraft|ff|ml/;
  return offTopic.test(low) || low.split(/\s+/).length >= 3;
};

const _origSolve = AlphaTutorEngine.prototype.solve;
AlphaTutorEngine.prototype.solve = function(rawInput, levelTier = 'SD') {
  const q = (rawInput || '').trim();
  const low = q.toLowerCase();

  // Percentage: "20% dari 150"
  const pctMatch = low.match(/(\d+(?:\.\d+)?)\s*%\s*(?:dari|x|\*)\s*(\d+(?:\.\d+)?)/);
  if (pctMatch) {
    const p = parseFloat(pctMatch[1]);
    const total = parseFloat(pctMatch[2]);
    const val = (p / 100) * total;
    return {
      title: 'Langkah Menghitung Persen',
      steps: [
        `Ubah ${p}% menjadi pecahan desimal: ${p} / 100 = ${p / 100}`,
        `Kalikan dengan ${total}: ${p / 100} × ${total} = ${Number.isInteger(val) ? val : val.toFixed(2)}`
      ],
      answer: `Hasil = ${Number.isInteger(val) ? val : val.toFixed(2)}`,
      honestNote: null
    };
  }

  // Factorial: "5!"
  const factMatch = low.replace(/\s+/g, '').match(/^(\d{1,2})!$/);
  if (factMatch) {
    const n = parseInt(factMatch[1], 10);
    if (n <= 15) {
      let prod = 1;
      const seq = [];
      for (let i = n; i >= 1; i--) { prod *= i; seq.push(i); }
      return {
        title: `Langkah Faktorial ${n}!`,
        steps: [
          `Kalikan semua bilangan bulat positif dari ${n} hingga 1`,
          `${n}! = ${seq.length ? seq.join(' × ') : '1'}`
        ],
        answer: `${n}! = ${prod.toLocaleString('id-ID')}`,
        honestNote: null
      };
    }
  }

  // Funny excuse for non-math questions
  if (q && this.isClearlyNonMath(low)) {
    const excuse = this.funnyExcuses[Math.floor(Math.random() * this.funnyExcuses.length)];
    return {
      title: 'Alpha Owl hanya bisa matematika',
      steps: [excuse],
      answer: null,
      honestNote: null
    };
  }

  // Fallback to existing solver
  const baseRes = _origSolve.call(this, rawInput, levelTier);
  if (baseRes.honestNote) {
    baseRes.title = 'Hmm, soal ini bikin Owl garuk kepala!';
    baseRes.steps = [
      'Saya masih di mode tutor lokal (offline / belum ada API key AI cloud), jadi saya baru lancar menyelesaikan hitungan, persen, faktorial, persamaan linear, Pythagoras, turunan polinomial, dan pencarian rumus.',
      'Coba pecah soalnya jadi angka yang lebih kecil, atau cek tab Formula Book ya!'
    ];
  }
  return baseRes;
};
