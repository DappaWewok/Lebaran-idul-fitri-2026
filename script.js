/**
 * ================================================
 * LEBARAN E-CARD — Shared JavaScript Utilities
 * script.js
 * ================================================
 * Berisi fungsi-fungsi yang digunakan di semua halaman:
 *   - showToast()      : notifikasi kecil di pojok layar
 *   - localStorage helpers
 *   - Shared event setup
 * ================================================
 */

'use strict';

// ── Toast Notification ──────────────────────────
/**
 * Tampilkan pesan toast singkat di pojok kanan bawah.
 * @param {string} msg  - Teks pesan
 * @param {number} duration - Durasi tampil dalam ms (default: 2500)
 */
function showToast(msg, duration = 2500) {
  let toast = document.getElementById('toast');
  if (!toast) return; // Halaman tidak memiliki elemen toast

  clearTimeout(toast._timeout);

  toast.textContent = msg;
  toast.classList.add('show');

  toast._timeout = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// ── LocalStorage Helpers ────────────────────────

/**
 * Simpan data kartu ke localStorage.
 * @param {Object} data - { pengirim, penerima, pesan, template, createdAt }
 */
function saveCardData(data) {
  try {
    localStorage.setItem('lebaranCard', JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('Gagal menyimpan ke localStorage:', e);
    return false;
  }
}

/**
 * Ambil data kartu dari localStorage.
 * @returns {Object|null}
 */
function getCardData() {
  try {
    const raw = localStorage.getItem('lebaranCard');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('Gagal membaca localStorage:', e);
    return null;
  }
}

/**
 * Hapus data kartu dari localStorage.
 */
function clearCardData() {
  localStorage.removeItem('lebaranCard');
}

// ── URL Share Link Generator ────────────────────

/**
 * Buat URL share yang mengandung data ucapan sebagai query params.
 * @param {Object} data
 * @returns {string} URL lengkap
 */
function buildShareURL(data) {
  const base = window.location.origin + '/card.html';
  const params = new URLSearchParams({
    dari: data.pengirim || '',
    untuk: data.penerima || '',
    pesan: data.pesan || '',
    tpl: data.template || '1'
  });
  return `${base}?${params.toString()}`;
}

// ── Clipboard Helper ────────────────────────────

/**
 * Salin teks ke clipboard, dengan fallback untuk browser lama.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback DOM method
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const success = document.execCommand('copy');
      document.body.removeChild(ta);
      return success;
    }
  } catch (e) {
    console.error('Copy gagal:', e);
    return false;
  }
}

// ── DOM Ready Helper ────────────────────────────

/**
 * Jalankan callback setelah DOM siap.
 * @param {Function} fn
 */
function onReady(fn) {
  if (document.readyState !== 'loading') {
    fn();
  } else {
    document.addEventListener('DOMContentLoaded', fn);
  }
}

// ── Shared Init (dijalankan di semua halaman) ───

onReady(function () {

  // Tambahkan smooth hover effect pada semua .btn
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mousedown', function () {
      this.style.transform = 'scale(0.97)';
    });
    btn.addEventListener('mouseup', function () {
      this.style.transform = '';
    });
    btn.addEventListener('mouseleave', function () {
      this.style.transform = '';
    });
  });

  // Tandai tombol "Lihat Kartu" aktif/non-aktif di landing page
  const btnLihat = document.getElementById('btn-lihat-kartu');
  if (btnLihat) {
    const hasCard = !!localStorage.getItem('lebaranCard');
    if (!hasCard) {
      btnLihat.style.opacity = '0.5';
      btnLihat.style.cursor = 'not-allowed';
      btnLihat.title = 'Buat ucapan dulu sebelum melihat kartu!';
      btnLihat.addEventListener('click', function (e) {
        e.preventDefault();
        showToast('⚠️ Buat ucapan dulu ya!');
      });
    }
  }

});