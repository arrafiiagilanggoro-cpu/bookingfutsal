let state = {
    venue: {
        name: "FUTSALHUB CHAMPION ARENA",
        whatsapp: "081398863711",
        address: "Jl. Sudirman No. 123, Depok, Jawa Barat",
        mapsUrl: "https://maps.app.goo.gl/g7kadRGZb8BWPuQ38",
        email: "arrafiiagilanggoro@gmail.com",
        dpPercentage: 50
    },
    courts: [
        { id: 'c1', name: 'Lapangan 1', type: 'Vinyl Interlock', priceDay: 150000, priceNight: 200000 },
        { id: 'c2', name: 'Lapangan 2', type: 'Rumput Sintetis', priceDay: 130000, priceNight: 180000 }
    ],
    retailItems: [
        { id: 'r1', name: 'Air Mineral 600ml', price: 5000, stock: 48 },
        { id: 'r2', name: 'Isotonic Drink', price: 8000, stock: 30 },
        { id: 'r3', name: 'Sewa Rompi (Tim)', price: 15000, stock: 25 },
        { id: 'r4', name: 'Sewa Bola Futsal', price: 20000, stock: 10 }
    ],
    transactions: [],
    expenses: [],
    retailCart: []
};

let selectedBookingHours = [];
let currentActiveTxId = null;
let selectedPublicHours = [];

// Helper Format Rupiah
function formatRupiah(amount) {
    return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

// Toast Notifikasi
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `px-4 py-3 rounded-xl text-xs font-bold text-white shadow-lg transition transform translate-y-2 flex items-center gap-2 ${type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`;
    toast.innerHTML = `<i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}" class="w-4 h-4"></i> ${message}`;
    container.appendChild(toast);
    lucide.createIcons();
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Jam Live
function updateClock() {
    const now = new Date();
    const clockEl = document.getElementById('live-clock');
    if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString('id-ID') + ' WIB';
    }
}
setInterval(updateClock, 1000);

// Navigasi Antar Halaman
function navigate(pageId) {
    document.querySelectorAll('.page-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

    const targetPage = document.getElementById('page-' + pageId);
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    if (pageId === 'walk-in') {
        initWalkInPage();
    } else if (pageId === 'pos-retail') {
        renderRetailItems();
    } else if (pageId === 'transactions') {
        renderTransactions();
    } else if (pageId === 'reports') {
        renderReports();
    } else if (pageId === 'courts') {
        renderCourtsList();
    } else if (pageId === 'block-schedule') {
        initBlockPage();
    } else if (pageId === 'public-booking') {
        initPublicBookingPage();
    }
    lucide.createIcons();
}

// Simpan Pengaturan Venue
function saveVenueSettings() {
    state.venue.name = document.getElementById('set-name').value;
    state.venue.whatsapp = document.getElementById('set-whatsapp').value;
    state.venue.address = document.getElementById('set-address').value;
    state.venue.mapsUrl = document.getElementById('set-maps-url').value;
    state.venue.email = document.getElementById('set-email').value;
    showToast('Pengaturan venue berhasil disimpan!', 'success');
}

// POS Walk-In Inisialisasi
function initWalkInPage() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('walkin-date');
    if (dateInput && !dateInput.value) {
        dateInput.value = today;
    }

    const courtSelect = document.getElementById('walkin-court');
    if (courtSelect) {
        courtSelect.innerHTML = state.courts.map(c => `<option value="${c.id}">${c.name} (${c.type})</option>`).join('');
    }

    selectedBookingHours = [];
    renderWalkInSlots();
}

function renderWalkInSlots() {
    const dateVal = document.getElementById('walkin-date').value || new Date().toISOString().split('T')[0];
    const courtId = document.getElementById('walkin-court').value || state.courts[0].id;
    const court = state.courts.find(c => c.id === courtId) || state.courts[0];

    const grid = document.getElementById('walkin-hours-grid');
    if (!grid) return;

    let html = '';
    for (let h = 8; h < 24; h++) {
        const isNight = h >= 17;
        const price = isNight ? court.priceNight : court.priceDay;

        const isBooked = state.transactions.some(tx => 
            tx.date === dateVal && tx.courtId === courtId && tx.hours && tx.hours.includes(h) && tx.status !== 'BATAL'
        );

        const isSelected = selectedBookingHours.includes(h);

        let btnClass = "border rounded-xl p-2.5 text-center transition font-medium flex flex-col justify-between ";
        let badgeText = isNight ? "Malam" : "Siang";

        if (isBooked) {
            btnClass += "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed opacity-60";
        } else if (isSelected) {
            btnClass += "bg-pink-600 border-pink-700 text-white shadow-md ring-2 ring-pink-400";
        } else {
            btnClass += "bg-white border-pink-200 hover:border-pink-400 text-pink-900 shadow-sm";
        }

        const clickAttr = isBooked ? '' : `onclick="toggleWalkInHour(${h})"`;

        html += `
            <div class="${btnClass}" ${clickAttr}>
                <div class="text-xs font-bold">${String(h).padStart(2, '0')}:00 - ${String(h+1).padStart(2, '0')}:00</div>
                <div class="text-[10px] opacity-80 mt-1">${formatRupiah(price)}</div>
                <div class="text-[9px] uppercase font-semibold mt-1">${isBooked ? 'Terisi' : badgeText}</div>
            </div>
        `;
    }
    grid.innerHTML = html;
    updateWalkInSummary();
}

function toggleWalkInHour(hour) {
    const index = selectedBookingHours.indexOf(hour);
    if (index > -1) {
        selectedBookingHours.splice(index, 1);
    } else {
        selectedBookingHours.push(hour);
        selectedBookingHours.sort((a, b) => a - b);
    }
    renderWalkInSlots();
}

function updateWalkInSummary() {
    const courtId = document.getElementById('walkin-court').value || state.courts[0].id;
    const court = state.courts.find(c => c.id === courtId) || state.courts[0];

    let total = 0;
    selectedBookingHours.forEach(h => {
        total += (h >= 17 ? court.priceNight : court.priceDay);
    });

    document.getElementById('walkin-summary-dur').textContent = selectedBookingHours.length + ' Jam';
    document.getElementById('walkin-summary-total').textContent = formatRupiah(total);
}

function processWalkInBooking() {
    const customer = document.getElementById('walkin-customer').value.trim();
    const phone = document.getElementById('walkin-phone').value.trim();
    const paymentMethod = document.getElementById('walkin-payment').value;
    const dateVal = document.getElementById('walkin-date').value;
    const courtId = document.getElementById('walkin-court').value;
    const court = state.courts.find(c => c.id === courtId);

    if (!customer || !phone) {
        showToast('Mohon isi nama pelanggan dan nomor WhatsApp!', 'error');
        return;
    }
    if (selectedBookingHours.length === 0) {
        showToast('Pilih minimal 1 slot jam lapangan!', 'error');
        return;
    }

    let total = 0;
    selectedBookingHours.forEach(h => {
        total += (h >= 17 ? court.priceNight : court.priceDay);
    });

    const invId = 'INV-' + dateVal.replace(/-/g, '') + '-' + Math.floor(100 + Math.random() * 900);
    const startHourStr = String(selectedBookingHours[0]).padStart(2, '0') + ':00';
    const endHourStr = String(selectedBookingHours[selectedBookingHours.length - 1] + 1).padStart(2, '0') + ':00';

    const newTx = {
        id: invId,
        date: dateVal,
        type: 'Booking Lapangan',
        customer: customer,
        phone: phone,
        courtId: courtId,
        courtName: court.name,
        hours: [...selectedBookingHours],
        items: [{ name: `Sewa ${court.name} - ${startHourStr} s/d ${endHourStr} (${selectedBookingHours.length} Jam)`, qty: selectedBookingHours.length, price: total / selectedBookingHours.length }],
        total: total,
        paymentMethod: paymentMethod,
        status: 'LUNAS'
    };

    state.transactions.unshift(newTx);
    currentActiveTxId = invId;
    showReceiptModal(newTx);
    showToast('Transaksi berhasil diproses!', 'success');

    selectedBookingHours = [];
    document.getElementById('walkin-customer').value = '';
    document.getElementById('walkin-phone').value = '';
    renderWalkInSlots();
}

// POS Eceran
function renderRetailItems() {
    const grid = document.getElementById('retail-items-grid');
    if (!grid) return;

    grid.innerHTML = state.retailItems.map(item => `
        <div class="bg-white p-4 rounded-2xl border border-pink-200 flex flex-col justify-between shadow-sm">
            <div>
                <h5 class="font-bold text-sm text-pink-900">${item.name}</h5>
                <p class="text-xs text-rose-600 font-bold mt-1">${formatRupiah(item.price)}</p>
                <p class="text-[10px] text-slate-500 mt-0.5">Stok: ${item.stock}</p>
            </div>
            <button onclick="addToRetailCart('${item.id}')" class="mt-3 w-full bg-pink-100 hover:bg-pink-200 text-pink-900 text-xs font-bold py-2 rounded-xl transition">
                + Tambah
            </button>
        </div>
    `).join('');
}

function addToRetailCart(itemId) {
    const item = state.retailItems.find(i => i.id === itemId);
    if (!item || item.stock <= 0) {
        showToast('Stok habis!', 'error');
        return;
    }
    const cartItem = state.retailCart.find(i => i.id === itemId);
    if (cartItem) {
        if (cartItem.qty < item.stock) {
            cartItem.qty++;
        } else {
            showToast('Stok tidak mencukupi!', 'error');
        }
    } else {
        state.retailCart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
    }
    renderRetailCart();
}

function renderRetailCart() {
    const listEl = document.getElementById('retail-cart-list');
    const totalEl = document.getElementById('retail-cart-total');
    if (!listEl) return;

    if (state.retailCart.length === 0) {
        listEl.innerHTML = '<p class="text-slate-400">Keranjang masih kosong.</p>';
        totalEl.textContent = formatRupiah(0);
        return;
    }

    let total = 0;
    listEl.innerHTML = state.retailCart.map(c => {
        const sub = c.price * c.qty;
        total += sub;
        return `
            <div class="flex justify-between items-center bg-pink-50 p-2.5 rounded-xl border border-pink-100">
                <div>
                    <div class="font-bold text-pink-900">${c.name}</div>
                    <div class="text-[10px] text-slate-500">${c.qty}x ${formatRupiah(c.price)}</div>
                </div>
                <div class="font-bold text-rose-700">${formatRupiah(sub)}</div>
            </div>
        `;
    }).join('');

    totalEl.textContent = formatRupiah(total);
}

function checkoutRetail() {
    if (state.retailCart.length === 0) {
        showToast('Keranjang masih kosong!', 'error');
        return;
    }

    const total = state.retailCart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const invId = 'RET-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(100 + Math.random() * 900);

    const newTx = {
        id: invId,
        date: new Date().toISOString().slice(0, 10),
        type: 'POS Eceran / F&B',
        customer: 'Walk-In Customer',
        phone: '-',
        items: [...state.retailCart],
        total: total,
        paymentMethod: 'Tunai',
        status: 'LUNAS'
    };

    state.transactions.unshift(newTx);
    state.retailCart = [];
    renderRetailCart();
    renderRetailItems();
    showToast('Pembayaran eceran berhasil!', 'success');
    showReceiptModal(newTx);
}

// Data Transaksi
function renderTransactions() {
    const tbody = document.getElementById('transactions-table-body');
    if (!tbody) return;

    if (state.transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-4 text-center text-slate-400">Belum ada data transaksi.</td></tr>`;
        return;
    }

    tbody.innerHTML = state.transactions.map(tx => `
        <tr class="hover:bg-pink-50/50">
            <td class="p-3 font-bold text-pink-900">${tx.id}</td>
            <td class="p-3 text-slate-600">${tx.date}</td>
            <td class="p-3 font-medium text-slate-800">${tx.customer}</td>
            <td class="p-3"><span class="bg-pink-100 text-pink-800 px-2.5 py-1 rounded-full text-[10px] font-bold">${tx.type}</span></td>
            <td class="p-3 font-bold text-rose-700">${formatRupiah(tx.total)}</td>
            <td class="p-3"><span class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">${tx.status}</span></td>
            <td class="p-3 text-center">
                <button onclick="reprintTx('${tx.id}')" class="bg-pink-600 hover:bg-pink-500 text-white px-3 py-1.5 rounded-lg font-bold text-[10px]">Struk</button>
            </td>
        </tr>
    `).join('');
}

function reprintTx(id) {
    const tx = state.transactions.find(t => t.id === id);
    if (tx) {
        currentActiveTxId = tx.id;
        showReceiptModal(tx);
    }
}

// Modal Struk & WhatsApp Konfirmasi
function showReceiptModal(tx) {
    const modal = document.getElementById('receipt-modal');
    const area = document.getElementById('receipt-print-area');

    let itemsHtml = tx.items.map(i => `
        <div class="flex justify-between">
            <span>${i.qty}x ${i.name}</span>
            <span>${formatRupiah(i.price * i.qty)}</span>
        </div>
    `).join('');

    area.innerHTML = `
        <div class="text-center font-bold text-sm pb-2 border-b border-dashed border-slate-300">
            ${state.venue.name}
            <div class="text-[10px] font-normal text-slate-500">${state.venue.address}</div>
            <div class="text-[10px] font-normal text-slate-500">Admin: ${state.venue.whatsapp} | A/N ARRAFII AGIL ANGGORO</div>
        </div>
        <div class="py-2 text-[11px] space-y-1 border-b border-dashed border-slate-300">
            <div class="flex justify-between"><span>No. Inv:</span> <span class="font-bold">${tx.id}</span></div>
            <div class="flex justify-between"><span>Tanggal:</span> <span>${tx.date}</span></div>
            <div class="flex justify-between"><span>Pelanggan:</span> <span>${tx.customer}</span></div>
            <div class="flex justify-between"><span>Metode:</span> <span>${tx.paymentMethod}</span></div>
        </div>
        <div class="py-2 space-y-1 text-[11px] border-b border-dashed border-slate-300">
            ${itemsHtml}
        </div>
        <div class="pt-2 flex justify-between font-bold text-xs text-rose-700">
            <span>TOTAL PEMBAYARAN:</span>
            <span>${formatRupiah(tx.total)}</span>
        </div>
        <div class="text-center text-[10px] text-slate-400 pt-2">
            Terima Kasih Atas Kunjungan Anda!<br>
            <b>BCA: 7152351545 | MANDIRI: 1270011816434 (A/N ARRAFII AGIL ANGGORO)</b>
        </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeReceiptModal() {
    const modal = document.getElementById('receipt-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    currentActiveTxId = null;
}

function sendWhatsAppConfirmation() {
    const tx = state.transactions.find(t => t.id === currentActiveTxId);
    if (!tx) {
        showToast('Tidak ada transaksi aktif untuk dikirim!', 'error');
        return;
    }

    const message = encodeURIComponent(
        `Halo Admin ${state.venue.name} (ARRAFII AGIL ANGGORO),\n\nSaya ingin konfirmasi pemesanan:\n` +
        `• No. Invoice: ${tx.id}\n` +
        `• Nama Pemesan: ${tx.customer}\n` +
        `• Tanggal: ${tx.date}\n` +
        `• Total Tagihan: ${formatRupiah(tx.total)}\n` +
        `• Metode Pembayaran: ${tx.paymentMethod}\n\n` +
        `Silakan verifikasi pembayaran melalui:\n` +
        `- BCA: 7152351545 (A/N ARRAFII AGIL ANGGORO)\n` +
        `- Mandiri: 1270011816434 (A/N ARRAFII AGIL ANGGORO)\n\nTerima kasih!`
    );

    const waUrl = `https://wa.me/${state.venue.whatsapp.replace(/^0/, '62')}?text=${message}`;
    window.open(waUrl, '_blank');
}

// Blokir Jadwal
function initBlockPage() {
    const courtSelect = document.getElementById('block-court');
    if (courtSelect) {
        courtSelect.innerHTML = state.courts.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
}

function blockScheduleAction() {
    const date = document.getElementById('block-date').value;
    const courtId = document.getElementById('block-court').value;
    const court = state.courts.find(c => c.id === courtId);

    if (!date) {
        showToast('Pilih tanggal blokir!', 'error');
        return;
    }

    const blockTx = {
        id: 'BLK-' + date.replace(/-/g, ''),
        date: date,
        type: 'Blokir Lapangan',
        customer: 'Maintenance / Turnamen',
        phone: '-',
        courtId: courtId,
        courtName: court.name,
        hours: [8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],
        items: [{ name: `Blokir ${court.name} (Full Day)`, qty: 1, price: 0 }],
        total: 0,
        paymentMethod: 'Internal',
        status: 'DIBLOKIR'
    };

    state.transactions.unshift(blockTx);
    showToast('Jadwal lapangan berhasil diblokir!', 'success');
}

// Laporan Laba Rugi
function renderReports() {
    const totalIncome = state.transactions.filter(t => t.status !== 'BATAL').reduce((sum, t) => sum + t.total, 0);
    const totalExpense = state.expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalIncome - totalExpense;

    document.getElementById('report-income').textContent = formatRupiah(totalIncome);
    document.getElementById('report-expense').textContent = formatRupiah(totalExpense);
    document.getElementById('report-net').textContent = formatRupiah(netProfit);
}

// Kelola Lapangan
function renderCourtsList() {
    const container = document.getElementById('courts-list-container');
    if (!container) return;

    container.innerHTML = state.courts.map(c => `
        <div class="bg-white p-5 rounded-2xl border border-pink-200 shadow-sm space-y-2">
            <h4 class="font-bold text-sm text-pink-900">${c.name}</h4>
            <p class="text-xs text-slate-600">Jenis Rumput: <b>${c.type}</b></p>
            <div class="text-xs pt-2 border-t border-pink-100 space-y-1">
                <div class="flex justify-between"><span>Tarif Siang:</span> <span class="font-bold">${formatRupiah(c.priceDay)}</span></div>
                <div class="flex justify-between"><span>Tarif Malam:</span> <span class="font-bold text-rose-700">${formatRupiah(c.priceNight)}</span></div>
            </div>
        </div>
    `).join('');
}

// Catat Pengeluaran
function saveExpense() {
    const desc = document.getElementById('exp-desc').value.trim();
    const amount = parseFloat(document.getElementById('exp-amount').value);

    if (!desc || isNaN(amount)) {
        showToast('Mohon isi keterangan dan nominal pengeluaran dengan benar!', 'error');
        return;
    }

    state.expenses.push({ desc, amount, date: new Date().toISOString().slice(0, 10) });
    document.getElementById('exp-desc').value = '';
    document.getElementById('exp-amount').value = '';
    showToast('Pengeluaran berhasil dicatat!', 'success');
}

// Booking Online Publik (Dari Rumah)
function initPublicBookingPage() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('pub-booking-date');
    if (dateInput && !dateInput.value) {
        dateInput.value = today;
    }

    const courtSelect = document.getElementById('pub-court-select');
    if (courtSelect) {
        courtSelect.innerHTML = state.courts.map(c => `<option value="${c.id}">${c.name} (${c.type})</option>`).join('');
    }

    selectedPublicHours = [];
    renderPublicBookingSlots();
}

function renderPublicBookingSlots() {
    const dateVal = document.getElementById('pub-booking-date').value || new Date().toISOString().split('T')[0];
    const courtId = document.getElementById('pub-court-select').value || state.courts[0].id;
    const court = state.courts.find(c => c.id === courtId) || state.courts[0];

    const grid = document.getElementById('pub-hours-grid');
    if (!grid) return;

    let html = '';
    for (let h = 8; h < 24; h++) {
        const isNight = h >= 17;
        const price = isNight ? court.priceNight : court.priceDay;

        const isBooked = state.transactions.some(tx => 
            tx.date === dateVal && tx.courtId === courtId && tx.hours && tx.hours.includes(h) && tx.status !== 'BATAL'
        );

        const isSelected = selectedPublicHours.includes(h);

        let btnClass = "border rounded-xl p-2.5 text-center transition font-medium flex flex-col justify-between ";
        let badgeText = isNight ? "Malam" : "Siang";

        if (isBooked) {
            btnClass += "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed opacity-60";
        } else if (isSelected) {
            btnClass += "bg-pink-600 border-pink-700 text-white shadow-md ring-2 ring-pink-400";
        } else {
            btnClass += "bg-white border-pink-200 hover:border-pink-400 text-pink-900 shadow-sm";
        }

        const clickAttr = isBooked ? '' : `onclick="togglePublicHour(${h})"`;

        html += `
            <div class="${btnClass}" ${clickAttr}>
                <div class="text-xs font-bold">${String(h).padStart(2, '0')}:00 - ${String(h+1).padStart(2, '0')}:00</div>
                <div class="text-[10px] opacity-80 mt-1">${formatRupiah(price)}</div>
                <div class="text-[9px] uppercase font-semibold mt-1">${isBooked ? 'Terisi' : badgeText}</div>
            </div>
        `;
    }
    grid.innerHTML = html;
    updatePublicSummary();
}

function togglePublicHour(hour) {
    const index = selectedPublicHours.indexOf(hour);
    if (index > -1) {
        selectedPublicHours.splice(index, 1);
    } else {
        selectedPublicHours.push(hour);
        selectedPublicHours.sort((a, b) => a - b);
    }
    renderPublicBookingSlots();
}

function updatePublicSummary() {
    const courtId = document.getElementById('pub-court-select').value || state.courts[0].id;
    const court = state.courts.find(c => c.id === courtId) || state.courts[0];

    let total = 0;
    selectedPublicHours.forEach(h => {
        total += (h >= 17 ? court.priceNight : court.priceDay);
    });

    const dp = total * (state.venue.dpPercentage / 100);

    document.getElementById('pub-summary-duration').textContent = selectedPublicHours.length + ' Jam';
    document.getElementById('pub-summary-total').textContent = formatRupiah(total);
    document.getElementById('pub-summary-dp').textContent = formatRupiah(dp);
}

function submitPublicBooking() {
    const teamName = document.getElementById('pub-team-name').value.trim();
    const phone = document.getElementById('pub-team-phone').value.trim();
    const paymentMethod = document.getElementById('pub-payment-method').value;
    const dateVal = document.getElementById('pub-booking-date').value;
    const courtId = document.getElementById('pub-court-select').value;
    const court = state.courts.find(c => c.id === courtId);

    if (!teamName || !phone) {
        showToast('Mohon isi nama tim dan nomor WhatsApp pemesan!', 'error');
        return;
    }
    if (selectedPublicHours.length === 0) {
        showToast('Pilih minimal 1 slot jam lapangan!', 'error');
        return;
    }

    let total = 0;
    selectedPublicHours.forEach(h => {
        total += (h >= 17 ? court.priceNight : court.priceDay);
    });

    const invId = 'INV-' + dateVal.replace(/-/g, '') + '-' + Math.floor(100 + Math.random() * 900);
    const startHourStr = String(selectedPublicHours[0]).padStart(2, '0') + ':00';
    const endHourStr = String(selectedPublicHours[selectedPublicHours.length - 1] + 1).padStart(2, '0') + ':00';

    const newTx = {
        id: invId,
        date: dateVal,
        type: 'Booking Online (Rumah)',
        customer: teamName,
        phone: phone,
        courtId: courtId,
        courtName: court.name,
        hours: [...selectedPublicHours],
        items: [{ name: `Sewa ${court.name} - ${startHourStr} s/d ${endHourStr} (${selectedPublicHours.length} Jam)`, qty: selectedPublicHours.length, price: total / selectedPublicHours.length }],
        total: total,
        paymentMethod: paymentMethod,
        status: 'DP 50%'
    };

    state.transactions.unshift(newTx);
    currentActiveTxId = invId;

    showToast('Booking online berhasil dibuat! Mengarahkan ke WhatsApp Admin...', 'success');

    setTimeout(() => {
        sendWhatsAppConfirmation();
        selectedPublicHours = [];
        document.getElementById('pub-team-name').value = '';
        document.getElementById('pub-team-phone').value = '';
        renderPublicBookingSlots();
    }, 1000);
}

// Inisialisasi Event Listener Saat Halaman Dimuat
window.addEventListener('DOMContentLoaded', () => {
    updateClock();
    navigate('settings');
});