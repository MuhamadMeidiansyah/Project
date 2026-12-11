document.addEventListener('DOMContentLoaded', () => {
      const STORAGE_KEY = 'meidiansyah-dashboard-state-v2';
      const htmlEl = document.documentElement;
      const loginScreen = document.getElementById('loginScreen');
      const appContainer = document.getElementById('appContainer');
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const loginThemeBtn = document.getElementById('loginThemeBtn');
      const themeLabel = document.getElementById('themeLabel');
      const themeIcon = document.getElementById('themeIcon');
      const mainContent = document.getElementById('mainContent');
      const pageTitle = document.getElementById('pageTitle');
      const pageSubtitle = document.getElementById('pageSubtitle');
      const searchInput = document.getElementById('searchInput');
      const clearSearchBtn = document.getElementById('clearSearchBtn');
      const pdfFileInput = document.getElementById('pdfFileInput');
      const recycleCountBadge = document.getElementById('recycleCountBadge');
      const lockToggleText = document.getElementById('lockToggleText');

      // === 0. Data State Awal & Persistensi localStorage ===
      const defaultState = {
        siteConfig: {
          brandName: 'Meidiansyah',
          brandSub: 'Project Admin',
          adminName: 'Meidiansyah',
          adminRole: 'Site Administration',
        },
        dashboardProgress: [
          { dailyTitle: 'Pekerjaan Galian & Timbunan Sektor A', code: '#DR-2041', unit: 'Excavator PC-200', hours: '8.5 Jam Operasi', date: '11 Des 2026', status: 'Selesai' },
          { dailyTitle: 'Pemadatan Lapis Pondasi Agregat Zona 2', code: '#DR-2040', unit: 'Vibro Roller BW-211', hours: '7.0 Jam Operasi', date: '10 Des 2026', status: 'Diproses' },
          { dailyTitle: 'Perataan Lahan & Drainase Sektor B', code: '#DR-2039', unit: 'Bulldozer D65P', hours: '6.0 Jam Operasi', date: '10 Des 2026', status: 'Pending' },
          { dailyTitle: 'Mobilisasi Material Batu Split & Pasir', code: '#DR-2038', unit: 'Dump Truck Hino 500', hours: '9.0 Jam Operasi', date: '09 Des 2026', status: 'Selesai' },
          { dailyTitle: 'Pembentukan Badan Jalan Utama KM 4', code: '#DR-2037', unit: 'Motor Grader GD511', hours: '7.5 Jam Operasi', date: '08 Des 2026', status: 'Diproses' },
        ],
        dailyReports: [
          { code: '#DR-2041', desc: 'Pekerjaan Galian & Timbunan Sektor A', supervisor: 'Ir. Hendra Wijaya', date: '11 Des 2026', status: 'Selesai' },
          { code: '#DR-2040', desc: 'Pemadatan Lapis Pondasi Agregat Zona 2', supervisor: 'Rizky Pratama', date: '10 Des 2026', status: 'Diproses' },
          { code: '#DR-2039', desc: 'Perataan Lahan & Drainase Sektor B', supervisor: 'Agus Salim', date: '10 Des 2026', status: 'Pending' },
        ],
        timesheets: [
          { unit: 'Excavator PC-200', operator: 'Surya Darma', hours: 8.5, fuel: 145, condition: 'Operasi' },
          { unit: 'Vibro Roller BW-211', operator: 'Joko Susilo', hours: 7.0, fuel: 98, condition: 'Operasi' },
          { unit: 'Bulldozer D65P', operator: 'Andi Saputra', hours: 6.0, fuel: 120, condition: 'Cek Hidrolik' },
        ],
        attendances: [
          { name: 'Ir. Hendra Wijaya', role: 'Site Manager', time: '07:45 WIB', status: 'Hadir' },
          { name: 'Dian Permata', role: 'HSE Officer (K3)', time: '07:50 WIB', status: 'Hadir' },
          { name: 'Bambang Irawan', role: 'Surveyor Lapangan', time: '-', status: 'Izin' },
        ],
        weathers: [
          { session: 'Pagi (07:00 - 11:00)', condition: 'Cerah Berawan', detail: 'Suhu 28°C • Angin 11 km/j • Aman untuk pengecoran', icon: 'sun', urgent: false },
          { session: 'Siang (11:00 - 15:00)', condition: 'Berawan', detail: 'Suhu 31°C • Angin 14 km/j • Operasi alat normal', icon: 'cloud-sun', urgent: false },
          { session: 'Sore (15:00 - 18:00)', condition: 'Potensi Hujan Ringan', detail: 'Suhu 26°C • Siapkan terpal proteksi area galian', icon: 'cloud-rain', urgent: true },
        ],
        toolboxes: [
          { status: 'Terlaksana', schedule: '11 Des 2026 • 07:30 WIB', topic: 'Penggunaan APD & Zona Aman Alat Berat', speaker: 'Dian Permata (HSE Officer)', participants: '48 Peserta Lapangan' },
          { status: 'Terjadwal', schedule: '12 Des 2026 • 07:30 WIB', topic: 'Prosedur Tanggap Darurat & Cuaca Ekstrem', speaker: 'Ir. Hendra Wijaya (Site Manager)', participants: 'Seluruh Tim' },
        ],
        pdfFiles: {
          'daily-report': [],
          'timesheet': [],
          'attendance': [],
          'weather': [],
          'toolbox': [],
        },
        recycleBin: [],
        adminPassword: '1234',
        adminPin: '1234',
        isAdminUnlocked: true,
        isLoggedIn: false,
      };

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return JSON.parse(JSON.stringify(defaultState));
          const parsed = JSON.parse(raw);
          return {
            ...JSON.parse(JSON.stringify(defaultState)),
            ...parsed,
            siteConfig: { ...defaultState.siteConfig, ...(parsed.siteConfig || {}) },
            pdfFiles: { ...defaultState.pdfFiles, ...(parsed.pdfFiles || {}) },
            recycleBin: Array.isArray(parsed.recycleBin) ? parsed.recycleBin : [],
          };
        } catch (e) {
          return JSON.parse(JSON.stringify(defaultState));
        }
      }

      let appState = loadState();

      function saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        } catch (e) {
          // Abaikan jika penyimpanan dibatasi
        }
        updateRecycleBadge();
        applySiteIdentity();
      }

      function applySiteIdentity() {
        const cfg = appState.siteConfig || defaultState.siteConfig;
        const sbName = document.getElementById('sidebarBrandName');
        const sbSub = document.getElementById('sidebarBrandSub');
        const hdName = document.getElementById('headerUserName');
        const hdRole = document.getElementById('headerUserRole');
        const loginTitle = document.getElementById('loginBrandTitle');
        if (sbName) sbName.textContent = cfg.brandName;
        if (sbSub) sbSub.textContent = cfg.brandSub;
        if (hdName) hdName.textContent = cfg.adminName;
        if (hdRole) hdRole.textContent = cfg.adminRole;
        if (loginTitle) loginTitle.textContent = `${cfg.brandName}Project`;
      }

      function updateRecycleBadge() {
        if (recycleCountBadge) {
          recycleCountBadge.textContent = String(appState.recycleBin.length);
        }
        if (lockToggleText) {
          lockToggleText.textContent = appState.isAdminUnlocked ? 'Kunci Akses Admin' : 'Buka Akses Admin';
        }
      }

      let currentMenu = 'dashboard';
      let activeUploadModule = null;

      // === 0B. Sistem Login & Logout Admin ===
      const loginForm = document.getElementById('loginForm');
      const loginUsername = document.getElementById('loginUsername');
      const loginPassword = document.getElementById('loginPassword');
      const loginErrorBox = document.getElementById('loginErrorBox');
      const quickDemoLoginBtn = document.getElementById('quickDemoLoginBtn');

      function updateAuthView() {
        if (appState.isLoggedIn) {
          loginScreen.classList.add('hidden');
          appContainer.classList.remove('hidden');
          switchContent(currentMenu);
        } else {
          appContainer.classList.add('hidden');
          loginScreen.classList.remove('hidden');
        }
        if (window.lucide) lucide.createIcons();
      }

      quickDemoLoginBtn.addEventListener('click', () => {
        loginUsername.value = 'admin';
        loginPassword.value = appState.adminPassword || '1234';
        loginErrorBox.classList.add('hidden');
      });

      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userVal = loginUsername.value.trim().toLowerCase();
        const passVal = loginPassword.value;
        const validUsers = ['admin', 'meidiansyah', (appState.siteConfig.adminName || '').toLowerCase()];

        if (validUsers.includes(userVal) && passVal === appState.adminPassword) {
          loginErrorBox.classList.add('hidden');
          appState.isLoggedIn = true;
          appState.isAdminUnlocked = true;
          saveState();
          loginForm.reset();
          showToast(`Selamat datang, ${appState.siteConfig.adminName}`);
          updateAuthView();
        } else {
          loginErrorBox.classList.remove('hidden');
        }
      });

      // === 1. Toggle Dark Mode (class 'dark' pada <html>) ===
      function applyTheme(isDark) {
        if (isDark) {
          htmlEl.classList.add('dark');
          themeLabel.textContent = 'Mode Terang';
          themeIcon.setAttribute('data-lucide', 'sun');
        } else {
          htmlEl.classList.remove('dark');
          themeLabel.textContent = 'Mode Gelap';
          themeIcon.setAttribute('data-lucide', 'moon');
        }
        if (window.lucide) {
          lucide.createIcons();
        }
      }

      let savedDark = false;
      try {
        savedDark = localStorage.getItem('meidiansyah-theme') === 'dark';
      } catch (e) {
        savedDark = false;
      }
      applyTheme(savedDark);

      function toggleTheme() {
        const nextDark = !htmlEl.classList.contains('dark');
        applyTheme(nextDark);
        try {
          localStorage.setItem('meidiansyah-theme', nextDark ? 'dark' : 'light');
        } catch (e) {
          // Abaikan jika penyimpanan dibatasi
        }
      }

      themeToggleBtn.addEventListener('click', toggleTheme);
      loginThemeBtn.addEventListener('click', toggleTheme);

      // === 2. Sidebar Responsif (Mobile Burger & Collapse Desktop) ===
      const sidebar = document.getElementById('sidebar');
      const sidebarOverlay = document.getElementById('sidebarOverlay');
      const openSidebarBtn = document.getElementById('openSidebarBtn');
      const closeSidebarBtn = document.getElementById('closeSidebarBtn');
      const collapseSidebarBtn = document.getElementById('collapseSidebarBtn');
      const collapseIcon = document.getElementById('collapseIcon');

      function openSidebar() {
        sidebar.classList.remove('-translate-x-full');
        sidebarOverlay.classList.remove('hidden');
      }

      function closeSidebar() {
        sidebar.classList.add('-translate-x-full');
        sidebarOverlay.classList.add('hidden');
      }

      openSidebarBtn.addEventListener('click', openSidebar);
      closeSidebarBtn.addEventListener('click', closeSidebar);
      sidebarOverlay.addEventListener('click', closeSidebar);

      collapseSidebarBtn.addEventListener('click', () => {
        appContainer.classList.toggle('sidebar-collapsed');
        const isCollapsed = appContainer.classList.contains('sidebar-collapsed');
        collapseIcon.setAttribute('data-lucide', isCollapsed ? 'chevron-right' : 'chevron-left');
        if (window.lucide) lucide.createIcons();
      });

      // === 3. Multi-Konten Dinamis (<template>) & Render Data ===
      const navItems = document.querySelectorAll('.nav-item');
      const activeNavClasses = ['bg-[#3B82F6]', 'dark:bg-[#38BDF8]/15', 'text-white', 'dark:text-[#38BDF8]', 'shadow-sm'];
      const inactiveNavClasses = ['text-slate-300', 'hover:text-white', 'hover:bg-white/10', 'dark:hover:bg-slate-700/50'];

      const pageMeta = {
        'dashboard': {
          title: 'Dashboard Overview',
          subtitle: 'Pantau ringkasan operasional, pengaduan, dan progres laporan lapangan MeidiansyahProject.',
        },
        'daily-report': {
          title: 'Daily Report',
          subtitle: 'Arsip dan pemantauan laporan harian pekerjaan proyek di lapangan.',
        },
        'timesheet': {
          title: 'Timesheet Heavy Equipment',
          subtitle: 'Catatan jam kerja, operator, dan konsumsi BBM alat berat.',
        },
        'attendance': {
          title: 'Attendance List',
          subtitle: 'Daftar kehadiran harian tim proyek dan petugas K3.',
        },
        'weather': {
          title: 'Report Weather',
          subtitle: 'Pemantauan kondisi cuaca area proyek untuk keselamatan kerja.',
        },
        'toolbox': {
          title: 'ToolBox Meeting',
          subtitle: 'Jadwal dan dokumentasi briefing keselamatan kerja (K3).',
        },
        'recycle': {
          title: 'Recycle Bin (Khusus Admin)',
          subtitle: 'Arsip item dan dokumen PDF yang telah dihapus. Hanya dapat diakses oleh Meidiansyah (Admin).',
        },
        'pengaturan': {
          title: 'Kelola Website & Pengaturan Admin',
          subtitle: 'Ubah identitas website, profil admin, password login, dan keamanan sistem.',
        },
      };

      const moduleLabels = {
        dashboardProgress: 'Dashboard Progress',
        dailyReports: 'Daily Report',
        timesheets: 'Timesheet Heavy Equipment',
        attendances: 'Attendance List',
        weathers: 'Report Weather',
        toolboxes: 'ToolBox Meeting',
        'pdf:daily-report': 'PDF Daily Report',
        'pdf:timesheet': 'PDF Timesheet',
        'pdf:attendance': 'PDF Attendance',
        'pdf:weather': 'PDF Weather',
        'pdf:toolbox': 'PDF ToolBox Meeting',
      };

      let activeStatus = 'Semua';

      function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = String(text);
        return div.innerHTML;
      }

      function nowWIBStamp() {
        return `${new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date()).replace(/\./g, ':')} WIB`;
      }

      function statusBadgeHtml(status) {
        if (status === 'Selesai' || status === 'Operasi' || status === 'Hadir' || status === 'Terlaksana') {
          return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>${escapeHtml(status)}</span>`;
        }
        if (status === 'Pending' || status === 'Cek Hidrolik' || status === 'Izin' || status === 'Terlambat') {
          return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F97316]/15 text-[#F97316] dark:bg-[#FB923C]/15 dark:text-[#FB923C]"><span class="w-1.5 h-1.5 rounded-full bg-[#F97316] dark:bg-[#FB923C]"></span>${escapeHtml(status)}</span>`;
        }
        return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#3B82F6]/15 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]"><span class="w-1.5 h-1.5 rounded-full bg-[#3B82F6] dark:bg-[#38BDF8]"></span>${escapeHtml(status)}</span>`;
      }

      function deleteBtnHtml(type, index) {
        return `
          <button
            type="button"
            data-delete-type="${escapeHtml(type)}"
            data-index="${index}"
            class="delete-item-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#F97316] dark:text-[#FB923C] bg-[#F97316]/10 hover:bg-[#F97316]/20 dark:bg-[#FB923C]/10 dark:hover:bg-[#FB923C]/20 transition-colors"
            aria-label="Hapus ke Recycle Bin"
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Hapus</span>
          </button>
        `;
      }

      function summarizeItem(sourceKey, item) {
        if (sourceKey === 'dashboardProgress') return `${item.dailyTitle} (${item.code})`;
        if (sourceKey === 'dailyReports') return `${item.desc} (${item.code})`;
        if (sourceKey === 'timesheets') return `${item.unit} — ${item.operator}`;
        if (sourceKey === 'attendances') return `${item.name} (${item.role})`;
        if (sourceKey === 'weathers') return `${item.session}: ${item.condition}`;
        if (sourceKey === 'toolboxes') return `${item.topic} (${item.schedule})`;
        if (sourceKey.startsWith('pdf:')) return `${item.name} (${item.size})`;
        return 'Item Terhapus';
      }

      function moveToRecycle(sourceKey, item) {
        appState.recycleBin.unshift({
          sourceKey,
          moduleLabel: moduleLabels[sourceKey] || sourceKey,
          summary: summarizeItem(sourceKey, item),
          deletedAt: nowWIBStamp(),
          deletedBy: `${appState.siteConfig.adminName} (Admin)`,
          item,
        });
        saveState();
      }

      function renderPdfAttachments(menuId) {
        const container = mainContent.querySelector('.pdf-attachments-container');
        if (!container) return;
        const files = appState.pdfFiles[menuId] || [];

        if (files.length === 0) {
          container.innerHTML = '';
          return;
        }

        container.innerHTML = `
          <div class="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-xs p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <i data-lucide="file-text" class="w-4 h-4 text-[#F97316] dark:text-[#FB923C]"></i>
                Dokumen PDF Terlampir (${files.length})
              </h3>
            </div>
            <div class="divide-y divide-slate-100 dark:divide-slate-700/60">
              ${files.map((file, idx) => `
                <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">${escapeHtml(file.name)}</p>
                    <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(file.size)} • Diunggah ${escapeHtml(file.uploadedAt)}</p>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    ${file.url ? `
                      <a href="${escapeHtml(file.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#3B82F6]/10 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] hover:opacity-80">
                        <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Lihat PDF
                      </a>
                    ` : ''}
                    <button type="button" data-delete-pdf="${escapeHtml(menuId)}" data-pdf-index="${idx}" class="delete-pdf-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#F97316] dark:text-[#FB923C] bg-[#F97316]/10 hover:bg-[#F97316]/20 transition-colors">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Hapus
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }

      function renderRecycleView() {
        const container = document.getElementById('recycleContainer');
        if (!container) return;

        if (!appState.isAdminUnlocked) {
          container.innerHTML = `
            <div class="max-w-md mx-auto bg-white dark:bg-[#1E293B] rounded-2xl border border-orange-200/80 dark:border-[#FB923C]/30 shadow-xs p-6 text-center space-y-4">
              <div class="w-12 h-12 rounded-2xl bg-[#F97316]/15 dark:bg-[#FB923C]/15 text-[#F97316] dark:text-[#FB923C] flex items-center justify-center mx-auto">
                <i data-lucide="shield-alert" class="w-6 h-6"></i>
              </div>
              <div>
                <h2 class="text-base font-bold text-slate-900 dark:text-white">Folder Terkunci — Khusus Admin</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Masukkan PIN Admin (default: <span class="font-semibold">1234</span>) untuk mengakses file yang telah dihapus.</p>
              </div>
              <form id="unlockRecycleForm" class="space-y-3">
                <input id="unlockPinInput" type="password" required placeholder="Masukkan PIN Admin..." class="w-full px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-sm text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-[#3B82F6] dark:focus:ring-[#38BDF8]" />
                <button type="submit" class="w-full py-2.5 rounded-xl text-xs font-semibold bg-[#3B82F6] dark:bg-[#38BDF8] text-white dark:text-slate-900 hover:opacity-90 transition-opacity">
                  Buka Folder Recycle Bin
                </button>
              </form>
            </div>
          `;
          return;
        }

        container.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> Akses Admin Terverifikasi (${escapeHtml(appState.siteConfig.adminName)})
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="lockRecycleBtn" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <i data-lucide="lock" class="w-3.5 h-3.5"></i> Kunci Folder
              </button>
              ${appState.recycleBin.length > 0 ? `
                <button type="button" id="emptyRecycleBtn" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F97316] dark:bg-[#FB923C] text-white dark:text-slate-900 hover:opacity-90 transition-opacity">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Kosongkan Recycle Bin
                </button>
              ` : ''}
            </div>
          </div>

          <div class="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-xs overflow-hidden">
            ${appState.recycleBin.length === 0 ? `
              <div class="py-12 px-5 text-center">
                <i data-lucide="trash-2" class="w-9 h-9 mx-auto text-slate-400 mb-2"></i>
                <p class="text-sm font-medium text-slate-700 dark:text-slate-300">Folder Recycle Bin masih kosong</p>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Setiap laporan atau file PDF yang Anda hapus akan dipindahkan ke sini.</p>
              </div>
            ` : `
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-700/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th class="py-3.5 px-5">Modul Asal</th>
                      <th class="py-3.5 px-5">Data / Nama File</th>
                      <th class="py-3.5 px-5">Waktu Dihapus</th>
                      <th class="py-3.5 px-5 text-right">Tindakan Admin</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-700/60 text-sm">
                    ${appState.recycleBin.map((entry, idx) => `
                      <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                        <td class="py-4 px-5 whitespace-nowrap">
                          <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#3B82F6]/10 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">${escapeHtml(entry.moduleLabel)}</span>
                        </td>
                        <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(entry.summary)}</td>
                        <td class="py-4 px-5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">${escapeHtml(entry.deletedAt)}</td>
                        <td class="py-4 px-5 text-right whitespace-nowrap space-x-1.5">
                          <button type="button" data-restore-index="${idx}" class="restore-recycle-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors">
                            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Pulihkan
                          </button>
                          <button type="button" data-purge-index="${idx}" class="purge-recycle-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#F97316] dark:text-[#FB923C] bg-[#F97316]/10 hover:bg-[#F97316]/20 transition-colors">
                            <i data-lucide="x" class="w-3.5 h-3.5"></i> Hapus Permanen
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
                <div class="empty-state hidden py-10 px-5 text-center">
                  <p class="text-sm font-medium text-slate-600 dark:text-slate-300">Tidak ada item terhapus yang cocok dengan pencarian.</p>
                </div>
              </div>
            `}
          </div>
        `;
      }

      function renderActiveModuleData(menuId) {
        if (menuId === 'dashboard') {
          const statDaily = document.getElementById('statDailyCount');
          const statToolbox = document.getElementById('statToolboxCount');
          if (statDaily) statDaily.textContent = String(125 + appState.dailyReports.length);
          if (statToolbox) statToolbox.textContent = String(40 + appState.toolboxes.length);

          const reportBody = document.getElementById('reportTableBody');
          if (reportBody) {
            reportBody.innerHTML = appState.dashboardProgress.map((item, idx) => `
              <tr class="searchable-row report-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors" data-status="${escapeHtml(item.status)}">
                <td class="py-4 px-5">
                  <p class="font-medium text-slate-900 dark:text-white">${escapeHtml(item.dailyTitle)}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Daily Report ${escapeHtml(item.code)}</p>
                </td>
                <td class="py-4 px-5 text-slate-700 dark:text-slate-300">
                  <span class="font-medium">${escapeHtml(item.unit)}</span>
                  <span class="block text-xs text-slate-500 dark:text-slate-400">${escapeHtml(item.hours)}</span>
                </td>
                <td class="py-4 px-5 text-slate-600 dark:text-slate-300 whitespace-nowrap">${escapeHtml(item.date)}</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.status)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">${deleteBtnHtml('dashboardProgress', idx)}</td>
              </tr>
            `).join('');
          }
        }

        if (menuId === 'daily-report') {
          const tbody = document.getElementById('dailyReportListBody');
          if (tbody) {
            tbody.innerHTML = appState.dailyReports.map((item, idx) => `
              <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td class="py-4 px-5 font-mono text-xs text-[#3B82F6] dark:text-[#38BDF8]">${escapeHtml(item.code)}</td>
                <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(item.desc)}</td>
                <td class="py-4 px-5 text-slate-600 dark:text-slate-300">${escapeHtml(item.supervisor)}</td>
                <td class="py-4 px-5 text-slate-500 dark:text-slate-400 whitespace-nowrap">${escapeHtml(item.date)}</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.status)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">${deleteBtnHtml('dailyReports', idx)}</td>
              </tr>
            `).join('');
          }
        }

        if (menuId === 'timesheet') {
          const tbody = document.getElementById('timesheetListBody');
          if (tbody) {
            tbody.innerHTML = appState.timesheets.map((item, idx) => `
              <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(item.unit)}</td>
                <td class="py-4 px-5 text-slate-600 dark:text-slate-300">${escapeHtml(item.operator)}</td>
                <td class="py-4 px-5">${escapeHtml(item.hours)} Jam</td>
                <td class="py-4 px-5">${escapeHtml(item.fuel)} L</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.condition)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">${deleteBtnHtml('timesheets', idx)}</td>
              </tr>
            `).join('');
          }
          const totalUnits = document.getElementById('timesheetTotalUnits');
          const totalHours = document.getElementById('timesheetTotalHours');
          const serviceUnits = document.getElementById('timesheetServiceUnits');
          if (totalUnits) totalUnits.textContent = `${appState.timesheets.length} Unit`;
          if (totalHours) {
            const sum = appState.timesheets.reduce((acc, t) => acc + Number(t.hours || 0), 0);
            totalHours.textContent = `${sum.toFixed(1)} Jam`;
          }
          if (serviceUnits) {
            const srv = appState.timesheets.filter((t) => t.condition !== 'Operasi').length;
            serviceUnits.textContent = `${srv} Unit`;
          }
        }

        if (menuId === 'attendance') {
          const tbody = document.getElementById('attendanceListBody');
          if (tbody) {
            tbody.innerHTML = appState.attendances.map((item, idx) => `
              <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(item.name)}</td>
                <td class="py-4 px-5 text-slate-600 dark:text-slate-300">${escapeHtml(item.role)}</td>
                <td class="py-4 px-5 tabular-nums">${escapeHtml(item.time)}</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.status)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">${deleteBtnHtml('attendances', idx)}</td>
              </tr>
            `).join('');
          }
          const badge = document.getElementById('attendanceSummaryBadge');
          if (badge) {
            const hadirCount = appState.attendances.filter((a) => a.status === 'Hadir').length;
            badge.textContent = `${hadirCount} / ${appState.attendances.length} Hadir`;
          }
        }

        if (menuId === 'weather') {
          const grid = document.getElementById('weatherGrid');
          if (grid) {
            grid.innerHTML = appState.weathers.map((item, idx) => `
              <div class="searchable-row bg-white dark:bg-[#1E293B] rounded-2xl p-5 border ${item.urgent ? 'border-orange-200/80 dark:border-[#FB923C]/30' : 'border-slate-200/80 dark:border-slate-700/70'} shadow-xs flex flex-col justify-between gap-4">
                <div>
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">${escapeHtml(item.session)}</span>
                    <i data-lucide="${escapeHtml(item.icon)}" class="w-5 h-5 ${item.urgent ? 'text-[#F97316] dark:text-[#FB923C]' : 'text-[#3B82F6] dark:text-[#38BDF8]'}"></i>
                  </div>
                  <p class="text-2xl font-bold ${item.urgent ? 'text-[#F97316] dark:text-[#FB923C]' : 'text-slate-900 dark:text-white'} mt-3">${escapeHtml(item.condition)}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${escapeHtml(item.detail)}</p>
                </div>
                <div class="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex justify-end">
                  ${deleteBtnHtml('weathers', idx)}
                </div>
              </div>
            `).join('');
          }
        }

        if (menuId === 'toolbox') {
          const grid = document.getElementById('toolboxGrid');
          if (grid) {
            grid.innerHTML = appState.toolboxes.map((item, idx) => `
              <div class="searchable-row bg-white dark:bg-[#1E293B] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/70 shadow-xs space-y-3">
                <div class="flex items-center justify-between">
                  ${statusBadgeHtml(item.status)}
                  <span class="text-xs text-slate-400">${escapeHtml(item.schedule)}</span>
                </div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(item.topic)}</h3>
                <p class="text-xs text-slate-600 dark:text-slate-300">Pembicara: ${escapeHtml(item.speaker)} • ${escapeHtml(item.participants)}</p>
                <div class="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex justify-end">
                  ${deleteBtnHtml('toolboxes', idx)}
                </div>
              </div>
            `).join('');
          }
        }

        if (menuId === 'recycle') {
          renderRecycleView();
        }

        if (menuId === 'pengaturan') {
          const cfg = appState.siteConfig;
          const bName = document.getElementById('settingBrandName');
          const bSub = document.getElementById('settingBrandSub');
          const aName = document.getElementById('settingAdminName');
          const aRole = document.getElementById('settingAdminRole');
          const aPass = document.getElementById('settingAdminPassword');
          const aPin = document.getElementById('adminPinSettingInput');
          if (bName) bName.value = cfg.brandName;
          if (bSub) bSub.value = cfg.brandSub;
          if (aName) aName.value = cfg.adminName;
          if (aRole) aRole.value = cfg.adminRole;
          if (aPass) aPass.value = appState.adminPassword;
          if (aPin) aPin.value = appState.adminPin;
        }

        renderPdfAttachments(menuId);
      }

      function filterActiveView() {
        const query = searchInput.value.trim().toLowerCase();
        clearSearchBtn.classList.toggle('hidden', query.length === 0);

        const rows = mainContent.querySelectorAll('.searchable-row');
        const emptyState = mainContent.querySelector('.empty-state');
        if (!rows.length) {
          if (emptyState) emptyState.classList.remove('hidden');
          return;
        }

        let visibleCount = 0;
        rows.forEach((row) => {
          const rowStatus = row.getAttribute('data-status');
          const rowText = row.textContent.toLowerCase();
          const matchesStatus = !rowStatus || activeStatus === 'Semua' || rowStatus === activeStatus;
          const matchesQuery = query === '' || rowText.includes(query);

          if (matchesStatus && matchesQuery) {
            row.classList.remove('hidden');
            visibleCount += 1;
          } else {
            row.classList.add('hidden');
          }
        });

        if (emptyState) {
          emptyState.classList.toggle('hidden', visibleCount > 0);
        }
      }

      function bindViewInteractions() {
        const statusFilterBtns = mainContent.querySelectorAll('.status-filter-btn');
        const filterActive = ['bg-[#3B82F6]', 'dark:bg-[#38BDF8]', 'text-white', 'dark:text-slate-900'];
        const filterInactive = ['bg-slate-100', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-200', 'dark:hover:bg-slate-700'];

        statusFilterBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            activeStatus = btn.getAttribute('data-status');
            statusFilterBtns.forEach((b) => {
              b.classList.remove(...filterActive);
              b.classList.add(...filterInactive);
            });
            btn.classList.remove(...filterInactive);
            btn.classList.add(...filterActive);
            filterActiveView();
          });
        });

        mainContent.querySelectorAll('.open-add-modal-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            openAddModal(btn.getAttribute('data-add-type'));
          });
        });

        mainContent.querySelectorAll('.upload-pdf-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeUploadModule = btn.getAttribute('data-upload-module');
            pdfFileInput.value = '';
            pdfFileInput.click();
          });
        });

        // Hapus Item -> Pindahkan ke Recycle Bin (Khusus Admin)
        mainContent.querySelectorAll('.delete-item-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const stateKey = btn.getAttribute('data-delete-type');
            const index = parseInt(btn.getAttribute('data-index'), 10);
            if (Array.isArray(appState[stateKey]) && !Number.isNaN(index)) {
              const removed = appState[stateKey].splice(index, 1)[0];
              if (removed) {
                moveToRecycle(stateKey, removed);
              }
              showToast('Dipindahkan ke folder Recycle Bin (Admin)');
              switchContent(currentMenu);
            }
          });
        });

        // Hapus File PDF -> Pindahkan ke Recycle Bin (Khusus Admin)
        mainContent.querySelectorAll('.delete-pdf-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const mod = btn.getAttribute('data-delete-pdf');
            const idx = parseInt(btn.getAttribute('data-pdf-index'), 10);
            if (appState.pdfFiles[mod] && !Number.isNaN(idx)) {
              const removed = appState.pdfFiles[mod].splice(idx, 1)[0];
              if (removed) {
                moveToRecycle(`pdf:${mod}`, removed);
              }
              showToast('File PDF dipindahkan ke Recycle Bin (Admin)');
              switchContent(currentMenu);
            }
          });
        });

        // Interaksi Recycle Bin (Admin Only)
        const unlockForm = document.getElementById('unlockRecycleForm');
        if (unlockForm) {
          unlockForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pinInput = document.getElementById('unlockPinInput');
            if (pinInput && pinInput.value === appState.adminPin) {
              appState.isAdminUnlocked = true;
              saveState();
              showToast('Akses Admin diverifikasi');
              switchContent('recycle');
            } else {
              showToast('PIN Admin salah');
            }
          });
        }

        const lockRecycleBtn = document.getElementById('lockRecycleBtn');
        if (lockRecycleBtn) {
          lockRecycleBtn.addEventListener('click', () => {
            appState.isAdminUnlocked = false;
            saveState();
            showToast('Folder Recycle Bin dikunci');
            switchContent('recycle');
          });
        }

        const emptyRecycleBtn = document.getElementById('emptyRecycleBtn');
        if (emptyRecycleBtn) {
          emptyRecycleBtn.addEventListener('click', () => {
            appState.recycleBin = [];
            saveState();
            showToast('Recycle Bin dikosongkan permanen');
            switchContent('recycle');
          });
        }

        mainContent.querySelectorAll('.restore-recycle-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-restore-index'), 10);
            const entry = appState.recycleBin.splice(idx, 1)[0];
            if (entry) {
              if (entry.sourceKey.startsWith('pdf:')) {
                const mod = entry.sourceKey.slice(4);
                if (!appState.pdfFiles[mod]) appState.pdfFiles[mod] = [];
                appState.pdfFiles[mod].unshift(entry.item);
              } else if (Array.isArray(appState[entry.sourceKey])) {
                appState[entry.sourceKey].unshift(entry.item);
              }
              saveState();
              showToast('Data berhasil dipulihkan');
              switchContent('recycle');
            }
          });
        });

        mainContent.querySelectorAll('.purge-recycle-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-purge-index'), 10);
            const entry = appState.recycleBin.splice(idx, 1)[0];
            if (entry && entry.item && entry.item.url) {
              URL.revokeObjectURL(entry.item.url);
            }
            saveState();
            showToast('Data dihapus permanen');
            switchContent('recycle');
          });
        });

        // Kelola Website & Simpan Pengaturan Admin
        const saveSettingsBtn = document.getElementById('saveSettingsBtn');
        if (saveSettingsBtn) {
          saveSettingsBtn.addEventListener('click', () => {
            const bName = document.getElementById('settingBrandName');
            const bSub = document.getElementById('settingBrandSub');
            const aName = document.getElementById('settingAdminName');
            const aRole = document.getElementById('settingAdminRole');
            const aPass = document.getElementById('settingAdminPassword');
            const aPin = document.getElementById('adminPinSettingInput');

            if (bName && bName.value.trim()) appState.siteConfig.brandName = bName.value.trim();
            if (bSub && bSub.value.trim()) appState.siteConfig.brandSub = bSub.value.trim();
            if (aName && aName.value.trim()) appState.siteConfig.adminName = aName.value.trim();
            if (aRole && aRole.value.trim()) appState.siteConfig.adminRole = aRole.value.trim();
            if (aPass && aPass.value.trim().length >= 4) appState.adminPassword = aPass.value.trim();
            if (aPin && aPin.value.trim().length >= 4) appState.adminPin = aPin.value.trim();

            saveState();
            showToast('Pengaturan website & keamanan admin disimpan');
          });
        }

        const resetWebsiteDataBtn = document.getElementById('resetWebsiteDataBtn');
        if (resetWebsiteDataBtn) {
          resetWebsiteDataBtn.addEventListener('click', () => {
            const wasLoggedIn = appState.isLoggedIn;
            appState = JSON.parse(JSON.stringify(defaultState));
            appState.isLoggedIn = wasLoggedIn;
            saveState();
            showToast('Data website dikembalikan ke default');
            switchContent('pengaturan');
          });
        }
      }

      // === Handler Input Upload File PDF ===
      pdfFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file || !activeUploadModule) return;

        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        if (!isPdf) {
          showToast('Hanya file berformat PDF (.pdf) yang diperbolehkan');
          return;
        }

        const sizeText = file.size >= 1048576
          ? `${(file.size / 1048576).toFixed(2)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;

        const fileUrl = URL.createObjectURL(file);
        if (!appState.pdfFiles[activeUploadModule]) {
          appState.pdfFiles[activeUploadModule] = [];
        }
        appState.pdfFiles[activeUploadModule].unshift({
          name: file.name,
          size: sizeText,
          uploadedAt: nowWIBStamp(),
          url: fileUrl,
        });

        saveState();
        showToast(`PDF "${file.name}" berhasil diunggah`);
        switchContent(currentMenu);
      });

      function switchContent(menuId) {
        const template = document.getElementById(`tpl-${menuId}`);
        if (!template) return;
        currentMenu = menuId;

        navItems.forEach((item) => {
          const isMatch = item.getAttribute('data-menu') === menuId;
          item.classList.remove(...(isMatch ? inactiveNavClasses : activeNavClasses));
          item.classList.add(...(isMatch ? activeNavClasses : inactiveNavClasses));
        });

        const meta = pageMeta[menuId] || pageMeta.dashboard;
        pageTitle.textContent = meta.title;
        pageSubtitle.textContent = meta.subtitle;

        activeStatus = 'Semua';
        mainContent.classList.remove('content-fade');
        void mainContent.offsetWidth;
        mainContent.classList.add('content-fade');
        mainContent.innerHTML = '';
        mainContent.appendChild(template.content.cloneNode(true));

        renderActiveModuleData(menuId);
        updateRecycleBadge();
        applySiteIdentity();

        if (window.lucide) {
          lucide.createIcons();
        }

        bindViewInteractions();
        filterActiveView();

        if (window.innerWidth < 1024) {
          closeSidebar();
        }
      }

      navItems.forEach((btn) => {
        btn.addEventListener('click', () => {
          switchContent(btn.getAttribute('data-menu'));
        });
      });

      document.getElementById('brandLogoLink').addEventListener('click', () => {
        switchContent('dashboard');
      });

      // === 4. Modal Tambah Data (Daily Report, Timesheet, Attendance, Weather, ToolBox) ===
      const addModal = document.getElementById('addModal');
      const addModalTitle = document.getElementById('addModalTitle');
      const modalFields = document.getElementById('modalFields');
      const addItemForm = document.getElementById('addItemForm');
      const closeModalBtn = document.getElementById('closeModalBtn');
      const cancelModalBtn = document.getElementById('cancelModalBtn');
      let activeAddType = null;

      const inputClass = 'w-full px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#3B82F6] dark:focus:ring-[#38BDF8]';
      const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1';

      function openAddModal(type) {
        activeAddType = type;
        const configs = {
          'daily-report': {
            title: 'Buat Daily Report Baru',
            fields: `
              <div><label class="${labelClass}">Kode Laporan</label><input name="code" required value="#DR-${2041 + appState.dailyReports.length}" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Uraian Pekerjaan</label><input name="desc" required placeholder="Contoh: Pengecoran Saluran Sektor C" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Nama Pengawas</label><input name="supervisor" required placeholder="Contoh: Ir. Hendra Wijaya" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Status</label><select name="status" class="${inputClass}"><option value="Pending">Pending</option><option value="Diproses">Diproses</option><option value="Selesai">Selesai</option></select></div>
            `,
          },
          'timesheet': {
            title: 'Tambah Timesheet Alat Berat',
            fields: `
              <div><label class="${labelClass}">Unit Alat Berat</label><input name="unit" required placeholder="Contoh: Excavator PC-200" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Nama Operator</label><input name="operator" required placeholder="Contoh: Surya Darma" class="${inputClass}" /></div>
              <div class="grid grid-cols-2 gap-3">
                <div><label class="${labelClass}">Durasi (Jam)</label><input name="hours" type="number" step="0.5" min="0.5" required value="8.0" class="${inputClass}" /></div>
                <div><label class="${labelClass}">BBM (Liter)</label><input name="fuel" type="number" min="1" required value="120" class="${inputClass}" /></div>
              </div>
              <div><label class="${labelClass}">Kondisi Unit</label><select name="condition" class="${inputClass}"><option value="Operasi">Operasi</option><option value="Cek Hidrolik">Cek Hidrolik</option><option value="Standby">Standby</option></select></div>
            `,
          },
          'attendance': {
            title: 'Tambah Absensi Personel',
            fields: `
              <div><label class="${labelClass}">Nama Personel</label><input name="name" required placeholder="Contoh: Budi Santoso" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Jabatan</label><input name="role" required placeholder="Contoh: Pelaksana Lapangan" class="${inputClass}" /></div>
              <div class="grid grid-cols-2 gap-3">
                <div><label class="${labelClass}">Jam Masuk</label><input name="time" required value="07:55 WIB" class="${inputClass}" /></div>
                <div><label class="${labelClass}">Status</label><select name="status" class="${inputClass}"><option value="Hadir">Hadir</option><option value="Terlambat">Terlambat</option><option value="Izin">Izin</option></select></div>
              </div>
            `,
          },
          'weather': {
            title: 'Tambah Report Weather',
            fields: `
              <div><label class="${labelClass}">Sesi / Rentang Waktu</label><input name="session" required placeholder="Contoh: Malam (18:00 - 22:00)" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Kondisi Cuaca</label><select name="condition" class="${inputClass}"><option value="Cerah">Cerah</option><option value="Berawan">Berawan</option><option value="Potensi Hujan Ringan">Potensi Hujan Ringan</option><option value="Hujan Deras">Hujan Deras</option></select></div>
              <div><label class="${labelClass}">Catatan Suhu, Angin &amp; Operasional</label><input name="detail" required placeholder="Contoh: Suhu 27°C • Angin 10 km/j • Aman" class="${inputClass}" /></div>
            `,
          },
          'toolbox': {
            title: 'Tambah Agenda ToolBox Meeting',
            fields: `
              <div><label class="${labelClass}">Topik K3</label><input name="topic" required placeholder="Contoh: Keselamatan Kerja di Area Galian" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Pembicara / HSE</label><input name="speaker" required placeholder="Contoh: Dian Permata (HSE Officer)" class="${inputClass}" /></div>
              <div class="grid grid-cols-2 gap-3">
                <div><label class="${labelClass}">Jumlah Peserta</label><input name="participants" required value="45 Peserta Lapangan" class="${inputClass}" /></div>
                <div><label class="${labelClass}">Status</label><select name="status" class="${inputClass}"><option value="Terjadwal">Terjadwal</option><option value="Terlaksana">Terlaksana</option></select></div>
              </div>
            `,
          },
        };

        const cfg = configs[type];
        if (!cfg) return;
        addModalTitle.textContent = cfg.title;
        modalFields.innerHTML = cfg.fields;
        addModal.classList.remove('hidden');
      }

      function closeAddModal() {
        addModal.classList.add('hidden');
        addItemForm.reset();
      }

      closeModalBtn.addEventListener('click', closeAddModal);
      cancelModalBtn.addEventListener('click', closeAddModal);
      addModal.addEventListener('click', (e) => {
        if (e.target === addModal) closeAddModal();
      });

      addItemForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(addItemForm);
        const now = new Date();
        const shortDate = new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }).format(now);
        const shortTime = new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(now).replace(/\./g, ':');

        if (activeAddType === 'daily-report') {
          appState.dailyReports.unshift({
            code: fd.get('code'),
            desc: fd.get('desc'),
            supervisor: fd.get('supervisor'),
            date: shortDate,
            status: fd.get('status'),
          });
          showToast('Daily Report baru ditambahkan');
        } else if (activeAddType === 'timesheet') {
          appState.timesheets.unshift({
            unit: fd.get('unit'),
            operator: fd.get('operator'),
            hours: parseFloat(fd.get('hours')) || 0,
            fuel: parseInt(fd.get('fuel'), 10) || 0,
            condition: fd.get('condition'),
          });
          showToast('Timesheet alat berat ditambahkan');
        } else if (activeAddType === 'attendance') {
          appState.attendances.unshift({
            name: fd.get('name'),
            role: fd.get('role'),
            time: fd.get('status') === 'Izin' ? '-' : fd.get('time'),
            status: fd.get('status'),
          });
          showToast('Data absensi berhasil ditambahkan');
        } else if (activeAddType === 'weather') {
          const cond = fd.get('condition');
          const isRain = cond.toLowerCase().includes('hujan');
          appState.weathers.push({
            session: fd.get('session'),
            condition: cond,
            detail: fd.get('detail'),
            icon: isRain ? 'cloud-rain' : cond === 'Cerah' ? 'sun' : 'cloud-sun',
            urgent: isRain,
          });
          showToast('Report Weather berhasil ditambahkan');
        } else if (activeAddType === 'toolbox') {
          appState.toolboxes.unshift({
            status: fd.get('status'),
            schedule: `${shortDate} • ${shortTime} WIB`,
            topic: fd.get('topic'),
            speaker: fd.get('speaker'),
            participants: fd.get('participants'),
          });
          showToast('Agenda ToolBox Meeting ditambahkan');
        }

        saveState();
        closeAddModal();
        switchContent(currentMenu);
      });

      // === 5. Pencarian Header ===
      searchInput.addEventListener('input', filterActiveView);
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterActiveView();
        searchInput.focus();
      });

      // === 6. Dropdown Notifikasi & Profil Admin ===
      const notifBtn = document.getElementById('notifBtn');
      const notifDropdown = document.getElementById('notifDropdown');
      const profileBtn = document.getElementById('profileBtn');
      const profileDropdown = document.getElementById('profileDropdown');

      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.add('hidden');
        notifDropdown.classList.toggle('hidden');
      });

      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.add('hidden');
        profileDropdown.classList.toggle('hidden');
      });

      document.addEventListener('click', () => {
        notifDropdown.classList.add('hidden');
        profileDropdown.classList.add('hidden');
      });

      document.querySelectorAll('.profile-action').forEach((btn) => {
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-action');
          if (action === 'dashboard' || action === 'pengaturan' || action === 'recycle') {
            switchContent(action);
          } else if (action === 'toggle-lock') {
            appState.isAdminUnlocked = !appState.isAdminUnlocked;
            saveState();
            showToast(appState.isAdminUnlocked ? 'Akses Admin dibuka' : 'Akses Admin dikunci');
            if (currentMenu === 'recycle') switchContent('recycle');
          } else if (action === 'profil') {
            showToast(`Profil ${appState.siteConfig.adminName} (${appState.siteConfig.adminRole})`);
          } else {
            appState.isLoggedIn = false;
            saveState();
            showToast('Anda telah keluar dari sesi Admin');
            updateAuthView();
          }
        });
      });

      // === 7. Helper Toast Notifikasi ===
      const toastEl = document.getElementById('toastMessage');
      let toastTimer = null;
      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.remove('hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastEl.classList.add('hidden');
        }, 2200);
      }

      // === 8. Jam & Tanggal Aktif WIB (Asia/Jakarta) ===
      const currentDateTextEl = document.getElementById('currentDateText');
      const currentTimeWIBEl = document.getElementById('currentTimeWIB');
      const dateFormatterWIB = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
      const timeFormatterWIB = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });

      let wibClockTimer = null;
      function updateWIBDateTime() {
        const now = new Date();
        if (currentDateTextEl) {
          currentDateTextEl.textContent = dateFormatterWIB.format(now);
        }
        if (currentTimeWIBEl) {
          currentTimeWIBEl.textContent = `${timeFormatterWIB.format(now).replace(/\./g, ':')} WIB`;
        }
      }

      updateWIBDateTime();
      clearInterval(wibClockTimer);
      wibClockTimer = setInterval(updateWIBDateTime, 1000);

      // Inisialisasi Tampilan Awal (Login Screen atau Dashboard jika sudah login)
      applySiteIdentity();
      updateAuthView();
    });
