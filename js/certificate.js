/**
 * ALPHAMATH EXAM CERTIFICATE & IMAGE GENERATOR
 * Renders an official, high-resolution (1200x675) canvas certificate card
 * that can be downloaded directly as PNG or shared via Web Share API.
 */

class AlphaCertificate {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1200;
    this.canvas.height = 675;
    this.ctx = this.canvas.getContext('2d');
  }

  generateCertificateDataUrl(examData) {
    const {
      userName = "Pelajar Alpha",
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

    // 1. Background (Academic Deep Slate Canvas)
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    // Subtle dark radial vignette
    const grad = ctx.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, 700);
    grad.addColorStop(0, "#162032");
    grad.addColorStop(1, "#070a10");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Ornate Border Lines (Double gold/slate line)
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#e2b342";
    ctx.strokeRect(30, 30, w - 60, h - 60);

    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(226, 179, 66, 0.4)";
    ctx.strokeRect(40, 40, w - 80, h - 80);

    // Corner decorative accents
    const drawCorner = (x, y, dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(x, y + 25 * dy);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 25 * dx, y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#e2b342";
      ctx.stroke();
    };
    drawCorner(30, 30, 1, 1);
    drawCorner(w - 30, 30, -1, 1);
    drawCorner(30, h - 30, 1, -1);
    drawCorner(w - 30, h - 30, -1, -1);

    // 3. Header Branding
    ctx.textAlign = "center";
    ctx.font = "bold 20px 'Cinzel', serif, system-ui";
    ctx.fillStyle = "#e2b342";
    ctx.letterSpacing = "4px";
    ctx.fillText("ALPHAMATH ACADEMY • SERTIFIKAT KELULUSAN UJIAN", w / 2, 85);

    // Subtitle
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.letterSpacing = "1px";
    ctx.fillText("STANDAR KOMPETENSI MATEMATIKA KURIKULUM 160 LEVEL", w / 2, 110);

    // Divider
    ctx.beginPath();
    ctx.moveTo(w / 2 - 220, 125);
    ctx.lineTo(w / 2 + 220, 125);
    ctx.strokeStyle = "rgba(226, 179, 66, 0.3)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // 4. User Credential
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("Diberikan dengan bangga kepada:", w / 2, 160);

    // Recipient Name
    ctx.font = "bold 38px 'Cinzel', Georgia, serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(userName, w / 2, 205);

    // User Level & Frame Tier Tag
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`User Level ${userLevel} • ${frameTierName}`, w / 2, 235);

    // 5. Subject / Exam Detail Box
    const boxY = 265;
    const boxW = 860;
    const boxH = 190;
    const boxX = (w - boxW) / 2;

    ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Left inside box: Level & Subject Info
    ctx.textAlign = "left";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillStyle = "#e2b342";
    ctx.fillText(`JENJANG: ${tier} • LEVEL ${levelId}`, boxX + 40, boxY + 45);

    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.fillStyle = "#f8fafc";
    // Truncate title if too long
    const cleanTitle = levelTitle.length > 44 ? levelTitle.slice(0, 41) + "..." : levelTitle;
    ctx.fillText(cleanTitle, boxX + 40, boxY + 80);

    ctx.font = "15px system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(`Soal Terjawab: ${correctCount} dari ${totalQuestions} benar`, boxX + 40, boxY + 120);
    ctx.fillText(`Durasi Pengerjaan: ${timeSpent} • Tanggal: ${date}`, boxX + 40, boxY + 150);

    // Right inside box: Large Score Badge
    const scoreCenterX = boxX + boxW - 140;
    const scoreCenterY = boxY + 95;

    // Score circular background
    ctx.beginPath();
    ctx.arc(scoreCenterX, scoreCenterY, 65, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = score >= 85 ? "#10b981" : (score >= 70 ? "#38bdf8" : "#f59e0b");
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("NILAI AKHIR", scoreCenterX, scoreCenterY - 25);

    ctx.font = "bold 44px system-ui, sans-serif";
    ctx.fillStyle = score >= 85 ? "#34d399" : (score >= 70 ? "#38bdf8" : "#fbbf24");
    ctx.fillText(`${score}`, scoreCenterX, scoreCenterY + 18);

    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.fillStyle = score >= 70 ? "#10b981" : "#ef4444";
    ctx.fillText(score >= 70 ? "LULUS" : "REMEDIAL", scoreCenterX, scoreCenterY + 40);

    // 6. Seal of Verification (Bottom Center / Left & Right Signatures)
    // Left: Certification info
    ctx.textAlign = "left";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.fillText("ID Sertifikat: AM-" + Math.abs(levelId * 9871).toString(16).toUpperCase() + "-" + Date.now().toString(36).toUpperCase(), 70, h - 75);
    ctx.fillText("Diverifikasi secara otomatis oleh sistem evaluasi matematika adaptif AlphaMath.", 70, h - 55);

    // Right: Digital Stamp
    ctx.textAlign = "right";
    ctx.font = "bold 15px 'Cinzel', serif, system-ui";
    ctx.fillStyle = "#e2b342";
    ctx.fillText("ALPHAMATH VERIFIED", w - 70, h - 75);
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Dewan Kurikulum Matematika", w - 70, h - 55);

    return this.canvas.toDataURL('image/png');
  }

  downloadImage(dataUrl, filename = 'alphamath-sertifikat-ujian.png') {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async shareImage(dataUrl, title = 'Hasil Ujian AlphaMath', text = 'Lihat pencapaian nilai ujian matematika saya di AlphaMath!') {
    try {
      // Check Web Share API with Files
      if (navigator.share) {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'alphamath-ujian.png', { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title,
            text,
            files: [file]
          });
          return true;
        } else {
          await navigator.share({
            title,
            text,
            url: window.location.href
          });
          return true;
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.warn("Share failed, falling back to download", err);
      }
    }
    // Fallback: download the image
    this.downloadImage(dataUrl, 'alphamath-sertifikat-ujian.png');
    return false;
  }
}

// Global certificate singleton
window.alphaCertificate = new AlphaCertificate();
