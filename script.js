document.addEventListener('DOMContentLoaded', async () => {
      // === KONFIGURASI SUPABASE ===
      const SUPABASE_URL = 'https://aaiejtrbkuhorvlgmdjc.supabase.co';
      const SUPABASE_KEY = 'sb_publishable_42Z3f632Atbfo9AGbPeHQw_UmY4EHnL';
      const PDF_BUCKET = 'laporan-pdf';
      const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

      const htmlEl = document.documentElement;
      const loginScreen = document.getElementById('loginScreen');
      const closeLoginModalBtn = document.getElementById('closeLoginModalBtn');
      const openLoginBtn = document.getElementById('openLoginBtn');
      const adminActiveBadge = document.getElementById('adminActiveBadge');
      const dropdownLoginBtn = document.getElementById('dropdownLoginBtn');
      const dropdownLogoutBtn = document.getElementById('dropdownLogoutBtn');
      const adminSettingsLockIcon = document.getElementById('adminSettingsLockIcon');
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

      const appState = {
        siteConfig: {
          brandName: 'Meidiansyah',
          brandSub: 'Project Portal',
          adminName: 'Meidiansyah',
          adminRole: 'Site Administration',
          adminAvatarUrl: '',
          gdriveScriptUrl: '',
        },
        projects: [
          { id: 1, code: 'PRJ-01', name: 'Pembangunan Infrastruktur Jalan & Drainase Sektor A-B', location: 'Jawa Barat', progress: 82, status: 'Aktif' },
        ],
        activeProjectId: 'PRJ-01',
        totalEmployees: 48,
        dashboardProgress: [],
        dailyReports: [],
        timesheets: [],
        timesheetLogs: [],
        attendances: [],
        weathers: [],
        toolboxes: [],
        pdfFiles: {
          'daily-report': [],
          'timesheet': [],
          'attendance': [],
          'weather': [],
          'toolbox': [],
        },
        recycleBin: [],
        adminPin: '1234',
        isAdminUnlocked: true,
        isLoggedIn: false,
      };

      function applySiteIdentity() {
        const cfg = appState.siteConfig;
        const sbName = document.getElementById('sidebarBrandName');
        const sbSub = document.getElementById('sidebarBrandSub');
        const hdName = document.getElementById('headerUserName');
        const hdRole = document.getElementById('headerUserRole');
        const hdInit = document.getElementById('headerUserInitials');
        const hdAvatar = document.getElementById('headerUserAvatar');
        const mobName = document.getElementById('mobileDropdownName');
        const mobRole = document.getElementById('mobileDropdownRole');
        const loginTitle = document.getElementById('loginBrandTitle');

        if (sbName) sbName.textContent = cfg.brandName;
        if (sbSub) sbSub.textContent = cfg.brandSub;
        if (loginTitle) loginTitle.textContent = `${cfg.brandName}Project`;

        if (appState.isLoggedIn) {
          if (hdName) hdName.textContent = cfg.adminName;
          if (hdRole) hdRole.textContent = cfg.adminRole;
          if (mobName) mobName.textContent = cfg.adminName;
          if (mobRole) mobRole.textContent = cfg.adminRole;
          if (cfg.adminAvatarUrl && hdAvatar) {
            hdAvatar.src = cfg.adminAvatarUrl;
            hdAvatar.classList.remove('hidden');
            if (hdInit) hdInit.classList.add('hidden');
          } else {
            if (hdAvatar) hdAvatar.classList.add('hidden');
            if (hdInit) {
              hdInit.textContent = cfg.adminName.slice(0, 2).toUpperCase();
              hdInit.classList.remove('hidden');
            }
          }
        } else {
          if (hdName) hdName.textContent = 'Pengunjung';
          if (hdRole) hdRole.textContent = 'Akses Publik (Baca & Input)';
          if (hdAvatar) hdAvatar.classList.add('hidden');
          if (hdInit) {
            hdInit.textContent = 'PK';
            hdInit.classList.remove('hidden');
          }
          if (mobName) mobName.textContent = 'Pengunjung';
          if (mobRole) mobRole.textContent = 'Akses Publik';
        }
      }

      function getActivityNotifications() {
        const items = [];
        Object.keys(appState.pdfFiles || {}).forEach((modId) => {
          (appState.pdfFiles[modId] || []).forEach((f) => {
            const meta = getAttachmentMeta(f.file_name);
            items.push({
              title: `Upload ${meta.type} (${f.project_code || 'UMUM'})`,
              desc: `${f.file_name} • ${f.file_size || ''}`,
              ts: f.created_at || '',
              menu: modId,
              proj: f.project_code || '',
            });
          });
        });
        (appState.dailyReports || []).forEach((d) => {
          const fileNote = d.attachment_name ? ` • File: ${d.attachment_name}` : '';
          items.push({
            title: `Daily Report (${d.project_code || 'UMUM'})`,
            desc: `${d.code} — ${d.description}${fileNote}`,
            ts: d.created_at || '',
            menu: 'daily-report',
            proj: d.project_code || '',
          });
        });
        (appState.timesheets || []).forEach((t) => {
          items.push({
            title: `Timesheet (${t.project_code || 'UMUM'})`,
            desc: `${t.unit} — ${t.operator} (${t.company || '-'})`,
            ts: t.created_at || '',
            menu: 'timesheet',
            proj: t.project_code || '',
          });
        });
        (appState.weathers || []).forEach((w) => {
          items.push({
            title: `Report Weather (${w.project_code || 'UMUM'})`,
            desc: `${w.session_label}: ${w.condition}`,
            ts: w.created_at || '',
            menu: 'weather',
            proj: w.project_code || '',
          });
        });
        (appState.toolboxes || []).forEach((tb) => {
          items.push({
            title: `ToolBox Meeting (${tb.project_code || 'UMUM'})`,
            desc: `${tb.topic}`,
            ts: tb.created_at || '',
            menu: 'toolbox',
            proj: tb.project_code || '',
          });
        });
        (appState.attendances || []).forEach((a) => {
          items.push({
            title: `Attendance List (${a.project_code || 'UMUM'})`,
            desc: `${a.name} — ${a.company || a.role}`,
            ts: a.created_at || '',
            menu: 'attendance',
            proj: a.project_code || '',
          });
        });
        return items.filter((i) => i.ts).sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, 10);
      }

      function renderNotifications() {
        const listEl = document.getElementById('notifList');
        const dotEl = document.getElementById('notifDot');
        const badgeEl = document.getElementById('notifCountBadge');
        const items = getActivityNotifications();
        const latestTs = items.length ? String(items[0].ts) : '';
        const seenTs = localStorage.getItem('meidiansyah_notif_seen_ts') || '';
        const unreadCount = items.filter((i) => String(i.ts) > seenTs).length;

        if (dotEl) {
          if (unreadCount > 0) dotEl.classList.remove('hidden');
          else dotEl.classList.add('hidden');
        }
        if (badgeEl) {
          badgeEl.textContent = unreadCount > 0 ? `${unreadCount} Baru` : `${items.length} Aktivitas`;
        }
        if (!listEl) return;
        if (items.length === 0) {
          listEl.innerHTML = '<div class="px-4 py-4 text-center text-xs text-slate-500 dark:text-slate-400">Belum ada upload file atau laporan baru.</div>';
          return;
        }
        listEl.innerHTML = items.map((it) => `
          <button type="button" data-notif-menu="${escapeHtml(it.menu)}" data-notif-proj="${escapeHtml(it.proj)}" class="notif-item-btn w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <p class="text-xs font-semibold text-[#3B82F6] dark:text-[#38BDF8]">${escapeHtml(it.title)}</p>
            <p class="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">${escapeHtml(it.desc)}</p>
          </button>
        `).join('');
        listEl.querySelectorAll('.notif-item-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = btn.getAttribute('data-notif-proj');
            const m = btn.getAttribute('data-notif-menu');
            if (p) appState.activeProjectId = p;
            if (notifDropdown) notifDropdown.classList.add('hidden');
            if (m) switchContent(m);
          });
        });
      }

      function updateRecycleBadge() {
        if (recycleCountBadge) {
          recycleCountBadge.textContent = String(appState.recycleBin.length);
        }
      }

      async function loadAllFromSupabase() {
        if (!sb) return;
        try {
          const [cfgRes, prjRes, dashRes, drRes, tsRes, attRes, wRes, tbRes, pdfRes, tsLogRes] = await Promise.all([
            sb.from('site_config').select('*').eq('id', 1).maybeSingle(),
            sb.from('projects').select('*').order('id', { ascending: false }),
            sb.from('dashboard_progress').select('*').order('id', { ascending: false }),
            sb.from('daily_reports').select('*').order('id', { ascending: false }),
            sb.from('timesheets').select('*').order('id', { ascending: false }),
            sb.from('attendances').select('*').order('id', { ascending: false }),
            sb.from('weathers').select('*').order('id', { ascending: true }),
            sb.from('toolboxes').select('*').order('id', { ascending: false }),
            sb.from('pdf_files').select('*').order('id', { ascending: false }),
            sb.from('timesheet_logs').select('*').order('id', { ascending: false }),
          ]);

          if (cfgRes.error) {
            showToast('Jalankan supabase-setup.sql di SQL Editor Supabase terlebih dahulu');
            return;
          }

          if (cfgRes.data) {
            appState.siteConfig.brandName = cfgRes.data.brand_name;
            appState.siteConfig.brandSub = cfgRes.data.brand_sub;
            appState.siteConfig.adminName = cfgRes.data.admin_name;
            appState.siteConfig.adminRole = cfgRes.data.admin_role;
            appState.siteConfig.adminAvatarUrl = cfgRes.data.admin_avatar_url || '';
            appState.siteConfig.gdriveScriptUrl = cfgRes.data.gdrive_script_url || '';
            appState.activeProjectId = cfgRes.data.active_project_id;
            appState.totalEmployees = cfgRes.data.total_employees;
            appState.adminPin = cfgRes.data.admin_pin;
          }

          if (prjRes.data && prjRes.data.length) appState.projects = prjRes.data;
          if (dashRes.data) appState.dashboardProgress = dashRes.data;
          if (drRes.data) appState.dailyReports = drRes.data;
          if (tsRes.data) appState.timesheets = tsRes.data;
          if (attRes.data) appState.attendances = attRes.data;
          if (wRes.data) appState.weathers = wRes.data;
          if (tbRes.data) appState.toolboxes = tbRes.data;
          if (tsLogRes && tsLogRes.data) appState.timesheetLogs = tsLogRes.data;

          appState.pdfFiles = { 'daily-report': [], 'timesheet': [], 'attendance': [], 'weather': [], 'toolbox': [] };
          if (pdfRes.data) {
            pdfRes.data.forEach((f) => {
              if (!appState.pdfFiles[f.module_id]) appState.pdfFiles[f.module_id] = [];
              appState.pdfFiles[f.module_id].push(f);
            });
          }

          if (appState.isLoggedIn) {
            const rbRes = await sb.from('recycle_bin').select('*').order('id', { ascending: false });
            appState.recycleBin = rbRes.data || [];
          } else {
            appState.recycleBin = [];
          }
          renderNotifications();
        } catch (err) {
          showToast('Gagal memuat data dari Supabase');
        }
      }

      let currentMenu = 'dashboard';
      let activeUploadModule = null;
      let pendingAdminMenu = null;

      // === 0B. Sistem Modal Login Admin (Supabase Auth) ===
      const loginForm = document.getElementById('loginForm');
      const loginUsername = document.getElementById('loginUsername');
      const loginPassword = document.getElementById('loginPassword');
      const loginErrorBox = document.getElementById('loginErrorBox');
      const loginSubtitleText = document.getElementById('loginSubtitleText');

      function openLoginModal(reasonMsg) {
        if (reasonMsg && loginSubtitleText) {
          loginSubtitleText.textContent = reasonMsg;
        } else if (loginSubtitleText) {
          loginSubtitleText.textContent = 'Login Admin untuk Hapus File & Kontrol Penuh Website';
        }
        loginErrorBox.classList.add('hidden');
        loginScreen.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }

      function closeLoginModal() {
        loginScreen.classList.add('hidden');
        pendingAdminMenu = null;
      }

      function updateAuthView() {
        if (appState.isLoggedIn) {
          if (openLoginBtn) openLoginBtn.classList.add('hidden');
          if (adminActiveBadge) {
            adminActiveBadge.classList.remove('hidden');
            adminActiveBadge.classList.add('md:inline-flex');
          }
          if (dropdownLoginBtn) dropdownLoginBtn.classList.add('hidden');
          if (dropdownLogoutBtn) dropdownLogoutBtn.classList.remove('hidden');
          if (adminSettingsLockIcon) adminSettingsLockIcon.classList.add('hidden');
        } else {
          if (openLoginBtn) openLoginBtn.classList.remove('hidden');
          if (adminActiveBadge) {
            adminActiveBadge.classList.add('hidden');
            adminActiveBadge.classList.remove('md:inline-flex');
          }
          if (dropdownLoginBtn) dropdownLoginBtn.classList.remove('hidden');
          if (dropdownLogoutBtn) dropdownLogoutBtn.classList.add('hidden');
          if (adminSettingsLockIcon) adminSettingsLockIcon.classList.remove('hidden');
        }
        applySiteIdentity();
        switchContent(currentMenu);
      }

      if (openLoginBtn) openLoginBtn.addEventListener('click', () => openLoginModal());
      if (closeLoginModalBtn) closeLoginModalBtn.addEventListener('click', closeLoginModal);
      loginScreen.addEventListener('click', (e) => {
        if (e.target === loginScreen) closeLoginModal();
      });

      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!sb) return;
        const email = loginUsername.value.trim();
        const password = loginPassword.value;
        const { error } = await sb.auth.signInWithPassword({ email, password });

        if (error) {
          loginErrorBox.textContent = error.message || 'Email atau password Admin salah.';
          loginErrorBox.classList.remove('hidden');
          return;
        }

        loginErrorBox.classList.add('hidden');
        appState.isLoggedIn = true;
        appState.isAdminUnlocked = true;
        if (pendingAdminMenu) {
          currentMenu = pendingAdminMenu;
          pendingAdminMenu = null;
        }
        loginForm.reset();
        loginScreen.classList.add('hidden');
        await loadAllFromSupabase();
        showToast(`Selamat datang Admin, ${appState.siteConfig.adminName}`);
        updateAuthView();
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
        if (window.lucide) lucide.createIcons();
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
          // Abaikan
        }
      }

      themeToggleBtn.addEventListener('click', toggleTheme);
      loginThemeBtn.addEventListener('click', toggleTheme);

      // === 2. Sidebar Responsif ===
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
        'dashboard': { title: 'Dashboard Overview', subtitle: 'Pantau ringkasan operasional dan progres laporan lapangan MeidiansyahProject.' },
        'project-detail': { title: 'Rincian Operasional Project', subtitle: 'Daily Report, ToolBox Meeting, Timesheet, Attendance List & Report Weather khusus project terpilih.' },
        'daily-report': { title: 'Daily Report', subtitle: 'Arsip dan pemantauan laporan harian pekerjaan proyek di lapangan.' },
        'timesheet': { title: 'Timesheet Heavy Equipment', subtitle: 'Catatan jam kerja, operator, dan konsumsi BBM alat berat.' },
        'attendance': { title: 'Attendance List', subtitle: 'Daftar kehadiran harian tim proyek dan petugas K3.' },
        'weather': { title: 'Report Weather', subtitle: 'Pemantauan kondisi cuaca area proyek untuk keselamatan kerja.' },
        'toolbox': { title: 'ToolBox Meeting', subtitle: 'Jadwal dan dokumentasi briefing keselamatan kerja (K3).' },
        'recycle': { title: 'Recycle Bin (Khusus Admin)', subtitle: 'Arsip item dan dokumen PDF yang telah dihapus. Hanya dapat diakses oleh Admin.' },
        'pengaturan': { title: 'Kelola Website & Kontrol Penuh Admin', subtitle: 'Tambahkan project, atur jumlah karyawan, ubah identitas website, dan keamanan admin.' },
      };

      const moduleLabels = {
        dashboard_progress: 'Dashboard Progress',
        daily_reports: 'Daily Report',
        timesheets: 'Timesheet Heavy Equipment',
        attendances: 'Attendance List',
        weathers: 'Report Weather',
        toolboxes: 'ToolBox Meeting',
        projects: 'Project Website',
        pdf_files: 'Lampiran File',
      };

      let activeStatus = 'Semua';
      let activeDateFilter = 'all';
      let activeTimesheetCompany = 'Semua';
      let activeAttendanceCompany = 'Semua';
      let activeDetailTab = 'daily-report';

      function getActiveProject() {
        return appState.projects.find((p) => p.code === appState.activeProjectId) || appState.projects[0] || { code: 'PRJ-01', name: 'Project Utama', location: '-', progress: 0 };
      }

      function filterByProject(items) {
        const code = (getActiveProject() && getActiveProject().code) || appState.activeProjectId || 'PRJ-01';
        return (items || []).filter((item) => (item.project_code || 'PRJ-01') === code);
      }

      function populateProjectSwitcher(selectEl) {
        if (!selectEl) return;
        const activeCode = (getActiveProject() && getActiveProject().code) || appState.activeProjectId;
        selectEl.innerHTML = appState.projects.map((p) => `
          <option value="${escapeHtml(p.code)}" ${p.code === activeCode ? 'selected' : ''}>${escapeHtml(p.code)} — ${escapeHtml(p.name)}</option>
        `).join('');
      }

      function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = String(text ?? '');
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
        if (status === 'Gagal') {
          return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400"><span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>${escapeHtml(status)}</span>`;
        }
        if (status === 'Berhasil' || status === 'Selesai' || status === 'Operasi' || status === 'Hadir' || status === 'Terlaksana' || status === 'Aktif') {
          return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>${escapeHtml(status)}</span>`;
        }
        if (status === 'Pending' || status === 'Maintenance/Perbaikan' || status === 'Cek Hidrolik' || status === 'Izin' || status === 'Terlambat') {
          return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F97316]/15 text-[#F97316] dark:bg-[#FB923C]/15 dark:text-[#FB923C]"><span class="w-1.5 h-1.5 rounded-full bg-[#F97316] dark:bg-[#FB923C]"></span>${escapeHtml(status)}</span>`;
        }
        return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#3B82F6]/15 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]"><span class="w-1.5 h-1.5 rounded-full bg-[#3B82F6] dark:bg-[#38BDF8]"></span>${escapeHtml(status)}</span>`;
      }

      function editBtnHtml(tableName, rowId) {
        const lockIcon = appState.isLoggedIn ? '' : '<i data-lucide="lock" class="w-3 h-3 opacity-70"></i>';
        return `
          <button type="button" data-edit-table="${escapeHtml(tableName)}" data-row-id="${escapeHtml(rowId)}" class="edit-item-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#3B82F6] dark:text-[#38BDF8] bg-[#3B82F6]/10 dark:bg-[#38BDF8]/15 hover:opacity-80 transition-opacity mr-1">
            <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Edit ${lockIcon}
          </button>
        `;
      }

      function formatDurationWIB(startIso, endIso) {
        const s = startIso ? new Date(startIso).getTime() : NaN;
        const e = endIso ? new Date(endIso).getTime() : Date.now();
        if (Number.isNaN(s) || e <= s) return '< 1 menit';
        const mins = Math.floor((e - s) / 60000);
        const days = Math.floor(mins / 1440);
        const hrs = Math.floor((mins % 1440) / 60);
        const remMins = mins % 60;
        const parts = [];
        if (days > 0) parts.push(`${days} hari`);
        if (hrs > 0) parts.push(`${hrs} jam`);
        if (remMins > 0 || parts.length === 0) parts.push(`${remMins} menit`);
        return parts.join(' ');
      }

      function formatDateTimeWIB(isoStr) {
        if (!isoStr) return '-';
        try {
          return new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date(isoStr)) + ' WIB';
        } catch (_e) {
          return String(isoStr);
        }
      }

      const dashboardCharts = { equip: null, att: null };

      function renderDashboardCharts() {
        if (typeof window.Chart === 'undefined') return;
        const isDark = document.documentElement.classList.contains('dark');
        const textColor = isDark ? '#CBD5E1' : '#475569';
        const gridColor = isDark ? 'rgba(148, 163, 184, 0.15)' : 'rgba(148, 163, 184, 0.25)';

        const eqCanvas = document.getElementById('dashEquipmentChart');
        if (eqCanvas) {
          if (dashboardCharts.equip) dashboardCharts.equip.destroy();
          const projTs = filterByProject(appState.timesheets).slice(0, 6);
          const labels = projTs.length ? projTs.map((t) => t.unit) : ['Belum ada data'];
          const hoursData = projTs.length ? projTs.map((t) => Number(t.hours || 0)) : [0];
          const fuelData = projTs.length ? projTs.map((t) => Number(t.fuel || 0)) : [0];
          dashboardCharts.equip = new window.Chart(eqCanvas, {
            type: 'bar',
            data: {
              labels,
              datasets: [
                { label: 'Durasi (Jam)', data: hoursData, backgroundColor: '#3B82F6', borderRadius: 6, yAxisID: 'y' },
                { label: 'BBM (Liter)', data: fuelData, backgroundColor: '#F97316', borderRadius: 6, yAxisID: 'y1' },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { labels: { color: textColor, boxWidth: 12, font: { size: 11 } } } },
              scales: {
                x: { ticks: { color: textColor, font: { size: 11 } }, grid: { display: false } },
                y: { position: 'left', ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
                y1: { position: 'right', ticks: { color: textColor, font: { size: 11 } }, grid: { drawOnChartArea: false } },
              },
            },
          });
        }

        const attCanvas = document.getElementById('dashAttendanceChart');
        if (attCanvas) {
          if (dashboardCharts.att) dashboardCharts.att.destroy();
          const projAtt = filterByProject(appState.attendances);
          const hadir = projAtt.filter((a) => a.status === 'Hadir').length;
          const terlambat = projAtt.filter((a) => a.status === 'Terlambat').length;
          const izin = projAtt.filter((a) => a.status === 'Izin').length;
          const hasAny = hadir + terlambat + izin > 0;
          dashboardCharts.att = new window.Chart(attCanvas, {
            type: 'doughnut',
            data: {
              labels: hasAny ? ['Hadir', 'Terlambat', 'Izin'] : ['Belum ada data'],
              datasets: [{
                data: hasAny ? [hadir, terlambat, izin] : [1],
                backgroundColor: hasAny ? ['#10B981', '#F59E0B', '#F97316'] : [isDark ? '#334155' : '#E2E8F0'],
                borderWidth: 0,
              }],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              cutout: '64%',
              plugins: { legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12, font: { size: 11 } } } },
            },
          });
        }
      }

      function deleteBtnHtml(tableName, rowId) {
        const lockBadge = appState.isLoggedIn ? '' : '<i data-lucide="lock" class="w-3 h-3 opacity-75"></i>';
        return `
          <button
            type="button"
            data-delete-table="${escapeHtml(tableName)}"
            data-row-id="${escapeHtml(rowId)}"
            class="delete-item-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#F97316] dark:text-[#FB923C] bg-[#F97316]/10 hover:bg-[#F97316]/20 dark:bg-[#FB923C]/10 dark:hover:bg-[#FB923C]/20 transition-colors"
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Hapus</span>
            ${lockBadge}
          </button>
        `;
      }

      function sortAttendancesByCompany(items) {
        return [...(items || [])].sort((a, b) => {
          const compA = String(a.company || '-').trim().toLowerCase();
          const compB = String(b.company || '-').trim().toLowerCase();
          const cmp = compA.localeCompare(compB, 'id');
          if (cmp !== 0) return cmp;
          return String(a.name || '').trim().toLowerCase().localeCompare(String(b.name || '').trim().toLowerCase(), 'id');
        });
      }

      function populateCompanyFilter(selectEl, items, currentVal) {
        if (!selectEl) return 'Semua';
        const companies = Array.from(new Set((items || []).map((i) => String(i.company || '-').trim() || '-'))).sort((a, b) => a.localeCompare(b, 'id'));
        const nextVal = companies.includes(currentVal) ? currentVal : 'Semua';
        selectEl.innerHTML = `<option value="Semua">Semua Perusahaan</option>` + companies.map((c) => `<option value="${escapeHtml(c)}" ${c === nextVal ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
        return nextVal;
      }

      function filterByCompany(items, selectedCompany) {
        if (!selectedCompany || selectedCompany === 'Semua') return items || [];
        return (items || []).filter((i) => (String(i.company || '-').trim() || '-') === selectedCompany);
      }

      function filterByDateRange(items) {
        if (activeDateFilter === 'all') return items || [];
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const startOfWeek = startOfToday - (now.getDay() * 86400000);
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        return (items || []).filter((item) => {
          const dt = item.created_at ? new Date(item.created_at).getTime() : NaN;
          if (Number.isNaN(dt)) return true;
          if (activeDateFilter === 'today') return dt >= startOfToday;
          if (activeDateFilter === 'week') return dt >= startOfWeek;
          if (activeDateFilter === 'month') return dt >= startOfMonth;
          return true;
        });
      }

      function exportCsvFile(filename, headers, rows) {
        const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const lines = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))];
        const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
      }

      function extractDriveIdClient(url) {
        const m = String(url || '').match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        return m && m[1] ? m[1] : '';
      }

      function openFilePreviewModal(url, name) {
        const modal = document.getElementById('filePreviewModal');
        const titleEl = document.getElementById('previewModalTitle');
        const metaEl = document.getElementById('previewModalMeta');
        const extBtn = document.getElementById('previewModalExternalBtn');
        const bodyEl = document.getElementById('previewModalBody');
        if (!modal || !bodyEl) {
          window.open(url, '_blank', 'noopener,noreferrer');
          return;
        }
        const meta = getAttachmentMeta(name || url);
        if (titleEl) titleEl.textContent = name || meta.btnText;
        if (metaEl) metaEl.textContent = `${meta.type} • Pratinjau Langsung`;
        if (extBtn) extBtn.href = url;

        const driveId = extractDriveIdClient(url);
        if (meta.isImage) {
          const imgSrc = driveId ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200` : url;
          bodyEl.innerHTML = `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(name || 'Foto')}" class="max-w-full max-h-full rounded-xl object-contain shadow-sm" />`;
        } else if (driveId) {
          bodyEl.innerHTML = `<iframe src="https://drive.google.com/file/d/${escapeHtml(driveId)}/preview" class="w-full h-full rounded-xl border-0 bg-white" allow="autoplay"></iframe>`;
        } else if (meta.type === 'PDF') {
          bodyEl.innerHTML = `<iframe src="${escapeHtml(url)}" class="w-full h-full rounded-xl border-0 bg-white"></iframe>`;
        } else {
          bodyEl.innerHTML = `
            <div class="text-center p-6 space-y-3">
              <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">File ${escapeHtml(meta.type)} siap diunduh.</p>
              <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#3B82F6] text-white">Buka / Unduh File</a>
            </div>`;
        }
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }

      function summarizeRow(tableName, row) {
        if (tableName === 'dashboard_progress') return `${row.daily_title} (${row.code})`;
        if (tableName === 'daily_reports') return `${row.description} (${row.code})`;
        if (tableName === 'timesheets') return `${row.unit} — ${row.operator}`;
        if (tableName === 'attendances') return `${row.name} — ${row.company || row.role}`;
        if (tableName === 'weathers') return `${row.session_label}: ${row.condition}`;
        if (tableName === 'toolboxes') return `${row.topic} (${row.schedule_label})`;
        if (tableName === 'projects') return `${row.name} (${row.code})`;
        if (tableName === 'pdf_files') return `${row.file_name} (${row.file_size})`;
        return 'Item Terhapus';
      }

      function resolvePreviewImgUrl(url) {
        const m = String(url || '').match(/drive\.google\.com\/file\/d\/([^/]+)/);
        if (m && m[1]) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w400`;
        return url;
      }

      function fileToBase64(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const res = String(reader.result || '');
            const idx = res.indexOf(',');
            resolve(idx >= 0 ? res.slice(idx + 1) : res);
          };
          reader.onerror = () => reject(new Error('Gagal membaca file'));
          reader.readAsDataURL(file);
        });
      }

      function getAttachmentMeta(fileName) {
        const lower = String(fileName || '').toLowerCase();
        if (/\.(jpg|jpeg|png|webp|gif)$/.test(lower)) {
          return { type: 'Foto', icon: 'image', badgeCls: 'bg-purple-500/15 text-purple-700 dark:text-purple-300', btnText: 'Lihat Foto', isImage: true };
        }
        if (/\.(xlsx|xls|csv)$/.test(lower)) {
          return { type: 'Excel', icon: 'file-spreadsheet', badgeCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400', btnText: 'Download Excel', isImage: false };
        }
        if (/\.(doc|docx)$/.test(lower)) {
          return { type: 'Word', icon: 'file-text', badgeCls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300', btnText: 'Download Word', isImage: false };
        }
        return { type: 'PDF', icon: 'file-text', badgeCls: 'bg-[#F97316]/15 text-[#F97316] dark:text-[#FB923C]', btnText: 'Lihat PDF', isImage: false };
      }

      function renderInlineFileCell(url, name) {
        if (!url) {
          return '<span class="text-xs text-slate-400">Tidak ada file</span>';
        }
        const meta = getAttachmentMeta(name || url);
        const iconPart = meta.isImage
          ? `<img src="${escapeHtml(resolvePreviewImgUrl(url))}" alt="${escapeHtml(name || 'Foto')}" class="w-6 h-6 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0" />`
          : `<i data-lucide="${meta.icon}" class="w-3.5 h-3.5 shrink-0"></i>`;
        return `
          <button type="button" data-preview-url="${escapeHtml(url)}" data-preview-name="${escapeHtml(name || meta.type)}" title="Klik untuk pratinjau ${escapeHtml(name || meta.type)}" class="preview-file-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${meta.badgeCls} hover:opacity-85 transition-opacity max-w-[210px] cursor-pointer">
            ${iconPart}
            <span class="truncate">${escapeHtml(name || meta.btnText)}</span>
          </button>
        `;
      }

      function renderPdfAttachments(menuId) {
        const container = mainContent.querySelector('.pdf-attachments-container');
        if (!container) return;
        const files = filterByProject(appState.pdfFiles[menuId] || []);
        if (files.length === 0) {
          container.innerHTML = '';
          return;
        }
        const lockBadge = appState.isLoggedIn ? '' : '<i data-lucide="lock" class="w-3 h-3 opacity-75"></i>';
        container.innerHTML = `
          <div class="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-xs p-5 space-y-3">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <i data-lucide="paperclip" class="w-4 h-4 text-[#3B82F6] dark:text-[#38BDF8]"></i>
              Lampiran File (${files.length})
            </h3>
            <div class="divide-y divide-slate-100 dark:divide-slate-700/60">
              ${files.map((file) => {
                const meta = getAttachmentMeta(file.file_name);
                const thumb = meta.isImage
                  ? `<img src="${escapeHtml(resolvePreviewImgUrl(file.public_url))}" alt="${escapeHtml(file.file_name)}" class="w-11 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0" />`
                  : `<div class="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0"><i data-lucide="${meta.icon}" class="w-5 h-5 text-slate-600 dark:text-slate-300"></i></div>`;
                return `
                  <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      ${thumb}
                      <div class="min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${meta.badgeCls}">${meta.type}</span>
                          <p class="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">${escapeHtml(file.file_name)}</p>
                        </div>
                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(file.file_size)} • Diunggah ${escapeHtml(file.uploaded_at)}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <button type="button" data-preview-url="${escapeHtml(file.public_url)}" data-preview-name="${escapeHtml(file.file_name)}" class="preview-file-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#3B82F6]/10 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] hover:opacity-80">
                        <i data-lucide="eye" class="w-3.5 h-3.5"></i> Pratinjau
                      </button>
                      <button type="button" data-delete-pdf-id="${escapeHtml(file.id)}" class="delete-pdf-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#F97316] dark:text-[#FB923C] bg-[#F97316]/10 hover:bg-[#F97316]/20 transition-colors">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Hapus ${lockBadge}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      function renderAdminProjectsList() {
        const listEl = document.getElementById('adminProjectList');
        if (!listEl) return;
        listEl.innerHTML = appState.projects.map((prj) => {
          const isActive = prj.code === appState.activeProjectId;
          return `
            <div class="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${isActive ? 'bg-[#3B82F6]/5 dark:bg-[#38BDF8]/5' : ''}">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono text-xs font-bold text-[#3B82F6] dark:text-[#38BDF8]">${escapeHtml(prj.code)}</span>
                  <span class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(prj.name)}</span>
                  ${isActive ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">Aktif di Dashboard</span>' : ''}
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Lokasi: ${escapeHtml(prj.location)}</p>
              </div>
              <div class="flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" data-open-project="${escapeHtml(prj.code)}" class="open-project-detail-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:opacity-80">Buka Rincian</button>
                <button type="button" data-edit-project-id="${escapeHtml(prj.id)}" class="edit-project-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:opacity-80">Ubah Kode</button>
                ${!isActive ? `<button type="button" data-activate-project="${escapeHtml(prj.code)}" class="activate-project-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3B82F6]/10 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] hover:opacity-80">Jadikan Aktif</button>` : ''}
                ${appState.projects.length > 1 ? deleteBtnHtml('projects', prj.id) : ''}
              </div>
            </div>
          `;
        }).join('');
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
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Masukkan PIN Admin untuk mengakses arsip terhapus.</p>
              </div>
              <form id="unlockRecycleForm" class="space-y-3">
                <input id="unlockPinInput" type="password" required placeholder="Masukkan PIN Admin..." class="w-full px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-sm text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-[#3B82F6] dark:focus:ring-[#38BDF8]" />
                <button type="submit" class="w-full py-2.5 rounded-xl text-xs font-semibold bg-[#3B82F6] dark:bg-[#38BDF8] text-white dark:text-slate-900 hover:opacity-90 transition-opacity">Buka Folder Recycle Bin</button>
              </form>
            </div>
          `;
          return;
        }

        container.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> Akses Admin Terverifikasi (${escapeHtml(appState.siteConfig.adminName)})
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="lockRecycleBtn" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <i data-lucide="lock" class="w-3.5 h-3.5"></i> Kunci Folder
              </button>
              ${appState.recycleBin.length > 0 ? `<button type="button" id="emptyRecycleBtn" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F97316] dark:bg-[#FB923C] text-white dark:text-slate-900 hover:opacity-90 transition-opacity"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Kosongkan Recycle Bin</button>` : ''}
            </div>
          </div>

          <div class="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-xs overflow-hidden">
            ${appState.recycleBin.length === 0 ? `
              <div class="py-12 px-5 text-center">
                <i data-lucide="trash-2" class="w-9 h-9 mx-auto text-slate-400 mb-2"></i>
                <p class="text-sm font-medium text-slate-700 dark:text-slate-300">Folder Recycle Bin masih kosong</p>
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
                    ${appState.recycleBin.map((entry) => `
                      <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                        <td class="py-4 px-5 whitespace-nowrap"><span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#3B82F6]/10 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">${escapeHtml(entry.module_label)}</span></td>
                        <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(entry.summary)}</td>
                        <td class="py-4 px-5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">${escapeHtml(entry.deleted_at)}</td>
                        <td class="py-4 px-5 text-right whitespace-nowrap space-x-1.5">
                          <button type="button" data-restore-id="${escapeHtml(entry.id)}" class="restore-recycle-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors">
                            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Pulihkan
                          </button>
                          <button type="button" data-purge-id="${escapeHtml(entry.id)}" class="purge-recycle-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#F97316] dark:text-[#FB923C] bg-[#F97316]/10 hover:bg-[#F97316]/20 transition-colors">
                            <i data-lucide="x" class="w-3.5 h-3.5"></i> Hapus Permanen
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
                <div class="empty-state hidden py-10 px-5 text-center"><p class="text-sm font-medium text-slate-600 dark:text-slate-300">Tidak ada item terhapus yang cocok.</p></div>
              </div>
            `}
          </div>
        `;
      }

      function renderProjectDetailTab(tabId) {
        activeDetailTab = tabId || 'daily-report';
        const activeProject = getActiveProject();
        const tabContainer = document.getElementById('projectDetailTabContent');
        if (!tabContainer) return;

        document.querySelectorAll('.detail-tab-btn').forEach((btn) => {
          const isOn = btn.getAttribute('data-detail-tab') === activeDetailTab;
          btn.className = isOn
            ? 'detail-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3B82F6] text-white'
            : 'detail-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
        });

        let rowsHtml = '';
        if (activeDetailTab === 'daily-report') {
          const items = filterByProject(appState.dailyReports);
          rowsHtml = items.length ? `<div class="divide-y divide-slate-100 dark:divide-slate-700/60">${items.map((r) => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div><p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(r.code)} — ${escapeHtml(r.description)}</p><p class="text-xs text-slate-500">${escapeHtml(r.date_label)}</p></div>
              <div class="flex flex-wrap items-center gap-2">${renderInlineFileCell(r.attachment_url, r.attachment_name)}${statusBadgeHtml(r.status)}</div>
            </div>`).join('')}</div>` : '';
        } else if (activeDetailTab === 'toolbox') {
          const items = filterByProject(appState.toolboxes);
          rowsHtml = items.length ? `<div class="divide-y divide-slate-100 dark:divide-slate-700/60">${items.map((r) => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div><p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(r.topic)}</p><p class="text-xs text-slate-500">${escapeHtml(r.speaker)} • ${escapeHtml(r.participants)} • ${escapeHtml(r.schedule_label)}</p></div>
              ${statusBadgeHtml(r.status)}
            </div>`).join('')}</div>` : '';
        } else if (activeDetailTab === 'timesheet') {
          const items = filterByProject(appState.timesheets);
          rowsHtml = items.length ? `<div class="divide-y divide-slate-100 dark:divide-slate-700/60">${items.map((r) => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div><p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(r.unit)} (${escapeHtml(r.operator)})</p><p class="text-xs text-slate-500">Perusahaan: <strong>${escapeHtml(r.company || '-')}</strong> • ${escapeHtml(r.hours)} Jam • BBM ${escapeHtml(r.fuel)} L</p></div>
              ${statusBadgeHtml(r.condition)}
            </div>`).join('')}</div>` : '';
        } else if (activeDetailTab === 'attendance') {
          const items = sortAttendancesByCompany(filterByProject(appState.attendances));
          rowsHtml = items.length ? `<div class="divide-y divide-slate-100 dark:divide-slate-700/60">${items.map((r) => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div><p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(r.name)}</p><p class="text-xs text-slate-500">${escapeHtml(r.role)} • Perusahaan: <strong>${escapeHtml(r.company || '-')}</strong></p></div>
              ${statusBadgeHtml(r.status)}
            </div>`).join('')}</div>` : '';
        } else if (activeDetailTab === 'weather') {
          const items = filterByProject(appState.weathers);
          rowsHtml = items.length ? `<div class="divide-y divide-slate-100 dark:divide-slate-700/60">${items.map((r) => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div><p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(r.session_label)} — ${escapeHtml(r.condition)}</p><p class="text-xs text-slate-500">${escapeHtml(r.detail)}</p></div>
            </div>`).join('')}</div>` : '';
        }

        const pdfs = filterByProject(appState.pdfFiles[activeDetailTab] || []);
        const pdfNote = pdfs.length ? `<p class="mt-3 text-xs text-[#3B82F6] dark:text-[#38BDF8] font-medium">${pdfs.length} dokumen PDF terlampir di modul ini untuk ${escapeHtml(activeProject.code)}.</p>` : '';

        tabContainer.innerHTML = rowsHtml
          ? rowsHtml + pdfNote
          : `<div class="py-8 text-center"><p class="text-sm text-slate-500 dark:text-slate-400">Belum ada data di modul ini untuk <strong>${escapeHtml(activeProject.name)}</strong> (${escapeHtml(activeProject.code)}). Klik <strong>Kelola / Input di Halaman Modul</strong> untuk mulai mengisi.</p></div>`;
      }

      function renderActiveModuleData(menuId) {
        if (menuId === 'dashboard') {
          const activeProject = getActiveProject();
          const prjCode = document.getElementById('activeProjectCodeBadge');
          const prjName = document.getElementById('activeProjectName');
          const prjMeta = document.getElementById('activeProjectMeta');
          const empCountEl = document.getElementById('dashboardEmployeeCount');
          populateProjectSwitcher(document.getElementById('dashboardProjectSwitcher'));

          if (activeProject) {
            if (prjCode) prjCode.textContent = activeProject.code;
            if (prjName) prjName.textContent = activeProject.name;
            if (prjMeta) prjMeta.textContent = `Lokasi: ${activeProject.location} • Klik untuk buka rincian Daily Report, TBM, Timesheet, Absensi & Cuaca`;
          }
          if (empCountEl) empCountEl.textContent = `${appState.totalEmployees} Personel`;

          const prjGrid = document.getElementById('dashboardProjectsGrid');
          if (prjGrid) {
            prjGrid.innerHTML = appState.projects.map((p) => {
              const isAct = activeProject && p.code === activeProject.code;
              const drCnt = appState.dailyReports.filter((d) => (d.project_code || 'PRJ-01') === p.code).length;
              return `
                <button type="button" data-card-project="${escapeHtml(p.code)}" class="dashboard-project-card text-left bg-white dark:bg-[#1E293B] rounded-2xl p-4 border ${isAct ? 'border-[#3B82F6] dark:border-[#38BDF8] ring-1 ring-[#3B82F6]/30' : 'border-slate-200/80 dark:border-slate-700/70 hover:border-[#3B82F6]'} shadow-xs transition-all">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-[#3B82F6]/10 text-[#3B82F6] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">${escapeHtml(p.code)}</span>
                    ${isAct ? '<span class="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Aktif</span>' : '<i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-slate-400"></i>'}
                  </div>
                  <p class="text-sm font-bold text-slate-900 dark:text-white mt-2.5 line-clamp-1">${escapeHtml(p.name)}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Lokasi: ${escapeHtml(p.location)} • ${drCnt} Laporan</p>
                </button>
              `;
            }).join('');
          }

          const projTsDash = filterByProject(appState.timesheets);
          const maintUnits = projTsDash.filter((t) => t.condition === 'Maintenance/Perbaikan' || t.condition === 'Cek Hidrolik');
          const mCountEl = document.getElementById('dashMaintenanceCount');
          const mDetailEl = document.getElementById('dashMaintenanceDetail');
          const mIconWrap = document.getElementById('dashMaintenanceIconWrap');
          if (mCountEl) {
            mCountEl.textContent = `${maintUnits.length} Unit`;
            mCountEl.className = maintUnits.length > 0
              ? 'text-xl sm:text-2xl font-bold text-[#F97316] dark:text-[#FB923C] mt-1.5'
              : 'text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1.5';
          }
          if (mDetailEl) {
            mDetailEl.textContent = maintUnits.length > 0
              ? maintUnits.map((u) => u.unit).join(', ')
              : 'Semua unit dalam kondisi operasi normal';
          }
          if (mIconWrap) {
            mIconWrap.className = maintUnits.length > 0
              ? 'w-10 h-10 rounded-xl bg-[#F97316]/15 text-[#F97316] dark:text-[#FB923C] flex items-center justify-center shrink-0'
              : 'w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0';
          }

          renderDashboardCharts();
          const feedEl = document.getElementById('dashboardRecentFeed');
          if (feedEl) {
            const recentItems = [
              ...appState.dailyReports.map((d) => ({ mod: 'Daily Report', code: d.project_code || '-', title: `${d.code} — ${d.description}`, sub: d.date_label || '', ts: d.created_at || '', url: d.attachment_url, name: d.attachment_name })),
              ...appState.toolboxes.map((t) => ({ mod: 'ToolBox Meeting', code: t.project_code || '-', title: t.topic, sub: t.schedule_label || '', ts: t.created_at || '', url: '', name: '' })),
              ...appState.timesheets.map((t) => ({ mod: 'Timesheet', code: t.project_code || '-', title: `${t.unit} (${t.operator})`, sub: `${t.hours} Jam`, ts: t.created_at || '', url: '', name: '' })),
            ].sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, 5);
            feedEl.innerHTML = recentItems.length ? recentItems.map((it) => `
              <div class="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${escapeHtml(it.mod)}</span>
                    <span class="font-mono text-[11px] font-bold text-[#3B82F6] dark:text-[#38BDF8]">${escapeHtml(it.code)}</span>
                  </div>
                  <p class="text-sm font-medium text-slate-900 dark:text-white mt-1 truncate">${escapeHtml(it.title)}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(it.sub)}</p>
                </div>
                ${it.url ? `<div class="shrink-0">${renderInlineFileCell(it.url, it.name)}</div>` : ''}
              </div>
            `).join('') : '<p class="py-5 text-xs text-slate-500 dark:text-slate-400 text-center">Belum ada aktivitas terbaru.</p>';
          }

          const projDaily = filterByProject(appState.dailyReports);
          const projToolbox = filterByProject(appState.toolboxes);
          const projDash = filterByProject(appState.dashboardProgress);

          const statDaily = document.getElementById('statDailyCount');
          const statToolbox = document.getElementById('statToolboxCount');
          if (statDaily) statDaily.textContent = String(projDaily.length);
          if (statToolbox) statToolbox.textContent = String(projToolbox.length);

          const reportBody = document.getElementById('reportTableBody');
          if (reportBody) {
            reportBody.innerHTML = projDash.map((item) => `
              <tr class="searchable-row report-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors" data-status="${escapeHtml(item.status)}">
                <td class="py-4 px-5">
                  <p class="font-medium text-slate-900 dark:text-white">${escapeHtml(item.daily_title)}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Daily Report ${escapeHtml(item.code)}</p>
                </td>
                <td class="py-4 px-5 text-slate-700 dark:text-slate-300">
                  <span class="font-medium">${escapeHtml(item.unit)}</span>
                  <span class="block text-xs text-slate-500 dark:text-slate-400">${escapeHtml(item.hours)}</span>
                </td>
                <td class="py-4 px-5 text-slate-600 dark:text-slate-300 whitespace-nowrap">${escapeHtml(item.date_label)}</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.status)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">${deleteBtnHtml('dashboard_progress', item.id)}</td>
              </tr>
            `).join('');
          }
        }

        if (menuId === 'daily-report') {
          const tbody = document.getElementById('dailyReportListBody');
          if (tbody) {
            tbody.innerHTML = filterByDateRange(filterByProject(appState.dailyReports)).map((item) => `
              <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td class="py-4 px-5 font-mono text-xs text-[#3B82F6] dark:text-[#38BDF8]">${escapeHtml(item.code)}</td>
                <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(item.description)}</td>
                <td class="py-4 px-5 text-slate-500 dark:text-slate-400 whitespace-nowrap">${escapeHtml(item.date_label)}</td>
                <td class="py-4 px-5 whitespace-nowrap">${renderInlineFileCell(item.attachment_url, item.attachment_name)}</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.status)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">${editBtnHtml('daily_reports', item.id)}${deleteBtnHtml('daily_reports', item.id)}</td>
              </tr>
            `).join('');
          }
        }

        if (menuId === 'timesheet') {
          const allProjTs = filterByProject(appState.timesheets);
          activeTimesheetCompany = populateCompanyFilter(document.getElementById('timesheetCompanyFilter'), allProjTs, activeTimesheetCompany);
          const projTs = filterByCompany(allProjTs, activeTimesheetCompany);
          const tbody = document.getElementById('timesheetListBody');
          if (tbody) {
            tbody.innerHTML = projTs.map((item) => `
              <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(item.unit)}</td>
                <td class="py-4 px-5 font-medium text-slate-700 dark:text-slate-200">${escapeHtml(item.company || '-')}</td>
                <td class="py-4 px-5 text-slate-600 dark:text-slate-300">${escapeHtml(item.operator)}</td>
                <td class="py-4 px-5">${escapeHtml(item.hours)} Jam</td>
                <td class="py-4 px-5">${escapeHtml(item.fuel)} L</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.condition)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">
                  <button type="button" data-ts-id="${escapeHtml(item.id)}" class="view-ts-logs-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 hover:opacity-80 transition-opacity mr-1">
                    <i data-lucide="history" class="w-3.5 h-3.5"></i> Riwayat
                  </button>${editBtnHtml('timesheets', item.id)}${deleteBtnHtml('timesheets', item.id)}
                </td>
              </tr>
            `).join('');
          }
          const totalUnits = document.getElementById('timesheetTotalUnits');
          const totalHours = document.getElementById('timesheetTotalHours');
          const serviceUnits = document.getElementById('timesheetServiceUnits');
          if (totalUnits) totalUnits.textContent = `${projTs.length} Unit`;
          if (totalHours) {
            const sum = projTs.reduce((acc, t) => acc + Number(t.hours || 0), 0);
            totalHours.textContent = `${sum.toFixed(1)} Jam`;
          }
          if (serviceUnits) {
            const srv = projTs.filter((t) => t.condition !== 'Operasi').length;
            serviceUnits.textContent = `${srv} Unit`;
          }
        }

        if (menuId === 'attendance') {
          const allProjAtt = filterByProject(appState.attendances);
          activeAttendanceCompany = populateCompanyFilter(document.getElementById('attendanceCompanyFilter'), allProjAtt, activeAttendanceCompany);
          const projAtt = sortAttendancesByCompany(filterByCompany(allProjAtt, activeAttendanceCompany));
          const tbody = document.getElementById('attendanceListBody');
          if (tbody) {
            tbody.innerHTML = projAtt.map((item) => `
              <tr class="searchable-row hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td class="py-4 px-5 font-medium text-slate-900 dark:text-white">${escapeHtml(item.name)}</td>
                <td class="py-4 px-5 text-slate-600 dark:text-slate-300">${escapeHtml(item.role)}</td>
                <td class="py-4 px-5 font-medium text-slate-700 dark:text-slate-200">${escapeHtml(item.company || '-')}</td>
                <td class="py-4 px-5 whitespace-nowrap">${statusBadgeHtml(item.status)}</td>
                <td class="py-4 px-5 text-right whitespace-nowrap">${editBtnHtml('attendances', item.id)}${deleteBtnHtml('attendances', item.id)}</td>
              </tr>
            `).join('');
          }
          const totalEmpText = document.getElementById('attendanceTotalEmployeesText');
          if (totalEmpText) totalEmpText.textContent = `${appState.totalEmployees} Personel`;
          const badge = document.getElementById('attendanceSummaryBadge');
          if (badge) {
            const hadirCount = projAtt.filter((a) => a.status === 'Hadir').length;
            badge.textContent = `${hadirCount} / ${projAtt.length} Hadir`;
          }
        }

        if (menuId === 'weather') {
          const grid = document.getElementById('weatherGrid');
          if (grid) {
            grid.innerHTML = filterByProject(appState.weathers).map((item) => `
              <div class="searchable-row bg-white dark:bg-[#1E293B] rounded-2xl p-5 border ${item.urgent ? 'border-orange-200/80 dark:border-[#FB923C]/30' : 'border-slate-200/80 dark:border-slate-700/70'} shadow-xs flex flex-col justify-between gap-4">
                <div>
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">${escapeHtml(item.session_label)}</span>
                    <i data-lucide="${escapeHtml(item.icon)}" class="w-5 h-5 ${item.urgent ? 'text-[#F97316] dark:text-[#FB923C]' : 'text-[#3B82F6] dark:text-[#38BDF8]'}"></i>
                  </div>
                  <p class="text-2xl font-bold ${item.urgent ? 'text-[#F97316] dark:text-[#FB923C]' : 'text-slate-900 dark:text-white'} mt-3">${escapeHtml(item.condition)}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${escapeHtml(item.detail)}</p>
                </div>
                <div class="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex justify-end">
                  ${editBtnHtml('weathers', item.id)}${deleteBtnHtml('weathers', item.id)}
                </div>
              </div>
            `).join('');
          }
        }

        if (menuId === 'toolbox') {
          const grid = document.getElementById('toolboxGrid');
          if (grid) {
            grid.innerHTML = filterByProject(appState.toolboxes).map((item) => `
              <div class="searchable-row bg-white dark:bg-[#1E293B] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/70 shadow-xs space-y-3">
                <div class="flex items-center justify-between">
                  ${statusBadgeHtml(item.status)}
                  <span class="text-xs text-slate-400">${escapeHtml(item.schedule_label)}</span>
                </div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(item.topic)}</h3>
                <p class="text-xs text-slate-600 dark:text-slate-300">Pembicara: ${escapeHtml(item.speaker)} • ${escapeHtml(item.participants)}</p>
                <div class="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex justify-end">
                  ${editBtnHtml('toolboxes', item.id)}${deleteBtnHtml('toolboxes', item.id)}
                </div>
              </div>
            `).join('');
          }
        }

        if (menuId === 'project-detail') {
          const activeProject = getActiveProject();
          const dCode = document.getElementById('detailProjectCodeBadge');
          const dProg = document.getElementById('detailProjectProgressBadge');
          const dName = document.getElementById('detailProjectName');
          const dMeta = document.getElementById('detailProjectMeta');
          if (dCode) dCode.textContent = activeProject.code;
          if (dProg) dProg.textContent = `Progress: ${activeProject.progress}%`;
          if (dName) dName.textContent = activeProject.name;
          if (dMeta) dMeta.textContent = `Lokasi: ${activeProject.location} • Data & laporan di bawah ini khusus untuk ${activeProject.code}`;
          populateProjectSwitcher(document.getElementById('projectDetailSwitcher'));

          const pDaily = filterByProject(appState.dailyReports);
          const pToolbox = filterByProject(appState.toolboxes);
          const pTs = filterByProject(appState.timesheets);
          const pAtt = filterByProject(appState.attendances);
          const pWeather = filterByProject(appState.weathers);

          const cDaily = document.getElementById('detailCountDaily');
          const cTbm = document.getElementById('detailCountToolbox');
          const cTs = document.getElementById('detailCountTimesheet');
          const cAtt = document.getElementById('detailCountAttendance');
          const cWea = document.getElementById('detailCountWeather');
          if (cDaily) cDaily.textContent = String(pDaily.length);
          if (cTbm) cTbm.textContent = String(pToolbox.length);
          if (cTs) cTs.textContent = String(pTs.length);
          if (cAtt) cAtt.textContent = String(pAtt.length);
          if (cWea) cWea.textContent = String(pWeather.length);

          renderProjectDetailTab(activeDetailTab);
        }

        if (menuId === 'recycle') renderRecycleView();

        if (menuId === 'pengaturan') {
          renderAdminProjectsList();
          const empBadge = document.getElementById('adminEmployeeBadge');
          const empInput = document.getElementById('settingTotalEmployees');
          if (empBadge) empBadge.textContent = `${appState.totalEmployees} Karyawan`;
          if (empInput) empInput.value = String(appState.totalEmployees);

          const cfg = appState.siteConfig;
          const bName = document.getElementById('settingBrandName');
          const bSub = document.getElementById('settingBrandSub');
          const aName = document.getElementById('settingAdminName');
          const aRole = document.getElementById('settingAdminRole');
          const aPin = document.getElementById('adminPinSettingInput');
          if (bName) bName.value = cfg.brandName;
          if (bSub) bSub.value = cfg.brandSub;
          if (aName) aName.value = cfg.adminName;
          if (aRole) aRole.value = cfg.adminRole;
          if (aPin) aPin.value = appState.adminPin;
          const gdInput = document.getElementById('settingGdriveScriptUrl');
          if (gdInput) gdInput.value = cfg.gdriveScriptUrl || '';
          const prevImg = document.getElementById('adminAvatarPreviewImg');
          const prevInit = document.getElementById('adminAvatarPreviewInitials');
          const rmBtn = document.getElementById('removeAdminAvatarBtn');
          if (cfg.adminAvatarUrl && prevImg) {
            prevImg.src = cfg.adminAvatarUrl;
            prevImg.classList.remove('hidden');
            if (prevInit) prevInit.classList.add('hidden');
            if (rmBtn) rmBtn.classList.remove('hidden');
          } else {
            if (prevImg) prevImg.classList.add('hidden');
            if (prevInit) {
              prevInit.textContent = cfg.adminName.slice(0, 2).toUpperCase();
              prevInit.classList.remove('hidden');
            }
            if (rmBtn) rmBtn.classList.add('hidden');
          }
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

        if (emptyState) emptyState.classList.toggle('hidden', visibleCount > 0);
      }

      function getStateArrayByTable(tableName) {
        const map = {
          dashboard_progress: appState.dashboardProgress,
          daily_reports: appState.dailyReports,
          timesheets: appState.timesheets,
          attendances: appState.attendances,
          weathers: appState.weathers,
          toolboxes: appState.toolboxes,
          projects: appState.projects,
        };
        return map[tableName] || [];
      }

      function bindViewInteractions() {
        const dashboardManageBtn = document.getElementById('dashboardManageSiteBtn');
        if (dashboardManageBtn) {
          dashboardManageBtn.addEventListener('click', () => switchContent('pengaturan'));
        }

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

        mainContent.querySelectorAll('.preview-file-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            openFilePreviewModal(btn.getAttribute('data-preview-url'), btn.getAttribute('data-preview-name'));
          });
        });

        mainContent.querySelectorAll('.dashboard-project-card').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const code = btn.getAttribute('data-card-project');
            if (!code) return;
            appState.activeProjectId = code;
            if (sb && appState.isLoggedIn) {
              await sb.from('site_config').update({ active_project_id: code }).eq('id', 1);
            }
            switchContent('project-detail');
          });
        });

        mainContent.querySelectorAll('.date-filter-btn').forEach((btn) => {
          const val = btn.getAttribute('data-date-filter');
          btn.className = val === activeDateFilter
            ? 'date-filter-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#3B82F6] text-white'
            : 'date-filter-btn px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300';
          btn.addEventListener('click', () => {
            activeDateFilter = val;
            switchContent(currentMenu);
          });
        });

        mainContent.querySelectorAll('.export-csv-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const kind = btn.getAttribute('data-export-table');
            const projCode = (getActiveProject() && getActiveProject().code) || 'PRJ';
            if (kind === 'daily-report') {
              const rows = filterByDateRange(filterByProject(appState.dailyReports)).map((d) => [d.code, d.description, d.date_label, d.attachment_name || '-', d.status]);
              exportCsvFile(`Daily-Report-${projCode}.csv`, ['Kode', 'Uraian Pekerjaan', 'Tanggal', 'File', 'Status'], rows);
            } else if (kind === 'timesheet') {
              const rows = filterByCompany(filterByProject(appState.timesheets), activeTimesheetCompany).map((t) => [t.unit, t.company || '-', t.operator, t.hours, t.fuel, t.condition]);
              exportCsvFile(`Timesheet-${projCode}.csv`, ['Unit', 'Perusahaan', 'Operator', 'Durasi (Jam)', 'BBM (L)', 'Kondisi'], rows);
            } else if (kind === 'attendance') {
              const rows = sortAttendancesByCompany(filterByCompany(filterByProject(appState.attendances), activeAttendanceCompany)).map((a) => [a.name, a.role, a.company || '-', a.status]);
              exportCsvFile(`Attendance-${projCode}.csv`, ['Nama Personel', 'Jabatan', 'Perusahaan', 'Status'], rows);
            }
            showToast('Data berhasil diekspor ke CSV (Excel)');
          });
        });

        const dashMaintCard = document.getElementById('dashMaintenanceCard');
        if (dashMaintCard) dashMaintCard.addEventListener('click', () => switchContent('timesheet'));

        const tsCompFilter = document.getElementById('timesheetCompanyFilter');
        if (tsCompFilter) {
          tsCompFilter.addEventListener('change', (e) => {
            activeTimesheetCompany = e.target.value || 'Semua';
            switchContent('timesheet');
          });
        }
        const attCompFilter = document.getElementById('attendanceCompanyFilter');
        if (attCompFilter) {
          attCompFilter.addEventListener('change', (e) => {
            activeAttendanceCompany = e.target.value || 'Semua';
            switchContent('attendance');
          });
        }

        mainContent.querySelectorAll('.print-table-btn').forEach((btn) => {
          btn.addEventListener('click', () => window.print());
        });

        mainContent.querySelectorAll('.open-add-modal-btn').forEach((btn) => {
          btn.addEventListener('click', () => openAddModal(btn.getAttribute('data-add-type')));
        });

        mainContent.querySelectorAll('.upload-pdf-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeUploadModule = btn.getAttribute('data-upload-module');
            pdfFileInput.value = '';
            pdfFileInput.click();
          });
        });

        // Riwayat Maintenance/Perbaikan Unit Timesheet
        mainContent.querySelectorAll('.view-ts-logs-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const tsId = parseInt(btn.getAttribute('data-ts-id'), 10);
            const row = appState.timesheets.find((t) => t.id === tsId);
            if (!row) return;
            openTsHistoryModal(row);
          });
        });

        // Edit Item -> Hanya Admin
        mainContent.querySelectorAll('.edit-item-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!appState.isLoggedIn) {
              openLoginModal('Login Admin diperlukan untuk mengedit data laporan.');
              return;
            }
            const tableName = btn.getAttribute('data-edit-table');
            const rowId = parseInt(btn.getAttribute('data-row-id'), 10);
            const list = getStateArrayByTable(tableName);
            const row = list.find((item) => item.id === rowId);
            if (!row) return;
            openEditModal(tableName, row);
          });
        });

        // Hapus Item -> Hanya Admin (Supabase RLS + Recycle Bin)
        mainContent.querySelectorAll('.delete-item-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!appState.isLoggedIn) {
              showToast('Hanya Admin yang dapat menghapus data');
              openLoginModal('Hanya Admin (Meidiansyah) yang dapat menghapus file atau data.');
              return;
            }
            const tableName = btn.getAttribute('data-delete-table');
            const rowId = parseInt(btn.getAttribute('data-row-id'), 10);
            const list = getStateArrayByTable(tableName);
            const row = list.find((item) => item.id === rowId);
            if (!row || !sb) return;

            const { id: _omitId, created_at: _omitCreated, ...payload } = row;
            await sb.from('recycle_bin').insert({
              source_table: tableName,
              module_label: moduleLabels[tableName] || tableName,
              summary: summarizeRow(tableName, row),
              deleted_at: nowWIBStamp(),
              deleted_by: `${appState.siteConfig.adminName} (Admin)`,
              payload_json: payload,
            });
            const { error } = await sb.from(tableName).delete().eq('id', rowId);
            if (error) {
              showToast('Gagal menghapus: ' + error.message);
              return;
            }
            await loadAllFromSupabase();
            showToast('Dipindahkan ke Recycle Bin (Admin)');
            switchContent(currentMenu);
          });
        });

        // Hapus File PDF -> Hanya Admin
        mainContent.querySelectorAll('.delete-pdf-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!appState.isLoggedIn) {
              showToast('Hanya Admin yang dapat menghapus file PDF');
              openLoginModal('Hanya Admin (Meidiansyah) yang dapat menghapus file PDF.');
              return;
            }
            const pdfId = parseInt(btn.getAttribute('data-delete-pdf-id'), 10);
            const files = appState.pdfFiles[currentMenu] || [];
            const fileRow = files.find((f) => f.id === pdfId);
            if (!fileRow || !sb) return;

            const { id: _omitId, created_at: _omitCreated, ...payload } = fileRow;
            await sb.from('recycle_bin').insert({
              source_table: 'pdf_files',
              module_label: 'Dokumen PDF',
              summary: summarizeRow('pdf_files', fileRow),
              deleted_at: nowWIBStamp(),
              deleted_by: `${appState.siteConfig.adminName} (Admin)`,
              payload_json: payload,
            });
            const { error } = await sb.from('pdf_files').delete().eq('id', pdfId);
            if (error) {
              showToast('Gagal menghapus PDF: ' + error.message);
              return;
            }
            await loadAllFromSupabase();
            showToast('PDF dipindahkan ke Recycle Bin (Admin)');
            switchContent(currentMenu);
          });
        });

        // Manajemen Project & Karyawan (Kelola Website)
        const addProjectForm = document.getElementById('addProjectForm');
        if (addProjectForm) {
          addProjectForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!sb) return;
            const manualCode = (document.getElementById('newProjectCode')?.value || '').trim().toUpperCase();
            const pName = document.getElementById('newProjectName').value.trim();
            const pLoc = document.getElementById('newProjectLocation').value.trim();
            const pProgEl = document.getElementById('newProjectProgress');
            const pProg = pProgEl ? Math.min(100, Math.max(0, parseInt(pProgEl.value, 10) || 0)) : 0;
            if (!manualCode) {
              showToast('Masukkan Kode Project terlebih dahulu');
              return;
            }
            if (appState.projects.some((p) => String(p.code || '').toUpperCase() === manualCode)) {
              showToast(`Kode Project "${manualCode}" sudah dipakai, gunakan kode lain`);
              return;
            }
            const { error } = await sb.from('projects').insert({ code: manualCode, name: pName, location: pLoc, progress: pProg, status: 'Aktif' });
            if (error) {
              showToast('Gagal menambah project: ' + error.message);
              return;
            }
            await sb.from('site_config').update({ active_project_id: manualCode }).eq('id', 1);
            await loadAllFromSupabase();
            appState.activeProjectId = manualCode;
            showToast(`Project "${manualCode}" dibuat — membuka rincian modul project`);
            switchContent('project-detail');
          });
        }

        mainContent.querySelectorAll('.edit-project-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!sb) return;
            const pid = parseInt(btn.getAttribute('data-edit-project-id'), 10);
            const prj = appState.projects.find((p) => p.id === pid);
            if (!prj) return;
            const input = prompt(`Ubah Kode Project untuk "${prj.name}":`, prj.code);
            if (input === null) return;
            const newCode = input.trim().toUpperCase();
            if (!newCode) {
              showToast('Kode Project tidak boleh kosong');
              return;
            }
            if (newCode === prj.code) return;
            if (appState.projects.some((p) => p.id !== pid && String(p.code || '').toUpperCase() === newCode)) {
              showToast(`Kode Project "${newCode}" sudah dipakai project lain`);
              return;
            }
            const oldCode = prj.code;
            const { error } = await sb.from('projects').update({ code: newCode }).eq('id', pid);
            if (error) {
              showToast('Gagal mengubah kode: ' + error.message);
              return;
            }
            const scopedTables = ['dashboard_progress', 'daily_reports', 'timesheets', 'attendances', 'weathers', 'toolboxes', 'pdf_files'];
            for (const tbl of scopedTables) {
              await sb.from(tbl).update({ project_code: newCode }).eq('project_code', oldCode);
            }
            if (appState.activeProjectId === oldCode) {
              await sb.from('site_config').update({ active_project_id: newCode }).eq('id', 1);
              appState.activeProjectId = newCode;
            }
            await loadAllFromSupabase();
            showToast(`Kode project diubah dari ${oldCode} menjadi ${newCode}`);
            switchContent('settings');
          });
        });

        const activePrjCardBtn = document.getElementById('activeProjectCardBtn');
        if (activePrjCardBtn) {
          activePrjCardBtn.addEventListener('click', () => switchContent('project-detail'));
        }

        const dashSwitcher = document.getElementById('dashboardProjectSwitcher');
        if (dashSwitcher) {
          dashSwitcher.addEventListener('change', async () => {
            appState.activeProjectId = dashSwitcher.value;
            if (appState.isLoggedIn && sb) {
              await sb.from('site_config').update({ active_project_id: dashSwitcher.value }).eq('id', 1);
            }
            switchContent('dashboard');
          });
        }

        const detailSwitcher = document.getElementById('projectDetailSwitcher');
        if (detailSwitcher) {
          detailSwitcher.addEventListener('change', async () => {
            appState.activeProjectId = detailSwitcher.value;
            if (appState.isLoggedIn && sb) {
              await sb.from('site_config').update({ active_project_id: detailSwitcher.value }).eq('id', 1);
            }
            switchContent('project-detail');
          });
        }

        const backToDashBtn = document.getElementById('backToDashboardBtn');
        if (backToDashBtn) {
          backToDashBtn.addEventListener('click', () => switchContent('dashboard'));
        }

        mainContent.querySelectorAll('.project-module-card').forEach((card) => {
          card.addEventListener('click', () => switchContent(card.getAttribute('data-open-module')));
        });

        mainContent.querySelectorAll('.detail-tab-btn').forEach((btn) => {
          btn.addEventListener('click', () => renderProjectDetailTab(btn.getAttribute('data-detail-tab')));
        });

        const detailOpenModBtn = document.getElementById('detailOpenActiveModuleBtn');
        if (detailOpenModBtn) {
          detailOpenModBtn.addEventListener('click', () => switchContent(activeDetailTab || 'daily-report'));
        }

        mainContent.querySelectorAll('.open-project-detail-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            appState.activeProjectId = btn.getAttribute('data-open-project');
            switchContent('project-detail');
          });
        });

        mainContent.querySelectorAll('.activate-project-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!sb) return;
            const code = btn.getAttribute('data-activate-project');
            await sb.from('site_config').update({ active_project_id: code }).eq('id', 1);
            await loadAllFromSupabase();
            showToast('Project aktif di Dashboard diperbarui');
            switchContent('pengaturan');
          });
        });

        const settingTotalEmp = document.getElementById('settingTotalEmployees');
        const incEmpBtn = document.getElementById('incEmployeeBtn');
        const decEmpBtn = document.getElementById('decEmployeeBtn');
        const saveEmpCountBtn = document.getElementById('saveEmployeeCountBtn');
        if (incEmpBtn && settingTotalEmp) {
          incEmpBtn.addEventListener('click', () => {
            settingTotalEmp.value = String((parseInt(settingTotalEmp.value, 10) || 0) + 1);
          });
        }
        if (decEmpBtn && settingTotalEmp) {
          decEmpBtn.addEventListener('click', () => {
            settingTotalEmp.value = String(Math.max(1, (parseInt(settingTotalEmp.value, 10) || 1) - 1));
          });
        }
        if (saveEmpCountBtn && settingTotalEmp) {
          saveEmpCountBtn.addEventListener('click', async () => {
            if (!sb) return;
            const newTotal = Math.max(1, parseInt(settingTotalEmp.value, 10) || 1);
            await sb.from('site_config').update({ total_employees: newTotal }).eq('id', 1);
            await loadAllFromSupabase();
            showToast(`Total karyawan diperbarui menjadi ${newTotal} personel`);
            switchContent('pengaturan');
          });
        }

        const adminAddEmpForm = document.getElementById('adminAddEmployeeForm');
        if (adminAddEmpForm) {
          adminAddEmpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!sb) return;
            const empName = document.getElementById('newEmpName').value.trim();
            const empRole = document.getElementById('newEmpRole').value.trim();
            const empCompany = (document.getElementById('newEmpCompany')?.value || '').trim() || '-';
            const empStatus = document.getElementById('newEmpStatus').value;
            const activeProjCode = (getActiveProject() && getActiveProject().code) || appState.activeProjectId || 'PRJ-01';
            const newTotal = appState.totalEmployees + 1;
            await sb.from('attendances').insert({
              project_code: activeProjCode,
              name: empName,
              role: empRole,
              company: empCompany,
              time_in: '-',
              status: empStatus,
            });
            await sb.from('site_config').update({ total_employees: newTotal }).eq('id', 1);
            await loadAllFromSupabase();
            showToast(`Karyawan "${empName}" ditambahkan (Total: ${newTotal})`);
            switchContent('pengaturan');
          });
        }

        // Interaksi Recycle Bin
        const unlockForm = document.getElementById('unlockRecycleForm');
        if (unlockForm) {
          unlockForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pinInput = document.getElementById('unlockPinInput');
            if (pinInput && pinInput.value === appState.adminPin) {
              appState.isAdminUnlocked = true;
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
            showToast('Folder Recycle Bin dikunci');
            switchContent('recycle');
          });
        }

        function extractDriveFileId(raw) {
          const str = String(raw || '').trim();
          if (!str) return '';
          if (str.startsWith('gdrive:')) return str.slice(7).trim();
          const mD = str.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
          if (mD && mD[1]) return mD[1];
          const mId = str.match(/[?&]id=([a-zA-Z0-9_-]+)/);
          if (mId && mId[1]) return mId[1];
          return '';
        }

        async function deleteDriveFileById(fileId) {
          const scriptUrl = (appState.siteConfig.gdriveScriptUrl || '').trim();
          if (!scriptUrl || !fileId) return;
          try {
            const res = await fetch(scriptUrl, {
              method: 'POST',
              body: JSON.stringify({ action: 'delete', fileId }),
            });
            await res.json().catch(() => null);
          } catch (_err) {
            // Abaikan error jaringan agar penghapusan di Supabase tetap berjalan
          }
        }

        async function cleanupRecycleEntryFiles(entry) {
          if (!entry || !entry.payload_json) return;
          const payload = entry.payload_json;
          const driveIds = new Set();
          [payload.storage_path, payload.file_url, payload.attachment_url].forEach((val) => {
            const fid = extractDriveFileId(val);
            if (fid) driveIds.add(fid);
          });
          for (const fid of driveIds) {
            await deleteDriveFileById(fid);
          }

          const storagePaths = [];
          if (entry.source_table === 'pdf_files' && payload.storage_path && !String(payload.storage_path).startsWith('gdrive:')) {
            storagePaths.push(payload.storage_path);
          }
          if (payload.attachment_url && String(payload.attachment_url).includes(`/storage/v1/object/public/${PDF_BUCKET}/`)) {
            const part = String(payload.attachment_url).split(`/storage/v1/object/public/${PDF_BUCKET}/`)[1];
            if (part) storagePaths.push(decodeURIComponent(part.split('?')[0]));
          }
          if (storagePaths.length > 0) {
            await sb.storage.from(PDF_BUCKET).remove(storagePaths);
          }
        }

        const emptyRecycleBtn = document.getElementById('emptyRecycleBtn');
        if (emptyRecycleBtn) {
          emptyRecycleBtn.addEventListener('click', async () => {
            if (!sb) return;
            for (const entry of appState.recycleBin) {
              await cleanupRecycleEntryFiles(entry);
            }
            await sb.from('recycle_bin').delete().neq('id', 0);
            await loadAllFromSupabase();
            showToast('Recycle Bin & file terkait dikosongkan permanen');
            switchContent('recycle');
          });
        }

        mainContent.querySelectorAll('.restore-recycle-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!sb) return;
            const rid = parseInt(btn.getAttribute('data-restore-id'), 10);
            const entry = appState.recycleBin.find((r) => r.id === rid);
            if (!entry) return;
            await sb.from(entry.source_table).insert(entry.payload_json);
            await sb.from('recycle_bin').delete().eq('id', rid);
            await loadAllFromSupabase();
            showToast('Data berhasil dipulihkan');
            switchContent('recycle');
          });
        });

        mainContent.querySelectorAll('.purge-recycle-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!sb) return;
            const rid = parseInt(btn.getAttribute('data-purge-id'), 10);
            const entry = appState.recycleBin.find((r) => r.id === rid);
            await cleanupRecycleEntryFiles(entry);
            await sb.from('recycle_bin').delete().eq('id', rid);
            await loadAllFromSupabase();
            showToast('Data & file terkait dihapus permanen');
            switchContent('recycle');
          });
        });

        const adminAvatarInput = document.getElementById('adminAvatarInput');
        if (adminAvatarInput) {
          adminAvatarInput.addEventListener('change', async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file || !sb) return;
            const lower = file.name.toLowerCase();
            if (!/\.(jpg|jpeg|png|webp)$/.test(lower) && !file.type.startsWith('image/')) {
              showToast('Pilih file foto berformat JPG, PNG, atau WebP');
              return;
            }
            showToast('Mengunggah foto profil Admin...');
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
            const storagePath = `admin-profile/avatar_${Date.now()}_${safeName}`;
            const { error: upErr } = await sb.storage.from(PDF_BUCKET).upload(storagePath, file, {
              contentType: file.type || 'image/jpeg',
              upsert: false,
            });
            if (upErr) {
              showToast('Gagal upload foto profil: ' + upErr.message);
              return;
            }
            const { data: pubData } = sb.storage.from(PDF_BUCKET).getPublicUrl(storagePath);
            const { error: dbErr } = await sb.from('site_config').update({ admin_avatar_url: pubData.publicUrl }).eq('id', 1);
            if (dbErr) {
              showToast('Gagal menyimpan URL foto profil: ' + dbErr.message);
              return;
            }
            await loadAllFromSupabase();
            applySiteIdentity();
            showToast('Foto profil Admin berhasil diperbarui');
            switchContent('pengaturan');
          });
        }

        const removeAvatarBtn = document.getElementById('removeAdminAvatarBtn');
        if (removeAvatarBtn) {
          removeAvatarBtn.addEventListener('click', async () => {
            if (!sb) return;
            await sb.from('site_config').update({ admin_avatar_url: '' }).eq('id', 1);
            await loadAllFromSupabase();
            applySiteIdentity();
            showToast('Foto profil Admin dikembalikan ke inisial');
            switchContent('pengaturan');
          });
        }

        const saveSettingsBtn = document.getElementById('saveSettingsBtn');
        if (saveSettingsBtn) {
          saveSettingsBtn.addEventListener('click', async () => {
            if (!sb) return;
            const updates = {
              brand_name: document.getElementById('settingBrandName').value.trim() || appState.siteConfig.brandName,
              brand_sub: document.getElementById('settingBrandSub').value.trim() || appState.siteConfig.brandSub,
              admin_name: document.getElementById('settingAdminName').value.trim() || appState.siteConfig.adminName,
              admin_role: document.getElementById('settingAdminRole').value.trim() || appState.siteConfig.adminRole,
              admin_pin: document.getElementById('adminPinSettingInput').value.trim() || appState.adminPin,
              gdrive_script_url: (document.getElementById('settingGdriveScriptUrl') ? document.getElementById('settingGdriveScriptUrl').value.trim() : appState.siteConfig.gdriveScriptUrl),
            };
            await sb.from('site_config').update(updates).eq('id', 1);
            await loadAllFromSupabase();
            applySiteIdentity();
            showToast('Pengaturan website disimpan ke Supabase');
          });
        }
      }

      // === Helper Upload Lampiran (PDF / Excel / Word / Foto) ke Supabase Storage ===
      async function uploadModuleAttachment(moduleId, file, projectCode, recordInPdfTable = true) {
        if (!file || !moduleId || !sb) return { ok: true };
        const lowerName = file.name.toLowerCase();
        const isAllowed = /\.(pdf|xlsx|xls|csv|doc|docx|jpg|jpeg|png|webp)$/.test(lowerName)
          || file.type === 'application/pdf'
          || file.type.startsWith('image/')
          || file.type.includes('spreadsheet')
          || file.type.includes('excel')
          || file.type.includes('word')
          || file.type === 'text/csv';
        if (!isAllowed) {
          return { ok: false, message: 'Format didukung: PDF, Excel, Word (.doc/.docx), atau Foto (.jpg/.png/.webp)' };
        }

        const sizeText = file.size >= 1048576
          ? `${(file.size / 1048576).toFixed(2)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;

        let finalPublicUrl = '';
        let finalStoragePath = '';
        const gdUrl = String(appState.siteConfig.gdriveScriptUrl || '').trim();

        if (gdUrl) {
          if (file.size > 25 * 1024 * 1024) {
            return { ok: false, message: 'Ukuran file maksimal 25 MB untuk upload otomatis ke Google Drive.' };
          }
          try {
            const b64 = await fileToBase64(file);
            const resp = await fetch(gdUrl, {
              method: 'POST',
              body: JSON.stringify({
                fileName: file.name,
                mimeType: file.type || 'application/octet-stream',
                base64Data: b64,
                projectCode: projectCode,
                moduleId: moduleId,
              }),
            });
            const gdRes = await resp.json();
            if (!gdRes || !gdRes.ok || !gdRes.publicUrl) {
              return { ok: false, message: 'Gagal upload ke Google Drive: ' + ((gdRes && gdRes.message) || 'Respon tidak valid') };
            }
            finalPublicUrl = gdRes.publicUrl;
            finalStoragePath = `gdrive:${gdRes.fileId || ''}`;
          } catch (err) {
            return { ok: false, message: 'Gagal menghubungi Google Apps Script: ' + (err && err.message ? err.message : err) };
          }
        } else {
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const storagePath = `${moduleId}/${Date.now()}_${safeName}`;
          const { error: uploadErr } = await sb.storage.from(PDF_BUCKET).upload(storagePath, file, {
            contentType: file.type || 'application/octet-stream',
            upsert: false,
          });
          if (uploadErr) {
            return { ok: false, message: 'Gagal upload file: ' + uploadErr.message };
          }
          const { data: pubData } = sb.storage.from(PDF_BUCKET).getPublicUrl(storagePath);
          finalPublicUrl = pubData.publicUrl;
          finalStoragePath = storagePath;
        }

        if (recordInPdfTable) {
          const { error: dbErr } = await sb.from('pdf_files').insert({
            project_code: projectCode,
            module_id: moduleId,
            file_name: file.name,
            file_size: sizeText,
            storage_path: finalStoragePath,
            public_url: finalPublicUrl,
            uploaded_at: nowWIBStamp(),
          });
          if (dbErr) {
            return { ok: false, message: 'Gagal mencatat lampiran: ' + dbErr.message };
          }
        }
        return { ok: true, publicUrl: finalPublicUrl, fileName: file.name };
      }

      function switchContent(menuId) {
        if ((menuId === 'recycle' || menuId === 'pengaturan') && !appState.isLoggedIn) {
          pendingAdminMenu = menuId;
          openLoginModal('Menu ini khusus Admin (Meidiansyah). Silakan login terlebih dahulu.');
          return;
        }

        const template = document.getElementById(`tpl-${menuId}`);
        if (!template) return;
        currentMenu = menuId;

        navItems.forEach((item) => {
          const isMatch = item.getAttribute('data-menu') === menuId;
          item.classList.remove(...(isMatch ? inactiveNavClasses : activeNavClasses));
          item.classList.add(...(isMatch ? activeNavClasses : inactiveNavClasses));
        });

        const meta = pageMeta[menuId] || pageMeta.dashboard;
        const proj = getActiveProject();
        pageTitle.textContent = meta.title;
        pageSubtitle.textContent = ['daily-report', 'timesheet', 'attendance', 'weather', 'toolbox'].includes(menuId) && proj
          ? `[${proj.code} • ${proj.name}] ${meta.subtitle}`
          : meta.subtitle;

        activeStatus = 'Semua';
        mainContent.classList.remove('content-fade');
        void mainContent.offsetWidth;
        mainContent.classList.add('content-fade');
        mainContent.innerHTML = '';
        mainContent.appendChild(template.content.cloneNode(true));

        renderActiveModuleData(menuId);
        updateRecycleBadge();
        applySiteIdentity();

        if (window.lucide) lucide.createIcons();

        bindViewInteractions();
        filterActiveView();

        if (window.innerWidth < 1024) closeSidebar();
      }

      navItems.forEach((btn) => {
        btn.addEventListener('click', () => switchContent(btn.getAttribute('data-menu')));
      });

      document.getElementById('brandLogoLink').addEventListener('click', () => switchContent('dashboard'));

      // === 4. Modal Tambah Data (Insert ke Supabase) ===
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
            `,
          },
          'timesheet': {
            title: 'Tambah Timesheet Alat Berat',
            fields: `
              <div><label class="${labelClass}">Unit Alat Berat</label><input name="unit" required placeholder="Contoh: Excavator PC-200" class="${inputClass}" /></div>
              <div class="grid grid-cols-2 gap-3">
                <div><label class="${labelClass}">Perusahaan</label><input name="company" required placeholder="Contoh: PT Karya Mandiri" class="${inputClass}" /></div>
                <div><label class="${labelClass}">Nama Operator</label><input name="operator" required placeholder="Contoh: Surya Darma" class="${inputClass}" /></div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div><label class="${labelClass}">Durasi (Jam)</label><input name="hours" type="number" step="0.5" min="0.5" required value="8.0" class="${inputClass}" /></div>
                <div><label class="${labelClass}">BBM (Liter)</label><input name="fuel" type="number" min="1" required value="120" class="${inputClass}" /></div>
              </div>
              <div><label class="${labelClass}">Kondisi Unit</label><select name="condition" class="${inputClass}"><option value="Operasi">Operasi</option><option value="Maintenance/Perbaikan">Maintenance/Perbaikan</option><option value="Standby">Standby</option></select></div>
            `,
          },
          'attendance': {
            title: 'Tambah Absensi Personel',
            fields: `
              <div><label class="${labelClass}">Nama Personel</label><input name="name" required placeholder="Contoh: Budi Santoso" class="${inputClass}" /></div>
              <div><label class="${labelClass}">Jabatan</label><input name="role" required placeholder="Contoh: Pelaksana Lapangan" class="${inputClass}" /></div>
              <div class="grid grid-cols-2 gap-3">
                <div><label class="${labelClass}">Perusahaan</label><input name="company" required placeholder="Contoh: PT Maju Jaya" class="${inputClass}" /></div>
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

      addItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!sb) return;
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

        const activeProjCode = (getActiveProject() && getActiveProject().code) || appState.activeProjectId || 'PRJ-01';
        const attachInput = document.getElementById('modalAttachmentInput');
        const attachFile = attachInput && attachInput.files && attachInput.files[0];

        let res;
        let drHandledAttach = false;
        if (activeAddType === 'daily-report') {
          let attUrl = '';
          let attName = '';
          let uploadStatus = 'Pending';
          if (attachFile) {
            showToast(`Mengunggah lampiran "${attachFile.name}"...`);
            const upRes = await uploadModuleAttachment('daily-report', attachFile, activeProjCode, false);
            if (!upRes.ok) {
              uploadStatus = 'Gagal';
              showToast(upRes.message);
            } else {
              attUrl = upRes.publicUrl || '';
              attName = upRes.fileName || attachFile.name;
              uploadStatus = 'Berhasil';
              drHandledAttach = true;
            }
          }
          res = await sb.from('daily_reports').insert({
            project_code: activeProjCode,
            code: fd.get('code'),
            description: fd.get('desc'),
            supervisor: '-',
            date_label: shortDate,
            status: uploadStatus,
            attachment_url: attUrl,
            attachment_name: attName,
          });
        } else if (activeAddType === 'timesheet') {
          const cond = fd.get('condition');
          const nowIso = new Date().toISOString();
          res = await sb.from('timesheets').insert({
            project_code: activeProjCode,
            unit: fd.get('unit'),
            company: String(fd.get('company') || '-').trim() || '-',
            operator: fd.get('operator'),
            hours: parseFloat(fd.get('hours')) || 0,
            fuel: parseInt(fd.get('fuel'), 10) || 0,
            condition: cond,
            maintenance_started_at: cond === 'Maintenance/Perbaikan' ? nowIso : null,
          }).select().single();
          if (res && !res.error && res.data && cond === 'Maintenance/Perbaikan') {
            await sb.from('timesheet_logs').insert({
              timesheet_id: res.data.id,
              project_code: activeProjCode,
              unit: res.data.unit,
              company: res.data.company || '-',
              from_condition: 'Baru',
              to_condition: 'Maintenance/Perbaikan',
              started_at: nowIso,
              duration_label: 'Sedang Perbaikan',
              note: 'Unit masuk Maintenance/Perbaikan',
            });
          }
        } else if (activeAddType === 'attendance') {
          res = await sb.from('attendances').insert({
            project_code: activeProjCode,
            name: fd.get('name'),
            role: fd.get('role'),
            company: String(fd.get('company') || '-').trim() || '-',
            time_in: '-',
            status: fd.get('status'),
          });
        } else if (activeAddType === 'weather') {
          const cond = fd.get('condition');
          const isRain = cond.toLowerCase().includes('hujan');
          res = await sb.from('weathers').insert({
            project_code: activeProjCode,
            session_label: fd.get('session'),
            condition: cond,
            detail: fd.get('detail'),
            icon: isRain ? 'cloud-rain' : cond === 'Cerah' ? 'sun' : 'cloud-sun',
            urgent: isRain,
          });
        } else if (activeAddType === 'toolbox') {
          res = await sb.from('toolboxes').insert({
            project_code: activeProjCode,
            status: fd.get('status'),
            schedule_label: `${shortDate} • ${shortTime} WIB`,
            topic: fd.get('topic'),
            speaker: fd.get('speaker'),
            participants: fd.get('participants'),
          });
        }

        if (res && res.error) {
          showToast('Gagal menyimpan: ' + res.error.message);
          return;
        }

        let attachMsg = drHandledAttach ? ' beserta lampiran file' : '';
        if (attachFile && !drHandledAttach) {
          showToast(`Mengunggah lampiran "${attachFile.name}"...`);
          const upRes = await uploadModuleAttachment(activeAddType, attachFile, activeProjCode);
          if (!upRes.ok) {
            attachMsg = ` (Data tersimpan, namun ${upRes.message})`;
          } else {
            attachMsg = ' beserta lampiran file';
          }
        }

        await loadAllFromSupabase();
        closeAddModal();
        showToast(`Data${attachMsg} berhasil disimpan ke Supabase`);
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
        if (!notifDropdown.classList.contains('hidden')) {
          const items = getActivityNotifications();
          if (items.length && items[0].ts) {
            localStorage.setItem('meidiansyah_notif_seen_ts', String(items[0].ts));
            renderNotifications();
          }
        }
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
        btn.addEventListener('click', async () => {
          const action = btn.getAttribute('data-action');
          if (action === 'dashboard' || action === 'pengaturan' || action === 'recycle') {
            switchContent(action);
          } else if (action === 'login') {
            openLoginModal();
          } else if (action === 'profil') {
            showToast(appState.isLoggedIn ? `Admin Aktif: ${appState.siteConfig.adminName}` : 'Mode Pengunjung (Login Admin untuk hapus & kontrol penuh)');
          } else if (action === 'logout') {
            if (sb) await sb.auth.signOut();
            appState.isLoggedIn = false;
            if (currentMenu === 'recycle' || currentMenu === 'pengaturan') currentMenu = 'dashboard';
            await loadAllFromSupabase();
            showToast('Kembali ke mode akses publik');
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
        }, 2600);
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

      function updateWIBDateTime() {
        const now = new Date();
        if (currentDateTextEl) currentDateTextEl.textContent = dateFormatterWIB.format(now);
        if (currentTimeWIBEl) currentTimeWIBEl.textContent = `${timeFormatterWIB.format(now).replace(/\./g, ':')} WIB`;
      }

      const closePreviewBtn = document.getElementById('closePreviewModalBtn');
      const filePreviewModal = document.getElementById('filePreviewModal');
      if (closePreviewBtn && filePreviewModal) {
        const closePreview = () => {
          filePreviewModal.classList.add('hidden');
          const b = document.getElementById('previewModalBody');
          if (b) b.innerHTML = '';
        };
        closePreviewBtn.addEventListener('click', closePreview);
        filePreviewModal.addEventListener('click', (e) => {
          if (e.target === filePreviewModal) closePreview();
        });
      }

      document.querySelectorAll('.mobile-bottom-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-mobile-nav');
          if (target) switchContent(target);
        });
      });
      const mobileSearchBtn = document.getElementById('mobileFocusSearchBtn');
      if (mobileSearchBtn && searchInput) {
        mobileSearchBtn.addEventListener('click', () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          searchInput.focus();
        });
      }

      let activeEditMeta = null;
      const editModal = document.getElementById('editModal');
      const editModalTitle = document.getElementById('editModalTitle');
      const editModalFields = document.getElementById('editModalFields');
      const editModalForm = document.getElementById('editModalForm');

      function openEditModal(tableName, row) {
        if (!editModal || !editModalFields) return;
        activeEditMeta = { tableName, row };
        const ic = 'w-full px-3.5 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]';
        const lc = 'block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1';
        let title = 'Edit Data';
        let html = '';

        if (tableName === 'daily_reports') {
          title = `Edit Daily Report (${row.code})`;
          html = `
            <div><label class="${lc}">Kode</label><input name="code" required value="${escapeHtml(row.code)}" class="${ic}" /></div>
            <div><label class="${lc}">Uraian Pekerjaan</label><input name="description" required value="${escapeHtml(row.description)}" class="${ic}" /></div>
            <div><label class="${lc}">Status Upload</label><select name="status" class="${ic}">
              <option value="Berhasil" ${row.status === 'Berhasil' ? 'selected' : ''}>Berhasil</option>
              <option value="Pending" ${row.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Gagal" ${row.status === 'Gagal' ? 'selected' : ''}>Gagal</option>
            </select></div>`;
        } else if (tableName === 'timesheets') {
          title = `Edit Timesheet (${row.unit})`;
          html = `
            <div><label class="${lc}">Unit Alat Berat</label><input name="unit" required value="${escapeHtml(row.unit)}" class="${ic}" /></div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="${lc}">Perusahaan</label><input name="company" required value="${escapeHtml(row.company || '-')}" class="${ic}" /></div>
              <div><label class="${lc}">Operator</label><input name="operator" required value="${escapeHtml(row.operator)}" class="${ic}" /></div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="${lc}">Durasi (Jam)</label><input name="hours" type="number" step="0.5" min="0" required value="${escapeHtml(row.hours)}" class="${ic}" /></div>
              <div><label class="${lc}">BBM (Liter)</label><input name="fuel" type="number" min="0" required value="${escapeHtml(row.fuel)}" class="${ic}" /></div>
            </div>
            <div><label class="${lc}">Kondisi Unit</label><select name="condition" class="${ic}">
              <option value="Operasi" ${row.condition === 'Operasi' ? 'selected' : ''}>Operasi</option>
              <option value="Maintenance/Perbaikan" ${row.condition === 'Maintenance/Perbaikan' ? 'selected' : ''}>Maintenance/Perbaikan</option>
              <option value="Standby" ${row.condition === 'Standby' ? 'selected' : ''}>Standby</option>
            </select></div>
            <div><label class="${lc}">Catatan Perubahan / Perbaikan</label><input name="note" placeholder="Contoh: Penggantian selang hidrolik selesai" value="${escapeHtml(row.maintenance_note || '')}" class="${ic}" /></div>`;
        } else if (tableName === 'attendances') {
          title = `Edit Absensi (${row.name})`;
          html = `
            <div><label class="${lc}">Nama Personel</label><input name="name" required value="${escapeHtml(row.name)}" class="${ic}" /></div>
            <div><label class="${lc}">Jabatan</label><input name="role" required value="${escapeHtml(row.role)}" class="${ic}" /></div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="${lc}">Perusahaan</label><input name="company" required value="${escapeHtml(row.company || '-')}" class="${ic}" /></div>
              <div><label class="${lc}">Status</label><select name="status" class="${ic}">
                <option value="Hadir" ${row.status === 'Hadir' ? 'selected' : ''}>Hadir</option>
                <option value="Terlambat" ${row.status === 'Terlambat' ? 'selected' : ''}>Terlambat</option>
                <option value="Izin" ${row.status === 'Izin' ? 'selected' : ''}>Izin</option>
              </select></div>
            </div>`;
        } else if (tableName === 'weathers') {
          title = `Edit Cuaca (${row.session_label})`;
          html = `
            <div><label class="${lc}">Sesi Waktu</label><input name="session_label" required value="${escapeHtml(row.session_label)}" class="${ic}" /></div>
            <div><label class="${lc}">Kondisi Cuaca</label><input name="condition" required value="${escapeHtml(row.condition)}" class="${ic}" /></div>
            <div><label class="${lc}">Keterangan</label><input name="detail" required value="${escapeHtml(row.detail)}" class="${ic}" /></div>`;
        } else if (tableName === 'toolboxes') {
          title = 'Edit ToolBox Meeting';
          html = `
            <div><label class="${lc}">Topik Briefing</label><input name="topic" required value="${escapeHtml(row.topic)}" class="${ic}" /></div>
            <div><label class="${lc}">Pembicara</label><input name="speaker" required value="${escapeHtml(row.speaker)}" class="${ic}" /></div>
            <div><label class="${lc}">Peserta</label><input name="participants" required value="${escapeHtml(row.participants)}" class="${ic}" /></div>
            <div><label class="${lc}">Status</label><select name="status" class="${ic}">
              <option value="Terlaksana" ${row.status === 'Terlaksana' ? 'selected' : ''}>Terlaksana</option>
              <option value="Terjadwal" ${row.status === 'Terjadwal' ? 'selected' : ''}>Terjadwal</option>
            </select></div>`;
        }

        if (editModalTitle) editModalTitle.textContent = title;
        editModalFields.innerHTML = html;
        editModal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }

      const closeEditModal = () => { if (editModal) editModal.classList.add('hidden'); };
      const closeEditBtn = document.getElementById('closeEditModalBtn');
      const cancelEditBtn = document.getElementById('cancelEditModalBtn');
      if (closeEditBtn) closeEditBtn.addEventListener('click', closeEditModal);
      if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeEditModal);

      if (editModalForm) {
        editModalForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (!sb || !activeEditMeta) return;
          const { tableName, row } = activeEditMeta;
          const fd = new FormData(editModalForm);
          let upd = {};

          if (tableName === 'daily_reports') {
            upd = { code: fd.get('code'), description: fd.get('description'), status: fd.get('status') };
          } else if (tableName === 'timesheets') {
            const oldCond = row.condition;
            const newCond = fd.get('condition');
            const note = String(fd.get('note') || '').trim() || '-';
            const nowIso = new Date().toISOString();
            upd = {
              unit: fd.get('unit'),
              company: String(fd.get('company') || '-').trim() || '-',
              operator: fd.get('operator'),
              hours: parseFloat(fd.get('hours')) || 0,
              fuel: parseInt(fd.get('fuel'), 10) || 0,
              condition: newCond,
              maintenance_note: note === '-' ? '' : note,
            };
            if (oldCond !== 'Maintenance/Perbaikan' && newCond === 'Maintenance/Perbaikan') {
              upd.maintenance_started_at = nowIso;
              await sb.from('timesheet_logs').insert({
                timesheet_id: row.id,
                project_code: row.project_code || 'PRJ-01',
                unit: upd.unit,
                company: upd.company,
                from_condition: oldCond,
                to_condition: newCond,
                started_at: nowIso,
                duration_label: 'Sedang Perbaikan',
                note,
              });
            } else if (oldCond === 'Maintenance/Perbaikan' && newCond !== 'Maintenance/Perbaikan') {
              const startIso = row.maintenance_started_at || row.created_at || nowIso;
              const durLabel = formatDurationWIB(startIso, nowIso);
              upd.maintenance_started_at = null;
              await sb.from('timesheet_logs').insert({
                timesheet_id: row.id,
                project_code: row.project_code || 'PRJ-01',
                unit: upd.unit,
                company: upd.company,
                from_condition: oldCond,
                to_condition: newCond,
                started_at: startIso,
                ended_at: nowIso,
                duration_label: durLabel,
                note: note !== '-' ? note : 'Perbaikan selesai, unit kembali beroperasi',
              });
            }
          } else if (tableName === 'attendances') {
            upd = {
              name: fd.get('name'),
              role: fd.get('role'),
              company: String(fd.get('company') || '-').trim() || '-',
              status: fd.get('status'),
            };
          } else if (tableName === 'weathers') {
            const cond = String(fd.get('condition') || '');
            upd = {
              session_label: fd.get('session_label'),
              condition: cond,
              detail: fd.get('detail'),
              urgent: cond.toLowerCase().includes('hujan'),
            };
          } else if (tableName === 'toolboxes') {
            upd = {
              topic: fd.get('topic'),
              speaker: fd.get('speaker'),
              participants: fd.get('participants'),
              status: fd.get('status'),
            };
          }

          const { error } = await sb.from(tableName).update(upd).eq('id', row.id);
          if (error) {
            showToast('Gagal menyimpan perubahan: ' + error.message);
            return;
          }
          closeEditModal();
          await loadAllFromSupabase();
          showToast('Perubahan berhasil disimpan');
          switchContent(currentMenu);
        });
      }

      let activeHistoryUnitRow = null;
      const tsHistoryModal = document.getElementById('tsHistoryModal');
      function openTsHistoryModal(row) {
        if (!tsHistoryModal) return;
        activeHistoryUnitRow = row;
        const titleEl = document.getElementById('tsHistoryTitle');
        const subEl = document.getElementById('tsHistorySub');
        const bodyEl = document.getElementById('tsHistoryBody');
        if (titleEl) titleEl.textContent = `Riwayat Status: ${row.unit}`;
        if (subEl) subEl.textContent = `Perusahaan: ${row.company || '-'} • Operator: ${row.operator}`;
        const logs = (appState.timesheetLogs || []).filter((l) => l.timesheet_id === row.id);
        if (bodyEl) {
          if (logs.length === 0) {
            bodyEl.innerHTML = '<p class="text-sm text-slate-500 dark:text-slate-400 text-center py-6">Belum ada riwayat perubahan Maintenance/Perbaikan untuk unit ini.</p>';
          } else {
            bodyEl.innerHTML = logs.map((l) => `
              <div class="p-3.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-700/70 space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-slate-900 dark:text-white">${escapeHtml(l.from_condition)} → ${escapeHtml(l.to_condition)}</span>
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${l.to_condition === 'Operasi' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-[#F97316]/15 text-[#F97316] dark:text-[#FB923C]'}">Durasi: ${escapeHtml(l.duration_label || '-')}</span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300">Mulai: ${escapeHtml(formatDateTimeWIB(l.started_at))} ${l.ended_at ? `• Selesai: ${escapeHtml(formatDateTimeWIB(l.ended_at))}` : ''}</p>
                ${l.note && l.note !== '-' ? `<p class="text-xs text-slate-500 dark:text-slate-400">Catatan: ${escapeHtml(l.note)}</p>` : ''}
              </div>
            `).join('');
          }
        }
        tsHistoryModal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
      const closeTsHistBtn = document.getElementById('closeTsHistoryBtn');
      if (closeTsHistBtn && tsHistoryModal) {
        closeTsHistBtn.addEventListener('click', () => tsHistoryModal.classList.add('hidden'));
      }
      const expTsHistBtn = document.getElementById('exportTsHistoryBtn');
      if (expTsHistBtn) {
        expTsHistBtn.addEventListener('click', () => {
          if (!activeHistoryUnitRow) return;
          const logs = (appState.timesheetLogs || []).filter((l) => l.timesheet_id === activeHistoryUnitRow.id);
          const rows = logs.map((l) => [activeHistoryUnitRow.unit, activeHistoryUnitRow.company || '-', l.from_condition, l.to_condition, formatDateTimeWIB(l.started_at), l.ended_at ? formatDateTimeWIB(l.ended_at) : '-', l.duration_label || '-', l.note || '-']);
          exportCsvFile(`Riwayat-Maintenance-${activeHistoryUnitRow.unit}.csv`, ['Unit', 'Perusahaan', 'Dari Status', 'Ke Status', 'Mulai', 'Selesai', 'Durasi', 'Catatan'], rows);
          showToast('Riwayat unit berhasil diekspor ke Excel');
        });
      }

      updateWIBDateTime();
      setInterval(updateWIBDateTime, 1000);

      // === 9. Inisialisasi Sesi Supabase & Muat Data ===
      if (sb) {
        const { data: sessionData } = await sb.auth.getSession();
        appState.isLoggedIn = Boolean(sessionData && sessionData.session);
        await loadAllFromSupabase();
      }
      updateAuthView();
    });
