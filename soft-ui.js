/* ==========================================================================
   NS AI — SOFT UI INTERACTIONS (DUAL-SIDEBAR, CTRL+K PALETTE, THEME, FADE-UP)
   Giữ nguyên 100% logic hướng nghiệp, tuyển sinh, chatbot & localStorage.
   ========================================================================== */
(function () {
  'use strict';

  const THEME_KEY = 'ns_theme';
  const DRAWER_KEY = 'ns_drawer_collapsed';

  // 1. Apply theme immediately before first paint to avoid flicker
  function getStoredTheme() {
    try {
      const t = localStorage.getItem(THEME_KEY);
      return t === 'light' ? 'light' : 'dark';
    } catch (e) {
      return 'dark';
    }
  }

  function applyTheme(theme) {
    const mode = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', mode);
    try { localStorage.setItem(THEME_KEY, mode); } catch (e) {}
    const iconName = mode === 'light' ? 'moon' : 'sun';
    const labelText = mode === 'light' ? 'Chuyển sang Giao diện Tối' : 'Chuyển sang Giao diện Sáng';
    document.querySelectorAll('.ns-theme-toggle-btn').forEach(btn => {
      btn.setAttribute('title', labelText);
      btn.setAttribute('aria-label', labelText);
      btn.innerHTML = `<i data-lucide="${iconName}"></i>`;
    });
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function toggleNsTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    return next;
  }

  // Apply immediately
  applyTheme(getStoredTheme());
  window.toggleNsTheme = toggleNsTheme;
  window.applyNsTheme = applyTheme;

  function getCurrentPageName() {
    const p = (window.location.pathname || '').split('/').pop() || 'index.html';
    return p.toLowerCase().split(/[?#]/)[0] || 'index.html';
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  // 2. Floating Dual-Sidebar
  function injectDualSidebar() {
    const page = getCurrentPageName();
    if (page === 'dangnhap.html' || page === 'dang-nhap.html') return;
    if (document.getElementById('nsDualSidebar')) return;

    const isCollapsed = (() => {
      try { return localStorage.getItem(DRAWER_KEY) === 'true'; } catch (e) { return false; }
    })();

    const isActive = (files) => files.includes(page) ? 'active' : '';

    const backdrop = document.createElement('div');
    backdrop.id = 'nsSidebarBackdrop';
    backdrop.className = 'ns-sidebar-backdrop';
    backdrop.addEventListener('click', () => toggleMobileSidebar(false));

    const aside = document.createElement('aside');
    aside.id = 'nsDualSidebar';
    aside.className = 'ns-dual-sidebar';
    aside.setAttribute('aria-label', 'Điều hướng NS AI');

    aside.innerHTML = `
      <div class="ns-icon-dock">
        <a href="index.html" class="ns-dock-logo" title="NS AI Trang chủ" aria-label="NS AI Trang chủ">NS</a>
        <a href="index.html" class="ns-dock-btn ${isActive(['index.html', 'thongtin.html', 'sothich.html', 'muctieu.html', 'ketqua.html'])}" title="Trang chủ / Lộ trình 6 bước" aria-label="Trang chủ">
          <i data-lucide="layout-dashboard"></i>
          <span class="ns-dock-label">Trang chủ</span>
        </a>
        <a href="diemso.html" class="ns-dock-btn ${isActive(['diemso.html'])}" title="Nhập điểm &amp; Tổ hợp GDPT 2018" aria-label="Điểm số">
          <i data-lucide="calculator"></i>
          <span class="ns-dock-label">Điểm số</span>
        </a>
        <a href="tinhcach.html" class="ns-dock-btn ${isActive(['tinhcach.html'])}" title="Trắc nghiệm Holland &amp; MBTI" aria-label="Tính cách">
          <i data-lucide="compass"></i>
          <span class="ns-dock-label">Tính cách</span>
        </a>
        <a href="truonghoc.html" class="ns-dock-btn ${isActive(['truonghoc.html'])}" title="Tra cứu 1.250 trường" aria-label="Trường học">
          <i data-lucide="school"></i>
          <span class="ns-dock-label">Trường học</span>
        </a>
        <a href="chatbot.html" class="ns-dock-btn ${isActive(['chatbot.html'])}" title="Chatbot NS AI" aria-label="Chatbot">
          <i data-lucide="message-square"></i>
          <span class="ns-dock-label">Chatbot</span>
        </a>
        <div class="ns-dock-spacer"></div>
        <button type="button" class="ns-dock-btn" onclick="openNsCommandPalette()" title="Tìm kiếm nhanh (Ctrl + K)" aria-label="Tìm kiếm nhanh">
          <i data-lucide="search"></i>
          <span class="ns-dock-label">Tìm</span>
        </button>
        <button type="button" class="ns-dock-btn ns-theme-toggle-btn" onclick="toggleNsTheme()" title="Chuyển giao diện Sáng / Tối" aria-label="Chuyển giao diện Sáng hoặc Tối">
          <i data-lucide="sun"></i>
        </button>
      </div>

      <div id="nsDrawer" class="ns-drawer ${isCollapsed ? 'is-collapsed' : ''}">
        <div class="ns-drawer-header">
          <span class="ns-drawer-title">Không gian NS AI</span>
          <button type="button" id="nsDrawerToggleBtn" class="ns-drawer-toggle" title="Thu gọn / mở rộng menu" aria-label="Thu gọn hoặc mở rộng menu">
            <i data-lucide="${isCollapsed ? 'panel-left-open' : 'panel-left-close'}"></i>
          </button>
        </div>

        <button type="button" class="ns-cmd-trigger" onclick="openNsCommandPalette()">
          <span style="display:inline-flex;align-items:center;gap:6px;"><i data-lucide="search" style="width:14px;height:14px;"></i> Tìm nhanh...</span>
          <kbd>Ctrl K</kbd>
        </button>

        <nav class="ns-drawer-nav">
          <div class="ns-drawer-group">Lộ trình 6 bước</div>
          <a href="index.html" class="ns-drawer-link ${isActive(['index.html'])}"><i data-lucide="home"></i> Tổng quan</a>
          <a href="thongtin.html" class="ns-drawer-link ${isActive(['thongtin.html'])}"><i data-lucide="user"></i> Bước 1: Thông tin</a>
          <a href="diemso.html" class="ns-drawer-link ${isActive(['diemso.html'])}"><i data-lucide="bar-chart-2"></i> Bước 2: Điểm số</a>
          <a href="sothich.html" class="ns-drawer-link ${isActive(['sothich.html'])}"><i data-lucide="heart"></i> Bước 3: Sở thích</a>
          <a href="tinhcach.html" class="ns-drawer-link ${isActive(['tinhcach.html'])}"><i data-lucide="brain"></i> Bước 4: Tính cách</a>
          <a href="muctieu.html" class="ns-drawer-link ${isActive(['muctieu.html'])}"><i data-lucide="target"></i> Bước 5: Mục tiêu</a>
          <a href="ketqua.html" class="ns-drawer-link ${isActive(['ketqua.html'])}"><i data-lucide="sparkles"></i> Bước 6: Kết quả</a>

          <div class="ns-drawer-group">Công cụ</div>
          <a href="truonghoc.html" class="ns-drawer-link ${isActive(['truonghoc.html'])}"><i data-lucide="school"></i> Tra cứu trường</a>
          <a href="chatbot.html" class="ns-drawer-link ${isActive(['chatbot.html'])}"><i data-lucide="bot"></i> Hỏi NS AI</a>
        </nav>
      </div>
    `;

    const mobileFab = document.createElement('button');
    mobileFab.type = 'button';
    mobileFab.className = 'ns-mobile-fab';
    mobileFab.setAttribute('aria-label', 'Mở menu điều hướng');
    mobileFab.innerHTML = '<i data-lucide="menu"></i>';
    mobileFab.addEventListener('click', () => toggleMobileSidebar(true));

    document.body.appendChild(backdrop);
    document.body.appendChild(aside);
    document.body.appendChild(mobileFab);
    document.body.classList.add('ns-has-sidebar');
    if (isCollapsed) document.body.classList.add('ns-sidebar-collapsed');

    const toggleBtn = document.getElementById('nsDrawerToggleBtn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (window.innerWidth < 960) {
          toggleMobileSidebar(false);
          return;
        }
        const drawer = document.getElementById('nsDrawer');
        if (!drawer) return;
        const nextCollapsed = !drawer.classList.contains('is-collapsed');
        drawer.classList.toggle('is-collapsed', nextCollapsed);
        document.body.classList.toggle('ns-sidebar-collapsed', nextCollapsed);
        try { localStorage.setItem(DRAWER_KEY, nextCollapsed ? 'true' : 'false'); } catch (e) {}
        toggleBtn.innerHTML = `<i data-lucide="${nextCollapsed ? 'panel-left-open' : 'panel-left-close'}"></i>`;
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
      });
    }

    // Re-sync expand button inside dock when drawer collapsed
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    applyTheme(getStoredTheme());
  }

  function toggleMobileSidebar(open) {
    const aside = document.getElementById('nsDualSidebar');
    const backdrop = document.getElementById('nsSidebarBackdrop');
    if (!aside || !backdrop) return;
    aside.classList.toggle('mobile-open', Boolean(open));
    backdrop.classList.toggle('open', Boolean(open));
  }
  window.toggleNsMobileSidebar = toggleMobileSidebar;

  // 3. Command Palette (Ctrl + K / Cmd + K)
  const COMMANDS = [
    { id: 'scores', title: 'Nhập điểm GDPT 2018', tag: 'Bước 2', icon: 'calculator', keywords: 'diem so to hop ielts gdpt 2018', action: () => { location.href = 'diemso.html'; } },
    { id: 'quiz', title: 'Làm trắc nghiệm RIASEC & MBTI', tag: 'Bước 4', icon: 'compass', keywords: 'tinh cach riasec holland mbti trac nghiem', action: () => { location.href = 'tinhcach.html'; } },
    { id: 'results', title: 'Xem kết quả định hướng', tag: 'Bước 6', icon: 'sparkles', keywords: 'ket qua nganh nghe cosine xai radar', action: () => { location.href = 'ketqua.html'; } },
    { id: 'schools', title: 'Tra cứu 1.250 trường', tag: 'Dữ liệu', icon: 'school', keywords: 'truong hoc dai hoc diem chuan quoc te vn', action: () => { location.href = 'truonghoc.html'; } },
    { id: 'chat', title: 'Hỏi NS AI', tag: 'Chatbot', icon: 'message-square', keywords: 'chatbot ai tu van huong nghiep tro ly', action: () => { location.href = 'chatbot.html'; } },
    { id: 'print', title: 'Xuất phiếu báo cáo', tag: 'PDF / In', icon: 'printer', keywords: 'xuat bao cao pdf in ket qua report', action: () => {
      if (getCurrentPageName() === 'ketqua.html') {
        closeCommandPalette();
        setTimeout(() => window.print(), 120);
      } else {
        location.href = 'ketqua.html?print=1';
      }
    }},
    { id: 'theme', title: 'Chuyển giao diện Sáng / Tối', tag: 'Theme', icon: 'sun-moon', keywords: 'sang toi light dark mode theme giao dien', action: () => {
      toggleNsTheme();
      closeCommandPalette();
    }},
    { id: 'home', title: 'Trang chủ / Lộ trình 6 bước', tag: 'Trang', icon: 'home', keywords: 'trang chu index lo trinh', action: () => { location.href = 'index.html'; } },
    { id: 'info', title: 'Bước 1: Thông tin cá nhân', tag: 'Bước 1', icon: 'user', keywords: 'thong tin ca nhan lop tinh thanh', action: () => { location.href = 'thongtin.html'; } },
    { id: 'hobbies', title: 'Bước 3: Sở thích & Đam mê', tag: 'Bước 3', icon: 'heart', keywords: 'so thich dam me', action: () => { location.href = 'sothich.html'; } },
    { id: 'goals', title: 'Bước 5: Mục tiêu & Nguyện vọng', tag: 'Bước 5', icon: 'target', keywords: 'muc tieu nguyen vong du hoc', action: () => { location.href = 'muctieu.html'; } }
  ];

  let cmdFiltered = COMMANDS.slice();
  let cmdActiveIndex = 0;

  function ensureCommandPaletteDOM() {
    if (document.getElementById('nsCmdPaletteOverlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'nsCmdPaletteOverlay';
    overlay.innerHTML = `
      <div class="ns-cmd-modal" role="dialog" aria-modal="true" aria-label="Bảng lệnh tìm kiếm nhanh">
        <div class="ns-cmd-search-row">
          <i data-lucide="search"></i>
          <input type="text" id="nsCmdInput" placeholder="Gõ để nhảy nhanh tới chức năng (VD: điểm, RIASEC, trường, sáng/tối)..." autocomplete="off">
          <kbd class="ns-cmd-tag">ESC</kbd>
        </div>
        <div class="ns-cmd-list" id="nsCmdList"></div>
        <div class="ns-cmd-footer">
          <span>↑ ↓ để chọn · Enter để mở</span>
          <span>NS AI Command Palette</span>
        </div>
      </div>
    `;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeCommandPalette();
    });
    document.body.appendChild(overlay);

    const input = document.getElementById('nsCmdInput');
    if (input) {
      input.addEventListener('input', () => {
        renderCommandList(input.value);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (cmdFiltered.length) {
            cmdActiveIndex = (cmdActiveIndex + 1) % cmdFiltered.length;
            highlightActiveCommand();
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (cmdFiltered.length) {
            cmdActiveIndex = (cmdActiveIndex - 1 + cmdFiltered.length) % cmdFiltered.length;
            highlightActiveCommand();
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (cmdFiltered[cmdActiveIndex]) {
            cmdFiltered[cmdActiveIndex].action();
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeCommandPalette();
        }
      });
    }
    renderCommandList('');
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  function renderCommandList(query) {
    const listEl = document.getElementById('nsCmdList');
    if (!listEl) return;
    const q = normalizeText(query).trim();
    cmdFiltered = !q
      ? COMMANDS.slice()
      : COMMANDS.filter(item => normalizeText(`${item.title} ${item.tag} ${item.keywords}`).includes(q));
    cmdActiveIndex = 0;

    if (!cmdFiltered.length) {
      listEl.innerHTML = '<div style="padding:18px;text-align:center;font-size:13px;color:var(--ns-text-muted);">Không tìm thấy chức năng khớp từ khóa.</div>';
      return;
    }

    listEl.innerHTML = cmdFiltered.map((item, idx) => `
      <button type="button" class="ns-cmd-item ${idx === cmdActiveIndex ? 'active' : ''}" data-cmd-idx="${idx}">
        <span class="ns-cmd-item-left">
          <i data-lucide="${item.icon}"></i>
          <span>${item.title}</span>
        </span>
        <span class="ns-cmd-tag">${item.tag}</span>
      </button>
    `).join('');

    listEl.querySelectorAll('.ns-cmd-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cmd-idx'));
        if (cmdFiltered[idx]) cmdFiltered[idx].action();
      });
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  function highlightActiveCommand() {
    const listEl = document.getElementById('nsCmdList');
    if (!listEl) return;
    listEl.querySelectorAll('.ns-cmd-item').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === cmdActiveIndex);
      if (idx === cmdActiveIndex) btn.scrollIntoView({ block: 'nearest' });
    });
  }

  function openCommandPalette() {
    ensureCommandPaletteDOM();
    const overlay = document.getElementById('nsCmdPaletteOverlay');
    const input = document.getElementById('nsCmdInput');
    if (!overlay) return;
    overlay.classList.add('open');
    if (input) {
      input.value = '';
      renderCommandList('');
      setTimeout(() => input.focus(), 20);
    }
  }

  function closeCommandPalette() {
    const overlay = document.getElementById('nsCmdPaletteOverlay');
    if (overlay) overlay.classList.remove('open');
  }

  window.openNsCommandPalette = openCommandPalette;
  window.closeNsCommandPalette = closeCommandPalette;

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
      e.preventDefault();
      const overlay = document.getElementById('nsCmdPaletteOverlay');
      if (overlay && overlay.classList.contains('open')) closeCommandPalette();
      else openCommandPalette();
    } else if (e.key === 'Escape') {
      closeCommandPalette();
      toggleMobileSidebar(false);
    }
  });

  // 4. Subtle fade-up (200ms) on main content & tab switches
  function bindFadeUpTransitions() {
    const main = document.querySelector('main, .admin-page, .auth-container');
    if (main) main.classList.add('ns-fade-up');
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.results-tab-btn, .tab-btn, .filter-btn');
      if (!btn) return;
      setTimeout(() => {
        const activePanel = document.querySelector('.results-tab-panel.active, #panel-careers[style*="block"], #panel-analytics[style*="block"], #panel-admissions[style*="block"], #panel-roadmap[style*="block"]');
        if (activePanel) {
          activePanel.classList.remove('ns-fade-up');
          void activePanel.offsetWidth;
          activePanel.classList.add('ns-fade-up');
        }
      }, 10);
    });
  }

  // 5. Auto print if navigated from Command Palette to ketqua.html?print=1
  function checkAutoPrintParam() {
    if (getCurrentPageName() !== 'ketqua.html') return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('print') === '1') {
        setTimeout(() => window.print(), 700);
      }
    } catch (e) {}
  }

  function initSoftUI() {
    injectDualSidebar();
    ensureCommandPaletteDOM();
    bindFadeUpTransitions();
    checkAutoPrintParam();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSoftUI);
  } else {
    initSoftUI();
  }
})();
