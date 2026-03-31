/**
 * Certificate generator using Canvas API
 */
const Certificate = {
  /**
   * Draw certificate on canvas element
   * @param {HTMLCanvasElement} canvas
   * @param {Object} data - { studentName, testTitle, score, date }
   */
  draw(canvas, data) {
    const W = 1000;
    const H = 700;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const { studentName, testTitle, score, date } = data;

    // ── Background ──────────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#F8F9FF');
    bg.addColorStop(1, '#EEF2FF');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ── Decorative outer border ──────────────────────────────────
    const margin = 24;
    this._roundRect(ctx, margin, margin, W - margin * 2, H - margin * 2, 18, null, '#1565C0', 5);

    // ── Inner border ─────────────────────────────────────────────
    const m2 = 40;
    this._roundRect(ctx, m2, m2, W - m2 * 2, H - m2 * 2, 12, null, '#C5CAE9', 2);

    // ── Gold corner decorations ──────────────────────────────────
    const corners = [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60]];
    corners.forEach(([x, y]) => {
      ctx.fillStyle = '#FFD54F';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FF8F00';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // ── Header banner ────────────────────────────────────────────
    const bannerGrad = ctx.createLinearGradient(0, 70, W, 160);
    bannerGrad.addColorStop(0, '#0D47A1');
    bannerGrad.addColorStop(0.5, '#1565C0');
    bannerGrad.addColorStop(1, '#1976D2');
    ctx.fillStyle = bannerGrad;
    this._roundRect(ctx, 55, 65, W - 110, 95, 8, bannerGrad);

    // ── University name ──────────────────────────────────────────
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YANGI ASR UNIVERSITETI  •  KIBERPEDAGOGIKA MARKAZI', W / 2, 103);

    // ── SERTIFIKAT title ─────────────────────────────────────────
    ctx.fillStyle = 'white';
    ctx.font = 'bold 40px Arial, sans-serif';
    ctx.letterSpacing = '6px';
    ctx.fillText('SERTIFIKAT', W / 2, 143);

    // Reset letterSpacing
    ctx.letterSpacing = '0px';

    // ── Medal icon area ──────────────────────────────────────────
    ctx.fillStyle = '#FFF8E1';
    ctx.beginPath();
    ctx.arc(W / 2, 230, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFD54F';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '52px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🎓', W / 2, 248);

    // ── "Ushbu sertifikat taqdim etiladi" ────────────────────────
    ctx.fillStyle = '#546E7A';
    ctx.font = '16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Ushbu sertifikat quyidagi shaxsga taqdim etiladi:', W / 2, 310);

    // ── Student Name ─────────────────────────────────────────────
    // Underline
    const nameY = 370;
    const nameWidth = Math.min(ctx.measureText(studentName).width * 2 + 80, 500);
    ctx.strokeStyle = '#1565C0';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(W / 2 - nameWidth / 2, nameY + 10);
    ctx.lineTo(W / 2 + nameWidth / 2, nameY + 10);
    ctx.stroke();

    // Name text
    ctx.fillStyle = '#0D47A1';
    ctx.font = 'bold 38px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(studentName.toUpperCase(), W / 2, nameY);

    // ── Test name ────────────────────────────────────────────────
    ctx.fillStyle = '#37474F';
    ctx.font = '16px Arial, sans-serif';
    const testLine = `"${testTitle}"`;
    ctx.fillText('testi muvaffaqiyatli topshirilganligi uchun', W / 2, 410);
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillStyle = '#1565C0';
    // Truncate long test titles
    const maxWidth = W - 160;
    let displayTitle = testLine;
    while (ctx.measureText(displayTitle).width > maxWidth && displayTitle.length > 10) {
      displayTitle = displayTitle.slice(0, -2) + '…"';
    }
    ctx.fillText(displayTitle, W / 2, 440);

    // ── Score badge ──────────────────────────────────────────────
    const scoreColor = score >= 80 ? '#2E7D32' : score >= 60 ? '#1565C0' : '#C62828';
    const scoreBg = score >= 80 ? '#E8F5E9' : score >= 60 ? '#E3F2FD' : '#FFEBEE';
    ctx.fillStyle = scoreBg;
    this._roundRect(ctx, W / 2 - 80, 460, 160, 44, 22, scoreBg);
    ctx.strokeStyle = scoreColor;
    ctx.lineWidth = 2;
    this._roundRect(ctx, W / 2 - 80, 460, 160, 44, 22, null, scoreColor, 2);
    ctx.fillStyle = scoreColor;
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Natija: ${score}%`, W / 2, 487);

    // ── Footer line ──────────────────────────────────────────────
    ctx.strokeStyle = '#CFD8DC';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(80, 530);
    ctx.lineTo(W - 80, 530);
    ctx.stroke();

    // ── Date (left) ──────────────────────────────────────────────
    ctx.fillStyle = '#546E7A';
    ctx.font = '13px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Sana:', 110, 565);
    ctx.fillStyle = '#263238';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillText(date, 110, 585);

    // ── Seal (center) ────────────────────────────────────────────
    ctx.fillStyle = '#E8EAF6';
    ctx.beginPath();
    ctx.arc(W / 2, 568, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3F51B5';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 2]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#3F51B5';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('✓', W / 2, 578);

    // ── Signature (right) ────────────────────────────────────────
    ctx.fillStyle = '#546E7A';
    ctx.font = '13px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Mas\'ul shaxs imzosi:', W - 110, 555);
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W - 240, 590);
    ctx.lineTo(W - 110, 590);
    ctx.stroke();

    // ── Bottom credit ─────────────────────────────────────────────
    ctx.fillStyle = '#90A4AE';
    ctx.font = '11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Bu sertifikat Yangi Asr Universiteti elektron test platformasi tomonidan yaratilgan', W / 2, 640);
  },

  /** Download the canvas as PNG */
  download(canvas, filename) {
    const link = document.createElement('a');
    link.download = filename || 'sertifikat.png';
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  },

  /** Helper: draw rounded rectangle */
  _roundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth) {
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
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 2;
      ctx.stroke();
    }
  }
};
