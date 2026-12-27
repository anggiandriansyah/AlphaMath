/**
 * ALPHAMATH EXAM CERTIFICATE & IMAGE GENERATOR — Pastel Cute Brand Edition
 * Generates a high-resolution (1200x675) PNG card using the AlphaMath palette:
 * Soft White #FFFCFF | Lavender #E5D5FF | Pastel Pink #FFD6E7 | Baby Blue #D5ECFF
 * Mint Green #D5F5E3 | Butter Yellow #FFF0BD | Deep Plum #4A336E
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

    // 1. Soft White reading surface
    ctx.fillStyle = "#FFFCFF";
    ctx.fillRect(0, 0, w, h);

    // 2. Decorative pastel circles behind corners (subtle, clean)
    ctx.fillStyle = "#D5ECFF";
    ctx.beginPath();
    ctx.arc(1080, 95, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFD6E7";
    ctx.beginPath();
    ctx.arc(110, 595, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFF0BD";
    ctx.beginPath();
    ctx.arc(1110, 575, 58, 0, Math.PI * 2);
    ctx.fill();

    // 3. Outer rounded Lavender frame border
    this.drawRoundedRect(ctx, 36, 36, w - 72, h - 72, 28);
    ctx.fillStyle = "#FFFCFF";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#E5D5FF";
    ctx.stroke();

    // 4. Top Header Ribbon in Lavender
    this.drawRoundedRect(ctx, 64, 60, w - 128, 76, 20);
    ctx.fillStyle = "#E5D5FF";
    ctx.fill();

    // Mini logo squircle inside header
    this.drawRoundedRect(ctx, 84, 72, 52, 52, 16);
    ctx.fillStyle = "#FFFCFF";
    ctx.fill();
    ctx.fillStyle = "#4A336E";
    ctx.textAlign = "center";
    ctx.font = "700 32px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText("α", 110, 109);

    // Brand Title in Header
    ctx.textAlign = "left";
    ctx.fillStyle = "#4A336E";
    ctx.font = "700 28px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText("ALPHAMATH", 152, 100);
    ctx.fillStyle = "#5A4F6B";
    ctx.font = "600 15px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText("Learn Math, Unlock Your Future!", 152, 122);

    // Right badge in Header
    ctx.textAlign = "right";
    ctx.fillStyle = "#4A336E";
    ctx.font = "700 16px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText("Hasil Ujian Level", w - 92, 104);

    // 5. Recipient Info
    ctx.textAlign = "center";
    ctx.fillStyle = "#5A4F6B";
    ctx.font = "600 16px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText("Sertifikat ini diberikan kepada", w / 2, 184);

    ctx.fillStyle = "#2B2338";
    ctx.font = "700 42px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText(userName, w / 2, 234);

    // Level pill under name
    this.drawRoundedRect(ctx, w / 2 - 150, 250, 300, 32, 16);
    ctx.fillStyle = "#D5ECFF";
    ctx.fill();
    ctx.fillStyle = "#174870";
    ctx.font = "700 14px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(`User Level ${userLevel} • ${frameTierName}`, w / 2, 271);

    // 6. Exam Summary Card
    const boxX = 110;
    const boxY = 312;
    const boxW = w - 220;
    const boxH = 200;

    this.drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
    ctx.fillStyle = "#FAF6FF";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#E5D5FF";
    ctx.stroke();

    // Left details
    ctx.textAlign = "left";
    this.drawRoundedRect(ctx, boxX + 40, boxY + 34, 152, 28, 10);
    ctx.fillStyle = "#FFD6E7";
    ctx.fill();
    ctx.fillStyle = "#6E2447";
    ctx.font = "700 13px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(`${tier} • Level ${levelId}`, boxX + 54, boxY + 53);

    ctx.fillStyle = "#2B2338";
    ctx.font = "700 24px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    const cleanTitle = levelTitle.length > 42 ? levelTitle.slice(0, 39) + "..." : levelTitle;
    ctx.fillText(cleanTitle, boxX + 40, boxY + 98);

    ctx.fillStyle = "#5A4F6B";
    ctx.font = "600 16px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(`Jawaban benar: ${correctCount} dari ${totalQuestions} soal`, boxX + 40, boxY + 136);
    ctx.fillText(`Waktu pengerjaan: ${timeSpent}   |   ${date}`, boxX + 40, boxY + 166);

    // Right Score Badge
    const scoreX = boxX + boxW - 140;
    const scoreY = boxY + 100;

    ctx.beginPath();
    ctx.arc(scoreX, scoreY, 68, 0, Math.PI * 2);
    ctx.fillStyle = isPassed ? "#D5F5E3" : "#FFF0BD";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = isPassed ? "#15573C" : "#5F4508";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = isPassed ? "#15573C" : "#5F4508";
    ctx.font = "700 12px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText("Nilai akhir", scoreX, scoreY - 26);

    ctx.font = "700 46px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText(`${score}`, scoreX, scoreY + 17);

    ctx.font = "700 13px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(isPassed ? "Lulus" : "Ulangi latihan", scoreX, scoreY + 42);

    // 7. Footer Row
    ctx.textAlign = "left";
    ctx.fillStyle = "#5A4F6B";
    ctx.font = "600 13px 'Nunito Sans', 'Segoe UI', sans-serif";
    ctx.fillText(
      "ID: AM-" + Math.abs(levelId * 9871).toString(16).toUpperCase() + "-" + Date.now().toString(36).toUpperCase(),
      74,
      h - 76
    );
    ctx.fillText("Belajar matematika, satu langkah kecil setiap hari.", 74, h - 56);

    ctx.textAlign = "right";
    ctx.fillStyle = "#4A336E";
    ctx.font = "700 15px 'Fredoka', 'Nunito', 'Segoe UI', sans-serif";
    ctx.fillText("AlphaMath", w - 74, h - 76);
    ctx.fillStyle = "#5A4F6B";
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
