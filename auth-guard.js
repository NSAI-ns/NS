(function () {
  'use strict';

  var REDIRECT_STORAGE_KEY = 'ns_redirect_after_login';
  var LOGIN_PAGES = ['dangnhap.html', 'dang-nhap.html'];
  var PUBLIC_PAGES = ['index.html', 'dangnhap.html', 'dang-nhap.html'];
  var PROTECTED_PAGES = [
    'thongtin.html',
    'diemso.html',
    'sothich.html',
    'tinhcach.html',
    'muctieu.html',
    'ketqua.html',
    'truonghoc.html',
    'chatbot.html',
    'admin.html'
  ];
  var ALLOWED_INTERNAL_PAGES = ['index.html'].concat(PROTECTED_PAGES);

  function getAccountsMapSafe() {
    try {
      var raw = localStorage.getItem('ns_accounts');
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function findAccountCaseInsensitive(accounts, username) {
    if (!username || typeof username !== 'string') return null;
    var target = username.trim().toLowerCase();
    if (!target) return null;
    var keys = Object.keys(accounts);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === target) {
        return accounts[keys[i]];
      }
    }
    return null;
  }

  function getValidAuthenticatedUser() {
    try {
      var raw = localStorage.getItem('ns_current_user');
      if (!raw) return null;
      var trimmed = String(raw).trim();
      if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
        localStorage.removeItem('ns_current_user');
        return null;
      }

      var candidate = null;
      if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') {
        try {
          var parsed = JSON.parse(trimmed);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            localStorage.removeItem('ns_current_user');
            return null;
          }
          if (parsed.role && parsed.role !== 'user' && parsed.role !== 'student' && parsed.role !== 'admin') {
            localStorage.removeItem('ns_current_user');
            return null;
          }
          var pKeys = Object.keys(parsed);
          for (var k = 0; k < pKeys.length; k++) {
            if (/^is/i.test(pKeys[k]) && parsed[pKeys[k]] === true) {
              localStorage.removeItem('ns_current_user');
              return null;
            }
          }
          candidate = typeof parsed.username === 'string' ? parsed.username.trim() : null;
        } catch (err) {
          localStorage.removeItem('ns_current_user');
          return null;
        }
      } else if (trimmed.charAt(0) === '"' && trimmed.charAt(trimmed.length - 1) === '"') {
        try {
          var unquoted = JSON.parse(trimmed);
          candidate = typeof unquoted === 'string' ? unquoted.trim() : null;
        } catch (err2) {
          candidate = trimmed;
        }
      } else {
        candidate = trimmed;
      }

      if (!candidate) {
        localStorage.removeItem('ns_current_user');
        return null;
      }

      var accounts = getAccountsMapSafe();
      var acc = findAccountCaseInsensitive(accounts, candidate);
      if (!acc || !acc.username) {
        localStorage.removeItem('ns_current_user');
        return null;
      }

      return acc.username;
    } catch (e) {
      return null;
    }
  }

  function extractPageName(pathname) {
    var clean = String(pathname || '').split('?')[0].split('#')[0];
    var parts = clean.split('/');
    var last = (parts[parts.length - 1] || '').trim().toLowerCase();
    return last || 'index.html';
  }

  function sanitizeAuthRedirectUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return null;
    var val = rawUrl.trim();
    if (!val) return null;
    if (/[\r\n\0\\]/.test(val)) return null;
    if (/^(?:[a-zA-Z][a-zA-Z\d+.-]*:|\/\/)/.test(val)) return null;

    var qIdx = val.indexOf('?');
    var hIdx = val.indexOf('#');
    var splitIdx = val.length;
    if (qIdx !== -1 && hIdx !== -1) splitIdx = Math.min(qIdx, hIdx);
    else if (qIdx !== -1) splitIdx = qIdx;
    else if (hIdx !== -1) splitIdx = hIdx;

    var pathPart = val.slice(0, splitIdx);
    var suffixPart = val.slice(splitIdx);
    if (pathPart.indexOf('..') !== -1) return null;

    var segs = pathPart.split('/').filter(function (s) { return s && s !== '.'; });
    var fileName = (segs.length ? segs[segs.length - 1] : 'index.html').toLowerCase();

    if (LOGIN_PAGES.indexOf(fileName) !== -1) return null;
    if (ALLOWED_INTERNAL_PAGES.indexOf(fileName) === -1) return null;

    return fileName + suffixPart;
  }

  function getAuthRedirectUrl() {
    try {
      if (window.location && window.location.search) {
        var params = new URLSearchParams(window.location.search);
        var fromQuery = sanitizeAuthRedirectUrl(params.get('redirect'));
        if (fromQuery) return fromQuery;
      }
    } catch (e) {}

    try {
      var fromSession = sanitizeAuthRedirectUrl(sessionStorage.getItem(REDIRECT_STORAGE_KEY));
      if (fromSession) return fromSession;
    } catch (e2) {}

    return 'index.html';
  }

  function consumeAuthRedirectUrl() {
    var target = getAuthRedirectUrl();
    try {
      sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
    } catch (e) {}
    return target || 'index.html';
  }

  window.getAuthRedirectUrl = getAuthRedirectUrl;
  window.consumeAuthRedirectUrl = consumeAuthRedirectUrl;
  window.sanitizeAuthRedirectUrl = sanitizeAuthRedirectUrl;
  window.getValidAuthenticatedUser = getValidAuthenticatedUser;

  var validUser = getValidAuthenticatedUser();
  window.currentUser = validUser;

  var currentPage = extractPageName(window.location ? window.location.pathname : '');

  if (LOGIN_PAGES.indexOf(currentPage) !== -1) {
    // Đang ở trang đăng nhập: tuyệt đối không tự chuyển hướng vòng lặp; chỉ lưu ?redirect hợp lệ nếu có
    try {
      if (window.location && window.location.search) {
        var loginParams = new URLSearchParams(window.location.search);
        var pending = sanitizeAuthRedirectUrl(loginParams.get('redirect'));
        if (pending) {
          sessionStorage.setItem(REDIRECT_STORAGE_KEY, pending);
        }
      }
    } catch (e) {}
    return;
  }

  if (currentPage === 'index.html') {
    // Trang chủ công khai: cho xem giới thiệu, chặn click sang trang chức năng nếu chưa đăng nhập
    document.addEventListener('click', function (ev) {
      if (getValidAuthenticatedUser()) return;
      var targetEl = ev.target && ev.target.closest
        ? ev.target.closest('a[href], [data-auth-target]')
        : null;
      if (!targetEl) return;

      var rawTarget = targetEl.getAttribute('data-auth-target') || targetEl.getAttribute('href') || '';
      if (!rawTarget || rawTarget.charAt(0) === '#' || /^(?:javascript:|mailto:|tel:)/i.test(rawTarget)) return;

      var destBase = extractPageName(rawTarget);
      if (PROTECTED_PAGES.indexOf(destBase) !== -1) {
        var safeDest = sanitizeAuthRedirectUrl(rawTarget) || destBase;
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof ev.stopImmediatePropagation === 'function') {
          ev.stopImmediatePropagation();
        }
        try {
          sessionStorage.setItem(REDIRECT_STORAGE_KEY, safeDest);
        } catch (e) {}
        window.location.href = 'dangnhap.html?redirect=' + encodeURIComponent(safeDest);
      }
    }, true);
    return;
  }

  // Tất cả các trang chức năng còn lại: bắt buộc phải có phiên đăng nhập hợp lệ
  if (!validUser && PUBLIC_PAGES.indexOf(currentPage) === -1) {
    var currentUrl = currentPage + (window.location.search || '') + (window.location.hash || '');
    var safeReturn = sanitizeAuthRedirectUrl(currentUrl) || currentPage;
    try {
      sessionStorage.setItem(REDIRECT_STORAGE_KEY, safeReturn);
    } catch (e) {}
    try {
      if (document.documentElement) {
        document.documentElement.style.display = 'none';
      }
    } catch (e2) {}
    window.location.replace('dangnhap.html?redirect=' + encodeURIComponent(safeReturn));
  }
})();
