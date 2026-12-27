/**
 * ALPHAMATH EXAM CERTIFICATE & IMAGE GENERATOR — Alpha Owl (Matcha & Peach) Edition
 * Generates a high-resolution (1200x675) PNG card using the Matcha & Peach palette:
 * Warm Ivory #FEFCF6 | Forest Ink #2B3A2E | Soft Matcha #A8E0C0
 * Honey Yellow #F4D35E | Terracotta Peach #B84A27 | Soft Peach #FDE7DF
 */

class AlphaCertificate {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1200;
    this.canvas.height = 675;
    this.ctx = this.canvas.getContext('2d');
  }

  drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  drawMiniOwl(ctx, cx, cy, scale = 0.25) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-98, -102);

    ctx.fillStyle = "#2B3A2E";
    ctx.beginPath(); ctx.ellipse(98, 108, 56, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(56, 72); ctx.lineTo(48, 44); ctx.lineTo(76, 60); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(140, 72); ctx.lineTo(148, 44); ctx.lineTo(120, 60); ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#FEFCF6";
    ctx.beginPath(); ctx.ellipse(98, 126, 34, 26, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#B84A27";
    ctx.beginPath(); ctx.ellipse(46, 116, 13, 24, 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(150, 116, 13, 24, -0.28, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#FEFCF6";
    ctx.strokeStyle = "#F4D35E"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(76, 88, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(120, 88, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#2B3A2E";
    ctx.beginPath(); ctx.arc(78, 89, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(118, 89, 8.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#F4D35E";
    ctx.beginPath(); ctx.moveTo(90, 100); ctx.lineTo(106, 100); ctx.lineTo(98, 113); ctx.closePath(); ctx.fill();

    ctx.restore();
  }

  generateCertificateDataUrl(examData) {
    const {
      userName = "Matematikawan Alpha",
      userLevel = 1,
      frameTierName = "Bronze Initiate",
      levelId = 1,
      levelTitle = "Matematika Dasar",
      tier = "SD",
      score = 100,
      correctCount = 5,
      totalQuestions = 5,
      timeSpent = "02:45",
      date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    } = examData;

    const ctx = this.ctx;
    const w = 1200;
    const h = 675;
    const isPassed = score >= 70;

    // 1. Warm Ivory background
    ctx.fillStyle = "#FEFCF6";
    ctx.fillRect(0, 0, w, h);

    // 2. Soft organic corner circles
    ctx.fillStyle = "#C9F0DA";
    ctx.beginPath(); ctx.arc(1080, 95, 112, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#FDE7DF";
    ctx.beginPath(); ctx.arc(112, 592, 98, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#F4D35E";
    ctx.beginPath(); ctx.arc(1108, 578, 52, 0, Math.PI * 2); ctx.fill();

    // 3. Outer rounded frame
    this.drawRoundedRect(ctx, 36, 36, w - 72, h - 72, 28);
    ctx.fillStyle = "#FEFCF6";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#A8E0C0";
    ctx.stroke();

    // 4. Top Header Ribbon in Soft Matcha
    this.drawRoundedRect(ctx, 64, 60, w - 128, 78, 20);
    ctx.fillStyle = "#A8E0C0";
    ctx.fill();

    // Mini owl icon badge
    this.drawRoundedRect(ctx, 84, 72, 54, 54, 16);
    ctx.fillStyle = "#FEFCF6";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#2B3A2E";
    ctx.stroke();
    this.drawMiniOwl(ctx, 111, 99, 0.27);

    // Brand Title in Header
    ctx.textAlign = "left";
    ctx.fillStyle = "#2B3A2E";
    ctx.font = "700 28px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText("ALPHAMATH", 154, 100);
    ctx.fillStyle = "#1E4D36";
    ctx.font = "600 15px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText("Learn Math, Unlock Your Future!", 154, 123);

    // Right label
    ctx.textAlign = "right";
    ctx.fillStyle = "#2B3A2E";
    ctx.font = "700 16px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText("Hasil Ujian Level", w - 92, 105);

    // 5. Recipient Info
    ctx.textAlign = "center";
    ctx.fillStyle = "#4A5C4E";
    ctx.font = "600 16px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText("Sertifikat ini diberikan kepada", w / 2, 185);

    ctx.fillStyle = "#2B3A2E";
    ctx.font = "700 42px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText(userName, w / 2, 235);

    // Level pill
    this.drawRoundedRect(ctx, w / 2 - 155, 250, 310, 32, 16);
    ctx.fillStyle = "#DCEEF8";
    ctx.fill();
    ctx.fillStyle = "#1D4A6B";
    ctx.font = "700 14px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(`User Level ${userLevel} • ${frameTierName}`, w / 2, 271);

    // 6. Exam Summary Card
    const boxX = 110;
    const boxY = 312;
    const boxW = w - 220;
    const boxH = 200;

    this.drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
    ctx.fillStyle = "#F2F7F3";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#B9CCB9";
    ctx.stroke();

    // Left details
    ctx.textAlign = "left";
    this.drawRoundedRect(ctx, boxX + 40, boxY + 34, 152, 28, 10);
    ctx.fillStyle = "#FDE7DF";
    ctx.fill();
    ctx.fillStyle = "#7A2D15";
    ctx.font = "700 13px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(`${tier} • Level ${levelId}`, boxX + 54, boxY + 53);

    ctx.fillStyle = "#2B3A2E";
    ctx.font = "700 24px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    const cleanTitle = levelTitle.length > 42 ? levelTitle.slice(0, 39) + "..." : levelTitle;
    ctx.fillText(cleanTitle, boxX + 40, boxY + 98);

    ctx.fillStyle = "#4A5C4E";
    ctx.font = "600 16px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(`Jawaban benar: ${correctCount} dari ${totalQuestions} soal`, boxX + 40, boxY + 136);
    ctx.fillText(`Waktu pengerjaan: ${timeSpent}   |   ${date}`, boxX + 40, boxY + 166);

    // Right Score Badge
    const scoreX = boxX + boxW - 140;
    const scoreY = boxY + 100;

    ctx.beginPath();
    ctx.arc(scoreX, scoreY, 68, 0, Math.PI * 2);
    ctx.fillStyle = isPassed ? "#C9F0DA" : "#F4D35E";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = isPassed ? "#1E4D36" : "#5C4308";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = isPassed ? "#1E4D36" : "#5C4308";
    ctx.font = "700 12px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText("Nilai akhir", scoreX, scoreY - 26);

    ctx.font = "700 46px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText(`${score}`, scoreX, scoreY + 17);

    ctx.font = "700 13px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(isPassed ? "Lulus" : "Ulangi latihan", scoreX, scoreY + 42);

    // 7. Footer Row
    ctx.textAlign = "left";
    ctx.fillStyle = "#4A5C4E";
    ctx.font = "600 13px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(
      "ID: AM-" + Math.abs(levelId * 9871).toString(16).toUpperCase() + "-" + Date.now().toString(36).toUpperCase(),
      74,
      h - 76
    );
    ctx.fillText("Belajar matematika, satu langkah kecil setiap hari.", 74, h - 56);

    ctx.textAlign = "right";
    ctx.fillStyle = "#2B3A2E";
    ctx.font = "700 15px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText("AlphaMath", w - 74, h - 76);
    ctx.fillStyle = "#4A5C4E";
    ctx.font = "600 13px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText("alphamath-vert.vercel.app", w - 74, h - 56);

    return this.canvas.toDataURL('image/png');
  }

  downloadImage(dataUrl, filename = 'alphamath-hasil-ujian.png') {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async shareImage(dataUrl, title = 'Hasil Ujian AlphaMath', text = 'Lihat hasil ujian matematika saya di AlphaMath.') {
    try {
      if (navigator.share) {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'alphamath-ujian.png', { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title, text, files: [file] });
          return true;
        }
        await navigator.share({ title, text, url: window.location.href });
        return true;
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.warn("Share failed, falling back to download", err);
      }
    }
    this.downloadImage(dataUrl, 'alphamath-hasil-ujian.png');
    return false;
  }
}

window.alphaCertificate = new AlphaCertificate();

/* --- DUEL 1V1 SHAREABLE RESULT IMAGE (1200x675 PNG) --- */
AlphaCertificate.prototype.generateDuelResultDataUrl = function(duelData) {
  const {
    userName = 'Pemain Alpha',
    myCharName = 'Alpha Owl',
    myScore = 0,
    rivalName = 'Lawan',
    rivalScore = 60,
    roomCode = '000000',
    date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    siteUrl = (window.location && window.location.origin) ? window.location.origin : 'https://alphamath-vert.vercel.app'
  } = duelData;

  const ctx = this.ctx;
  const w = 1200;
  const h = 675;
  const isWin = myScore > rivalScore;
  const isDraw = myScore === rivalScore;

  // Background
  ctx.fillStyle = '#FEFCF6';
  ctx.fillRect(0, 0, w, h);

  // Corner pastel blobs
  ctx.fillStyle = isWin ? '#C9F0DA' : (isDraw ? '#DCEEF8' : '#FDE7DF');
  ctx.beginPath(); ctx.arc(1080, 95, 130, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F4D35E';
  ctx.beginPath(); ctx.arc(110, 595, 105, 0, Math.PI * 2); ctx.fill();

  // Outer card frame
  this.drawRoundedRect(ctx, 40, 40, w - 80, h - 80, 30);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = isWin ? '#2E7D5B' : (isDraw ? '#1D4A6B' : '#B84A27');
  ctx.stroke();

  // Header ribbon
  this.drawRoundedRect(ctx, 72, 68, w - 144, 78, 20);
  ctx.fillStyle = isWin ? '#A8E0C0' : (isDraw ? '#DCEEF8' : '#FDE7DF');
  ctx.fill();

  this.drawRoundedRect(ctx, 92, 80, 54, 54, 16);
  ctx.fillStyle = '#FEFCF6';
  ctx.fill();
  this.drawMiniOwl(ctx, 119, 107, 0.27);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#2B3A2E';
  ctx.font = "700 28px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
  ctx.fillText('ALPHAMATH · DUEL 1V1', 162, 109);
  ctx.fillStyle = '#4A5C4E';
  ctx.font = "600 15px 'Nunito Sans', 'Segoe UI', sans-serif";
  ctx.fillText(`Kode Room: ${roomCode}   |   ${date}`, 162, 131);

  // Verdict badge
  const verdict = isWin ? `MENANG DARI ${rivalName.toUpperCase()}!` : (isDraw ? 'HASIL SERI!' : `KALAH DARI ${rivalName.toUpperCase()}`);
  ctx.textAlign = 'center';
  ctx.fillStyle = isWin ? '#1E4D36' : (isDraw ? '#1D4A6B' : '#7A2D15');
  ctx.font = "700 44px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
  ctx.fillText(verdict, w / 2, 224);

  // Left Player Card (You)
  this.drawRoundedRect(ctx, 110, 270, 390, 240, 24);
  ctx.fillStyle = isWin ? '#C9F0DA' : '#F2F7F3';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isWin ? '#1E4D36' : '#B9CCB9';
  ctx.stroke();

  ctx.fillStyle = '#2B3A2E';
  ctx.font = "700 26px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
  ctx.fillText(userName.slice(0, 18), 305, 326);
  ctx.font = "600 17px 'Nunito Sans', 'Segoe UI', sans-serif";
  ctx.fillStyle = '#4A5C4E';
  ctx.fillText(myCharName, 305, 356);
  ctx.fillStyle = isWin ? '#1E4D36' : '#2B3A2E';
  ctx.font = "700 84px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
  ctx.fillText(`${myScore}`, 305, 456);
  ctx.font = "700 16px 'Nunito Sans', 'Segoe UI', sans-serif";
  ctx.fillText('POIN', 305, 486);

  // Center VS pill
  this.drawRoundedRect(ctx, w / 2 - 48, 360, 96, 56, 18);
  ctx.fillStyle = '#F4D35E';
  ctx.fill();
  ctx.fillStyle = '#241D08';
  ctx.font = "700 28px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
  ctx.fillText('VS', w / 2, 398);

  // Right Player Card (Rival)
  this.drawRoundedRect(ctx, w - 500, 270, 390, 240, 24);
  ctx.fillStyle = !isWin && !isDraw ? '#FDE7DF' : '#F2F7F3';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = !isWin && !isDraw ? '#7A2D15' : '#B9CCB9';
  ctx.stroke();

  ctx.fillStyle = '#2B3A2E';
  ctx.font = "700 26px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
  ctx.fillText('Lawan Duel', w - 305, 326);
  ctx.font = "600 17px 'Nunito Sans', 'Segoe UI', sans-serif";
  ctx.fillStyle = '#4A5C4E';
  ctx.fillText(rivalName, w - 305, 356);
  ctx.fillStyle = !isWin && !isDraw ? '#7A2D15' : '#2B3A2E';
  ctx.font = "700 84px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
  ctx.fillText(`${rivalScore}`, w - 305, 456);
  ctx.font = "700 16px 'Nunito Sans', 'Segoe UI', sans-serif";
  ctx.fillText('POIN', w - 305, 486);

  // Footer CTA
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4A5C4E';
  ctx.font = "700 18px 'Nunito Sans', 'Segoe UI', sans-serif";
  ctx.fillText(`Berani adu cepat? Masukkan Room ${roomCode} di ${siteUrl.replace(/^https?:\/\//, '')}`, w / 2, 578);

  return this.canvas.toDataURL('image/png');
};
