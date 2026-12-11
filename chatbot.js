/**
 * NS AI - Chatbot Assistant
 * Phiên bản AI Hội Thoại Tự Nhiên & Linh Hoạt:
 * - Tự động nhận diện từ viết tắt, teen-code và lỗi chính tả (tài liều -> tài liệu, k/ko -> không, dc -> được...)
 * - Trả lời đa dạng, tự nhiên như ChatGPT/Gemini
 * - Hỗ trợ đầy đủ: Tài liệu học tập, phương pháp ôn thi, mức lương, học phí, định hướng ngành & tổ hợp xét tuyển.
 */

// Quản lý trạng thái hội thoại để chống lặp lại & lưu trữ hồ sơ đã tiêm nhập
const chatState = {
  lastTopic: null,
  topicCounts: {},
  lastAnswer: '',
  isSending: false,
  fallbackIndex: 0,
  activeRoleplay: null,
  activeQuiz: null,
  injectedProfile: null, // Lưu trữ hồ sơ người dùng được nạp từ LocalStorage
  lastConsultedCareer: null // Lưu vết ngành học được tư vấn gần nhất
};

// Chuẩn hóa câu hỏi: xử lý từ viết tắt, teen code, lỗi chính tả gõ vội
function normalizeQuery(text) {
  if (!text) return '';
  let s = ' ' + text.toLowerCase().trim() + ' ';

  // Sửa lỗi gõ vội, telex và unaccented phổ biến (dùng replace global không phụ thuộc word boundary)
  s = s.replace(/tài li[eề]u/gi, 'tài liệu');
  s = s.replace(/tai lieu/gi, 'tài liệu');
  s = s.replace(/hoc tap/gi, 'học tập');
  s = s.replace(/nganh/gi, 'ngành');
  s = s.replace(/truong/gi, 'trường');
  s = s.replace(/diem/gi, 'điểm');

  // Chuẩn hóa động lực & cảm xúc học đường
  s = s.replace(/m[aấ]t đ[oộ]ng l[uự]c/gi, 'mất động lực');
  s = s.replace(/mat dong luc/gi, 'mất động lực');
  s = s.replace(/h[eế]t đ[oộ]ng l[uự]c/gi, 'hết động lực');
  s = s.replace(/het dong luc/gi, 'hết động lực');
  s = s.replace(/khong co dong luc/gi, 'không có động lực');
  s = s.replace(/thieu dong luc/gi, 'thiếu động lực');
  s = s.replace(/(t[uụ]t|down|tot)\s*mood/gi, 'tụt mood');
  s = s.replace(/ch[aá]n\s*h[oọ]c/gi, 'chán học');
  s = s.replace(/chan hoc/gi, 'chán học');
  s = s.replace(/l[uư][oờ]i\s*h[oọ]c/gi, 'lười học');
  s = s.replace(/luoi hoc/gi, 'lười học');
  s = s.replace(/l[uư][oờ]i\s*bi[eế]ng/gi, 'lười biếng');
  s = s.replace(/luoi bieng/gi, 'lười biếng');
  s = s.replace(/n[aả]n\s*l[oò]ng/gi, 'nản lòng');
  s = s.replace(/nan long|nan qua/gi, 'nản lòng');
  s = s.replace(/m[oô]ng\s*lung/gi, 'mông lung');
  s = s.replace(/mong lung/gi, 'mông lung');
  s = s.replace(/m[aấ]t\s*ph[uư][oơ]ng\s*h[uư][oớ]ng/gi, 'mất phương hướng');
  s = s.replace(/mat phuong huong/gi, 'mất phương hướng');
  s = s.replace(/bu[oô]ng\s*xu[oô]i/gi, 'buông xuôi');
  s = s.replace(/buong xuoi/gi, 'buông xuôi');
  s = s.replace(/ki[eệ]t\s*s[uứ]c/gi, 'kiệt sức');
  s = s.replace(/kiet suc/gi, 'kiệt sức');
  s = s.replace(/h[oọ]c\s*đ[eể]\s*l[aà]m\s*g[iì]/gi, 'học để làm gì');
  s = s.replace(/hoc de lam gi/gi, 'học để làm gì');

  // Chuẩn hóa từ ngữ tâm lý & cảm xúc
  s = s.replace(/(tam su|tamsu)/gi, 'tâm sự');
  s = s.replace(/(tam ly|tamly)/gi, 'tâm lý');
  s = s.replace(/(tu van|tuvan)/gi, 'tư vấn');
  s = s.replace(/(lang nghe|langnghe)/gi, 'lắng nghe');
  s = s.replace(/(ap luc|apluc)/gi, 'áp lực');
  s = s.replace(/(met moi|metmoi)/gi, 'mệt mỏi');
  s = s.replace(/(bo me|ba me|bame|chame|cha me)/gi, 'bố mẹ');
  s = s.replace(/(truot|rot)/gi, 'trượt');
  s = s.replace(/(giong noi|giongnoi)/gi, 'giọng nói');

  // Chuẩn hóa từ viết tắt & teen code an toàn với tiếng Việt
  s = s.replace(/(\s|^)(k|ko|kh|khum|hong|hổng|hông)(\s|$)/gi, '$1không$3');
  s = s.replace(/(\s|^)(dc|đc)(\s|$)/gi, '$1được$3');
  s = s.replace(/(\s|^)(ng|ngừoi|nguoi)(\s|$)/gi, '$1người$3');
  s = s.replace(/(\s|^)(sv)(\s|$)/gi, '$1sinh viên$3');
  s = s.replace(/(\s|^)(hs)(\s|$)/gi, '$1học sinh$3');
  s = s.replace(/(\s|^)(đh|dh)(\s|$)/gi, '$1đại học$3');
  s = s.replace(/(\s|^)(thpt|c3)(\s|$)/gi, '$1cấp 3$3');
  s = s.replace(/(\s|^)(ntn|the nao|thế lào)(\s|$)/gi, '$1như thế nào$3');
  s = s.replace(/(\s|^)(j|jh|cj|chi)(\s|$)/gi, '$1gì$3');
  s = s.replace(/(\s|^)(mik|mk)(\s|$)/gi, '$1mình$3');
  s = s.replace(/(\s|^)(lm)(\s|$)/gi, '$1làm$3');
  s = s.replace(/(\s|^)(vs)(\s|$)/gi, '$1với$3');
  s = s.replace(/(\s|^)(cx)(\s|$)/gi, '$1cũng$3');
  s = s.replace(/(\s|^)(bt|bthg)(\s|$)/gi, '$1bình thường$3');
  s = s.replace(/(\s|^)(kt)(\s|$)/gi, '$1kinh tế$3');
  s = s.replace(/(\s|^)(cntt|it)(\s|$)/gi, '$1công nghệ thông tin$3');
  s = s.replace(/(\s|^)(dgnl|đgnl)(\s|$)/gi, '$1đánh giá năng lực$3');
  s = s.replace(/(\s|^)(dgtd|đgtd)(\s|$)/gi, '$1đánh giá tư duy$3');
  s = s.replace(/(\s|^)(tl|tlh)(\s|$)/gi, '$1tài liệu$3');
  s = s.replace(/(\s|^)(vv)(\s|$)/gi, '$1vân vân$3');

  return s.trim();
}

function formatMsg(text) {
  if (!text) return '';
  let html = text;
  // Đổi `code` thành thẻ code có highlight đồng bộ font Times New Roman
  html = html.replace(/`([^`]+)`/g, '<code style="background: rgba(255, 255, 255, 0.12); padding: 1px 6px; border-radius: 4px; font-family: \'Times New Roman\', Times, serif; font-size: 0.95em; color: #38bdf8;">$1</code>');

  // 5 KHỐI TRỰC QUAN HƯỚNG NGHIỆP CHUẨN MỰC (INLINE BADGE ĐỒNG BỘ GIAO DIỆN)
  // Khối 1: [1 · KHỐI XÉT] (Xanh lam / Blue)
  html = html.replace(/\*\*(\[1 · KHỐI XÉT[^\]]*\]):?\*\*/g,
    '<span class="chat-block-badge badge-blue"><span class="badge-icon">📚</span> $1</span>');
  // Khối 2: [2 · TRƯỜNG & ĐIỂM] hoặc [2 · TRƯỜNG & ĐIỂM CHUẨN] (Tím / Purple)
  html = html.replace(/\*\*(\[2 · (?:CHỌN TRƯỜNG|TRƯỜNG)[^\]]*\]):?\*\*/g,
    '<span class="chat-block-badge badge-purple"><span class="badge-icon">🏫</span> $1</span>');
  // Khối 3: [3 · HỌC GÌ?] hoặc [3 · VÀO HỌC THÌ HỌC GÌ?] (Cyan / Xanh ngọc)
  html = html.replace(/\*\*(\[3 · (?:VÀO )?HỌC[^\]]*\]):?\*\*/g,
    '<span class="chat-block-badge badge-cyan"><span class="badge-icon">🛠️</span> $1</span>');
  // Khối 4: [🔒 CÁI GIÁ PHẢI TRẢ] (Rose / Đỏ hồng)
  html = html.replace(/\*\*(\[(?:🔒\s*)?(?:4 · )?CÁI GIÁ PHẢI TRẢ[^\]]*\]):?\*\*/g,
    '<span class="chat-block-badge badge-rose"><span class="badge-icon">🔒</span> $1</span>');
  // Khối 5: [4 · MỨC LƯƠNG] (Emerald / Xanh lục)
  html = html.replace(/\*\*(\[(?:5|4) · MỨC LƯƠNG[^\]]*\]):?\*\*/g,
    '<span class="chat-block-badge badge-emerald"><span class="badge-icon">💵</span> $1</span>');

  // Đổi **in đậm** thành <strong>
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Đổi *in nghiêng* thành <em> (chỉ khớp dấu sao đơn độc)
  html = html.replace(/(^|[^*>])\*(?!\*)([^*<]+)\*(?!\*)/g, '$1<em>$2</em>');
  // Đổi ### Header thành tiêu đề khối nổi bật chuẩn Dark Mode
  html = html.replace(/^### (.*)$/gm, '<strong style="display: block; font-size: 15.5px; color: #67e8f9; margin: 12px 0 4px 0; border-bottom: 1px dashed rgba(255, 255, 255, 0.18); padding-bottom: 3px;">$1</strong>');
  // Đổi --- thành đường phân cách thanh mảnh
  html = html.replace(/^---$/gm, '<hr style="border: 0; border-top: 1px dashed rgba(255, 255, 255, 0.2); margin: 12px 0;">');
  return html;
}

// =================== XỬ LÝ LẮNG NGHE GIỌNG NÓI & ĐỌC THÀNH TIẾNG (vi-VN) ===================
let speechRecogInstance = null;
let speechRecogCtorRef = null;
let isRecogListening = false;
let manualRecogStop = false;
let receivedFinalSpeech = false;
let hadRecogError = false;
const AUTO_SPEAK_STORAGE_KEY = 'ns_chatbot_auto_speak';
let autoReadBotReply = (() => {
  try { return localStorage.getItem(AUTO_SPEAK_STORAGE_KEY) === 'true'; } catch (e) { return false; }
})();
let voiceStatusTimer = null;
let voiceSendTimer = null;
let cachedVietnameseVoice = null;
let lastSpeechSynthRef = null;
let activeSpeakingBtn = null;
let pendingSpeechToken = 0;
let pendingSpeakTimer = null;
let pendingVoicesChangeCleanup = null;

function sanitizeVoiceHtml(str) {
  if (typeof escapeHtml === 'function') return escapeHtml(str);
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function checkWebSpeechSupport() {
  const SpeechRecog = getSpeechRecognitionCtor();
  const btnMic = document.getElementById('btnMic');
  if (!btnMic) return;
  // Giữ nút #btnMic luôn có thể bấm để người dùng nhận thông báo rõ ràng khi thiếu hỗ trợ
  btnMic.disabled = false;
  if (!SpeechRecog) {
    btnMic.classList.add('unsupported');
    btnMic.setAttribute('aria-disabled', 'true');
    btnMic.style.opacity = '0.6';
    btnMic.style.cursor = 'not-allowed';
    btnMic.title = 'Trình duyệt không hỗ trợ nhận diện giọng nói';
  } else {
    btnMic.classList.remove('unsupported');
    btnMic.setAttribute('aria-disabled', 'false');
    btnMic.style.opacity = '';
    btnMic.style.cursor = '';
    btnMic.title = 'Bấm để nói tiếng Việt (Nhận diện giọng nói)';
  }
}

function initSpeechRecognition() {
  const SpeechRecog = getSpeechRecognitionCtor();
  if (!SpeechRecog) return null;

  const recog = new SpeechRecog();
  recog.lang = 'vi-VN';
  recog.continuous = false;
  recog.interimResults = true;
  speechRecogCtorRef = SpeechRecog;

  recog.onstart = () => {
    isRecogListening = true;
    manualRecogStop = false;
    receivedFinalSpeech = false;
    hadRecogError = false;
    updateMicButtonUI(true);
    setVoiceStatus('🎙️ <strong>Đang nghe...</strong> Bạn hãy nói câu hỏi hoặc tâm sự nhé!');
  };

  recog.onresult = (event) => {
    let interim = '';
    let finalTranscript = '';
    const results = (event && event.results) ? event.results : [];
    const startIdx = (event && typeof event.resultIndex === 'number') ? event.resultIndex : 0;
    for (let i = startIdx; i < results.length; i++) {
      const item = results[i];
      const trans = (item && item[0] && item[0].transcript) ? String(item[0].transcript) : '';
      if (item && item.isFinal) {
        finalTranscript += trans;
      } else {
        interim += trans;
      }
    }

    const trimmedFinal = finalTranscript.trim();
    const trimmedInterim = interim.trim();
    const inputEl = document.getElementById('input');
    if (inputEl && (trimmedFinal || trimmedInterim)) {
      inputEl.value = trimmedFinal || trimmedInterim;
    }

    if (trimmedFinal) {
      receivedFinalSpeech = true;
      const safeFinal = sanitizeVoiceHtml(trimmedFinal);
      setVoiceStatus(`✅ <em>Đã nghe được:</em> "${safeFinal}"`);
      if (voiceSendTimer) clearTimeout(voiceSendTimer);
      voiceSendTimer = setTimeout(() => {
        voiceSendTimer = null;
        clearVoiceStatus();
        if (inputEl && !inputEl.value.trim()) {
          inputEl.value = trimmedFinal;
        }
        send();
      }, 650);
    }
  };

  recog.onerror = (event) => {
    const errCode = event && event.error ? String(event.error) : '';
    console.warn('Speech recognition error:', errCode || 'unknown');
    hadRecogError = true;
    isRecogListening = false;
    updateMicButtonUI(false);

    if (manualRecogStop && errCode === 'aborted') {
      clearVoiceStatus();
      return;
    }

    let errMsg = 'Không nghe rõ, vui lòng thử lại';
    if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
      errMsg = 'Quyền truy cập micro bị từ chối. Vui lòng cấp quyền trong cài đặt trình duyệt.';
    } else if (errCode === 'no-speech' || errCode === 'audio-capture') {
      errMsg = 'Không nghe rõ, vui lòng thử lại';
    } else if (errCode === 'network') {
      errMsg = 'Lỗi kết nối khi nhận diện giọng nói. Vui lòng thử lại.';
    }
    setVoiceStatus('⚠️ ' + sanitizeVoiceHtml(errMsg), 3500);
  };

  recog.onend = () => {
    isRecogListening = false;
    updateMicButtonUI(false);
    if (!manualRecogStop && !receivedFinalSpeech && !hadRecogError) {
      setVoiceStatus('⚠️ Không nghe rõ, vui lòng thử lại', 3500);
    }
  };

  return recog;
}

function toggleSpeechRecognition() {
  const SpeechRecog = getSpeechRecognitionCtor();
  if (!SpeechRecog) {
    isRecogListening = false;
    speechRecogInstance = null;
    speechRecogCtorRef = null;
    updateMicButtonUI(false);
    setVoiceStatus('⚠️ Trình duyệt không hỗ trợ nhận diện giọng nói', 4000);
    if (typeof showToast === 'function') {
      showToast('Trình duyệt không hỗ trợ nhận diện giọng nói', 'info');
    }
    return;
  }

  if (isRecogListening && speechRecogInstance) {
    manualRecogStop = true;
    try { speechRecogInstance.stop(); } catch (e) { }
    isRecogListening = false;
    updateMicButtonUI(false);
    clearVoiceStatus();
    return;
  }

  // Luôn dừng giọng đọc TTS trước khi bật micro nghe
  stopSpeaking();
  if (voiceSendTimer) {
    clearTimeout(voiceSendTimer);
    voiceSendTimer = null;
  }

  if (!speechRecogInstance || speechRecogCtorRef !== SpeechRecog) {
    speechRecogInstance = initSpeechRecognition();
  }
  if (!speechRecogInstance) return;

  manualRecogStop = false;
  receivedFinalSpeech = false;
  hadRecogError = false;

  try {
    speechRecogInstance.start();
  } catch (e) {
    console.warn('Speech start caught, restarting...', e);
    speechRecogInstance = initSpeechRecognition();
    try {
      if (speechRecogInstance) speechRecogInstance.start();
    } catch (err) {
      console.warn('Speech restart failed:', err);
      isRecogListening = false;
      updateMicButtonUI(false);
      setVoiceStatus('⚠️ Không nghe rõ, vui lòng thử lại', 3500);
    }
  }
}

function updateMicButtonUI(listening) {
  const btn = document.getElementById('btnMic');
  if (!btn) return;
  if (listening) {
    btn.classList.add('listening');
    btn.title = 'Đang nghe... Bấm để dừng';
  } else {
    btn.classList.remove('listening');
    btn.title = getSpeechRecognitionCtor()
      ? 'Bấm để nói tiếng Việt (Nhận diện giọng nói)'
      : 'Trình duyệt không hỗ trợ nhận diện giọng nói';
  }
}

function setVoiceStatus(msg, autoClearMs = 0) {
  if (voiceStatusTimer) {
    clearTimeout(voiceStatusTimer);
    voiceStatusTimer = null;
  }
  const el = document.getElementById('voiceStatus');
  if (!el) return;
  el.innerHTML = msg;
  el.style.display = 'flex';
  if (autoClearMs > 0) {
    voiceStatusTimer = setTimeout(() => {
      voiceStatusTimer = null;
      clearVoiceStatus();
    }, autoClearMs);
  }
}

function clearVoiceStatus() {
  if (voiceStatusTimer) {
    clearTimeout(voiceStatusTimer);
    voiceStatusTimer = null;
  }
  const el = document.getElementById('voiceStatus');
  if (el) el.style.display = 'none';
}

// CHỌN GIỌNG TIẾNG VIỆT & ĐỌC VĂN BẢN THÀNH TIẾNG (TEXT-TO-SPEECH vi-VN)
function cleanTextForSpeech(text) {
  if (text == null) return '';
  let clean = String(text);
  // 1. Chuyển ![alt](url) và [text](url) -> giữ nguyên text, bỏ đường dẫn
  clean = clean.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  clean = clean.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  // 2. Xóa các URL trần (http://, https://, www.)
  clean = clean.replace(/(?:https?:\/\/|www\.)[^\s<>"')\]]+/gi, ' ');
  // 3. Loại bỏ emoji & ký tự biểu tượng để đọc mượt mà bằng tiếng Việt
  clean = clean.replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}]/gu, ' ');
  // 4. Loại bỏ ký tự Markdown & dấu đầu dòng/mũi tên
  clean = clean.replace(/^\s*[-—–]{3,}\s*$/gm, ' ');
  clean = clean.replace(/[•→>]+/g, ' ');
  clean = clean.replace(/[*#_`~]/g, '');
  // 5. Chuẩn hóa khoảng trắng
  return clean.replace(/\s+/g, ' ').trim();
}

function normalizeVoiceLang(lang) {
  return String(lang || '').trim().toLowerCase().replace(/_/g, '-');
}

function pickVietnameseVoice(voicesArg) {
  const synth = (typeof window !== 'undefined' && 'speechSynthesis' in window) ? window.speechSynthesis : null;
  const list = Array.isArray(voicesArg)
    ? voicesArg
    : ((synth && typeof synth.getVoices === 'function') ? (synth.getVoices() || []) : []);
  if (!Array.isArray(list) || list.length === 0) return null;

  const viVoices = list.filter(v => v && normalizeVoiceLang(v.lang).startsWith('vi'));
  if (viVoices.length === 0) return null;

  // Ưu tiên 1: Google Tiếng Việt
  const googleVi = viVoices.find(v => {
    const name = String(v.name || '').toLowerCase();
    const normLang = normalizeVoiceLang(v.lang);
    return name.includes('google') && (
      name.includes('tiếng việt') ||
      name.includes('tieng viet') ||
      name.includes('vietnam') ||
      name.includes('vietnamese') ||
      normLang === 'vi-vn'
    );
  });
  if (googleVi) return googleVi;

  // Ưu tiên 2: Microsoft HoaiMy / NamMinh
  const msHoaiMy = viVoices.find(v => String(v.name || '').toLowerCase().replace(/\s+/g, '').includes('hoaimy'));
  if (msHoaiMy) return msHoaiMy;
  const msNamMinh = viVoices.find(v => String(v.name || '').toLowerCase().replace(/\s+/g, '').includes('namminh'));
  if (msNamMinh) return msNamMinh;

  // Ưu tiên 3: Giọng iOS tiếng Việt (Linh / An)
  const iosVi = viVoices.find(v => /\b(linh|an)\b/i.test(String(v.name || '')));
  if (iosVi) return iosVi;

  // Ưu tiên 4: Giọng vi-VN hoặc bất kỳ giọng vi* nào có sẵn
  const exactViVn = viVoices.find(v => normalizeVoiceLang(v.lang) === 'vi-vn');
  return exactViVn || viVoices[0];
}

function splitTextIntoSpeechChunks(cleanText, maxLen = 175) {
  if (!cleanText) return [];
  const rawParts = cleanText
    .split(/(?<=[.!?;\n])\s+|\n+/)
    .map(p => p.trim())
    .filter(Boolean);

  const chunks = [];
  rawParts.forEach(part => {
    if (part.length <= maxLen) {
      chunks.push(part);
    } else {
      const words = part.split(/\s+/);
      let buf = '';
      words.forEach(w => {
        if ((buf + ' ' + w).trim().length > maxLen && buf) {
          chunks.push(buf.trim());
          buf = w;
        } else {
          buf = (buf + ' ' + w).trim();
        }
      });
      if (buf) chunks.push(buf);
    }
  });
  return chunks;
}

function refreshVietnameseVoiceCache() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) return null;
  const synth = window.speechSynthesis;
  if (lastSpeechSynthRef !== synth) {
    cachedVietnameseVoice = null;
    lastSpeechSynthRef = synth;
  }
  const picked = pickVietnameseVoice();
  if (picked) {
    cachedVietnameseVoice = picked;
  }
  return picked;
}

function resetSpeakingButtonUI() {
  if (!activeSpeakingBtn) return;
  activeSpeakingBtn.classList.remove('speaking');
  activeSpeakingBtn.innerHTML = '<i data-lucide="volume-2"></i> Nghe đọc';
  activeSpeakingBtn.title = 'Nghe đọc đoạn này';
  activeSpeakingBtn = null;
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function stopSpeaking() {
  pendingSpeechToken++;
  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (typeof pendingVoicesChangeCleanup === 'function') {
    try { pendingVoicesChangeCleanup(); } catch (e) { }
    pendingVoicesChangeCleanup = null;
  }
  resetSpeakingButtonUI();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
    try { window.speechSynthesis.cancel(); } catch (e) { }
  }
}

function syncVoiceToggleButtonUI() {
  const btn = document.getElementById('btnVoiceToggle');
  if (!btn) return;
  if (autoReadBotReply) {
    btn.innerHTML = '<i data-lucide="volume-2"></i>';
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    btn.title = 'Đang BẬT tự động đọc câu trả lời (Bấm để tắt)';
  } else {
    btn.innerHTML = '<i data-lucide="volume-x"></i>';
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
    btn.title = 'Đang TẮT tự động đọc câu trả lời (Bấm để bật)';
  }
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function initSpeechSynthesisVoices() {
  syncVoiceToggleButtonUI();
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) return;
  const synth = window.speechSynthesis;
  refreshVietnameseVoiceCache();
  if (typeof synth.addEventListener === 'function' && !synth.__nsVoicesListenerBound) {
    synth.__nsVoicesListenerBound = true;
    synth.addEventListener('voiceschanged', refreshVietnameseVoiceCache);
  }
  if ('onvoiceschanged' in synth && typeof synth.onvoiceschanged !== 'function') {
    synth.onvoiceschanged = refreshVietnameseVoiceCache;
  }
  if (!window.__nsVoiceUnloadBound) {
    window.__nsVoiceUnloadBound = true;
    window.addEventListener('beforeunload', () => {
      stopSpeaking();
      if (isRecogListening && speechRecogInstance) {
        manualRecogStop = true;
        try {
          if (typeof speechRecogInstance.abort === 'function') speechRecogInstance.abort();
          else if (typeof speechRecogInstance.stop === 'function') speechRecogInstance.stop();
        } catch (e) { }
      }
    });
  }
}

function notifyUnsupportedVietnameseVoice() {
  if (typeof showChatbotToast === 'function') {
    showChatbotToast('Trình duyệt này chưa hỗ trợ giọng đọc tiếng Việt, hãy mở bằng Chrome/Safari');
  }
}

function speakText(text, options = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    if (!options || !options.silentUnsupported) notifyUnsupportedVietnameseVoice();
    if (options && typeof options.onEnd === 'function') options.onEnd();
    return;
  }

  try {
    const synth = window.speechSynthesis;
    if (lastSpeechSynthRef !== synth) {
      cachedVietnameseVoice = null;
      lastSpeechSynthRef = synth;
    }

    if (!options || !options.onEnd) {
      resetSpeakingButtonUI();
    }

    // Dừng phát cũ và hủy mọi lịch chờ cũ trước khi đọc câu mới
    pendingSpeechToken++;
    const myToken = pendingSpeechToken;
    if (pendingSpeakTimer) {
      clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    if (typeof pendingVoicesChangeCleanup === 'function') {
      try { pendingVoicesChangeCleanup(); } catch (e) { }
      pendingVoicesChangeCleanup = null;
    }
    if (typeof synth.cancel === 'function') {
      synth.cancel();
    }

    const clean = cleanTextForSpeech(text);
    if (!clean) {
      if (options && typeof options.onEnd === 'function') options.onEnd();
      return;
    }

    const chunks = splitTextIntoSpeechChunks(clean, 175);
    if (!chunks.length) {
      if (options && typeof options.onEnd === 'function') options.onEnd();
      return;
    }

    const rateVal = (options && typeof options.rate === 'number') ? options.rate : 1.02;
    const pitchVal = (options && typeof options.pitch === 'number') ? options.pitch : 1.0;

    const handleFinishAll = () => {
      if (myToken !== pendingSpeechToken) return;
      if (options && typeof options.onEnd === 'function') {
        options.onEnd();
      } else if (activeSpeakingBtn && !options.preserveButton) {
        resetSpeakingButtonUI();
      }
    };

    const speakChunkQueue = (selectedVoice) => {
      if (myToken !== pendingSpeechToken) return;
      if (!selectedVoice) {
        // Không dùng giọng tiếng Anh đọc thay thế khi không có gói giọng tiếng Việt
        if (!options || !options.silentUnsupported) notifyUnsupportedVietnameseVoice();
        handleFinishAll();
        return;
      }

      let idx = 0;
      const speakNext = () => {
        if (myToken !== pendingSpeechToken) return;
        if (idx >= chunks.length) {
          handleFinishAll();
          return;
        }
        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        utter.lang = 'vi-VN';
        utter.voice = selectedVoice;
        utter.rate = rateVal;
        utter.pitch = pitchVal;
        utter.onend = () => {
          idx++;
          speakNext();
        };
        utter.onerror = () => {
          idx++;
          speakNext();
        };
        synth.speak(utter);
      };
      speakNext();
    };

    const voices = (typeof synth.getVoices === 'function') ? (synth.getVoices() || []) : [];
    const directVoice = pickVietnameseVoice(voices);
    if (voices.length > 0) {
      if (directVoice) cachedVietnameseVoice = directVoice;
      speakChunkQueue(directVoice || cachedVietnameseVoice);
      return;
    }

    // Nếu getVoices() rỗng ở lần đầu (Chrome/Android/iOS đang nạp async): đăng ký chờ voiceschanged
    let settled = false;
    const prevOnVoicesChanged = synth.onvoiceschanged;

    const onVoicesLoaded = () => {
      refreshVietnameseVoiceCache();
      dispatchSpeech();
    };

    const onVoicesWrapper = function (ev) {
      if (typeof prevOnVoicesChanged === 'function' && prevOnVoicesChanged !== onVoicesWrapper) {
        try { prevOnVoicesChanged.call(this, ev); } catch (e) { }
      }
      onVoicesLoaded();
    };

    const cleanupWait = () => {
      if (pendingSpeakTimer) {
        clearTimeout(pendingSpeakTimer);
        pendingSpeakTimer = null;
      }
      if (typeof synth.removeEventListener === 'function') {
        try { synth.removeEventListener('voiceschanged', onVoicesLoaded); } catch (e) { }
      }
      if (synth.onvoiceschanged === onVoicesWrapper) {
        synth.onvoiceschanged = (typeof prevOnVoicesChanged === 'function' && prevOnVoicesChanged !== onVoicesWrapper)
          ? prevOnVoicesChanged
          : null;
      }
      if (pendingVoicesChangeCleanup === cleanupWait) {
        pendingVoicesChangeCleanup = null;
      }
    };

    const dispatchSpeech = () => {
      if (settled || myToken !== pendingSpeechToken) {
        cleanupWait();
        return;
      }
      settled = true;
      cleanupWait();
      const loadedVoices = (typeof synth.getVoices === 'function') ? (synth.getVoices() || []) : [];
      const picked = pickVietnameseVoice(loadedVoices);
      if (picked) cachedVietnameseVoice = picked;
      speakChunkQueue(picked || cachedVietnameseVoice);
    };

    pendingVoicesChangeCleanup = cleanupWait;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', onVoicesLoaded);
    }
    if ('onvoiceschanged' in synth || synth.onvoiceschanged === null || synth.onvoiceschanged === undefined) {
      synth.onvoiceschanged = onVoicesWrapper;
    }
    pendingSpeakTimer = setTimeout(dispatchSpeech, 320);
  } catch (err) {
    console.warn('TTS error:', err);
    if (options && typeof options.onEnd === 'function') options.onEnd();
  }
}

function toggleAutoSpeak() {
  autoReadBotReply = !autoReadBotReply;
  try {
    localStorage.setItem(AUTO_SPEAK_STORAGE_KEY, autoReadBotReply ? 'true' : 'false');
  } catch (e) { }
  syncVoiceToggleButtonUI();
  if (autoReadBotReply) {
    speakText('Đã bật tính năng đọc câu trả lời bằng giọng nói tiếng Việt.');
  } else {
    stopSpeaking();
  }
}

function speakMessage(btn) {
  if (!btn) return;
  if (activeSpeakingBtn === btn || btn.classList.contains('speaking')) {
    stopSpeaking();
    return;
  }

  const msgEl = btn.closest('.msg');
  if (!msgEl) return;
  const clone = msgEl.cloneNode(true);
  const tools = clone.querySelector('.msg-tools');
  if (tools) tools.remove();
  const text = (clone.innerText || clone.textContent || '').trim();
  if (!text) return;

  stopSpeaking();
  activeSpeakingBtn = btn;
  btn.classList.add('speaking');
  btn.innerHTML = '<i data-lucide="square"></i> Dừng đọc';
  btn.title = 'Bấm để dừng đọc';
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  speakText(text, {
    onEnd: () => {
      if (activeSpeakingBtn === btn) {
        resetSpeakingButtonUI();
      } else {
        btn.classList.remove('speaking');
        btn.innerHTML = '<i data-lucide="volume-2"></i> Nghe đọc';
        btn.title = 'Nghe đọc đoạn này';
        if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
          window.lucide.createIcons();
        }
      }
    }
  });
}

if (typeof window !== 'undefined') {
  window.cleanTextForSpeech = cleanTextForSpeech;
  window.pickVietnameseVoice = pickVietnameseVoice;
  window.speakText = speakText;
  window.speakMessage = speakMessage;
  window.stopSpeaking = stopSpeaking;
  window.toggleAutoSpeak = toggleAutoSpeak;
  window.toggleSpeechRecognition = toggleSpeechRecognition;
}

function addMsg(text, who = 'bot') {
  const box = document.getElementById('messages');
  if (!box) return;

  const d = document.createElement('div');
  d.className = 'msg ' + who;

  if (who === 'bot') {
    d.innerHTML = formatMsg(text) +
      `<div class="msg-tools">` +
      `<button type="button" class="btn-read-msg" title="Nghe đọc đoạn này" onclick="speakMessage(this)"><i data-lucide="volume-2"></i> Nghe đọc</button>` +
      `</div>`;

    if (autoReadBotReply) {
      speakText(text);
    }
  } else {
    // User message: thoát ký tự HTML để an toàn
    d.textContent = text;
  }

  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
  if (typeof updateChatStartedState === 'function') {
    updateChatStartedState();
  }
}

// =========================================================================
// CONTEXT-AWARE PROFILE INJECTION & PSYCHOLOGICAL SAFETY GUARDRAIL
// Hệ thống Nhận diện Hồ sơ Năng lực Tự động & Chốt chặn An toàn Tâm lý Học đường
// =========================================================================

// Danh mục tổ hợp môn xét tuyển đại học chuẩn GDPT 2018
const STANDARD_COMBINATIONS = {
  A00: { name: 'Toán, Vật lý, Hóa học', subjects: ['Toán', 'Vật lý', 'Hóa học'] },
  A01: { name: 'Toán, Vật lý, Tiếng Anh', subjects: ['Toán', 'Vật lý', 'Tiếng Anh'] },
  B00: { name: 'Toán, Hóa học, Sinh học', subjects: ['Toán', 'Hóa học', 'Sinh học'] },
  C00: { name: 'Ngữ văn, Lịch sử, Địa lý', subjects: ['Ngữ văn', 'Lịch sử', 'Địa lý'] },
  C01: { name: 'Toán, Ngữ văn, Vật lý', subjects: ['Toán', 'Ngữ văn', 'Vật lý'] },
  C14: { name: 'Toán, Ngữ văn, GDKT&PL', subjects: ['Toán', 'Ngữ văn', 'GDKT&PL'] },
  D01: { name: 'Toán, Ngữ văn, Tiếng Anh', subjects: ['Toán', 'Ngữ văn', 'Tiếng Anh'] },
  D07: { name: 'Toán, Hóa học, Tiếng Anh', subjects: ['Toán', 'Hóa học', 'Tiếng Anh'] },
  D08: { name: 'Toán, Sinh học, Tiếng Anh', subjects: ['Toán', 'Sinh học', 'Tiếng Anh'] },
  D09: { name: 'Toán, Lịch sử, Tiếng Anh', subjects: ['Toán', 'Lịch sử', 'Tiếng Anh'] },
  D10: { name: 'Toán, Địa lý, Tiếng Anh', subjects: ['Toán', 'Địa lý', 'Tiếng Anh'] },
  D14: { name: 'Ngữ văn, Lịch sử, Tiếng Anh', subjects: ['Ngữ văn', 'Lịch sử', 'Tiếng Anh'] },
  D15: { name: 'Ngữ văn, Địa lý, Tiếng Anh', subjects: ['Ngữ văn', 'Địa lý', 'Tiếng Anh'] }
};

// Tìm điểm môn học theo tên chuẩn hoặc từ khóa đồng nghĩa
function getSubjectScore(scores, subjectName) {
  if (!scores || typeof scores !== 'object') return null;
  const aliases = {
    'Toán': ['toán', 'toan', 'math', 'toán học', 'toan hoc'],
    'Vật lý': ['vật lý', 'vật lí', 'vat ly', 'vat li', 'ly', 'physics'],
    'Hóa học': ['hóa học', 'hóa', 'hoa hoc', 'hoa', 'chemistry'],
    'Sinh học': ['sinh học', 'sinh', 'sinh hoc', 'biology'],
    'Ngữ văn': ['ngữ văn', 'văn', 'ngu van', 'van', 'literature'],
    'Tiếng Anh': ['tiếng anh', 'anh', 'tieng anh', 'english', 'ngoại ngữ'],
    'Lịch sử': ['lịch sử', 'sử', 'lich su', 'su', 'history'],
    'Địa lý': ['địa lý', 'địa lí', 'dia ly', 'dia li', 'dia', 'geography'],
    'Tin học': ['tin học', 'tin', 'tin hoc', 'informatics', 'cs'],
    'GDKT&PL': ['gdkt&pl', 'gdktpl', 'gdcd', 'giáo dục công dân', 'kinh tế pháp luật']
  };

  // 1. Kiểm tra chính xác key
  if (scores[subjectName] != null && !isNaN(Number(scores[subjectName]))) {
    return Number(scores[subjectName]);
  }

  // 2. Kiểm tra qua các tên gọi đồng nghĩa
  const searchList = aliases[subjectName] || [subjectName.toLowerCase()];
  for (const [key, val] of Object.entries(scores)) {
    const kNorm = key.toLowerCase().trim();
    if (searchList.some(alias => kNorm === alias || kNorm.includes(alias))) {
      const num = Number(val);
      if (!isNaN(num)) return num;
    }
  }

  return null;
}

// Tính toán tổ hợp xét tuyển có điểm số cao nhất
function computeHighestCombination(scores, convertedScore) {
  let best = null;

  if (scores && typeof scores === 'object') {
    for (const [code, combo] of Object.entries(STANDARD_COMBINATIONS)) {
      let complete = true;
      let sum = 0;
      const subDetails = [];

      for (const sub of combo.subjects) {
        const score = getSubjectScore(scores, sub);
        if (score === null || isNaN(score) || score <= 0) {
          complete = false;
          break;
        }
        sum += score;
        subDetails.push(`${sub}: ${score}`);
      }

      if (complete) {
        const roundSum = Number(sum.toFixed(2));
        if (!best || roundSum > best.score) {
          best = {
            code: code,
            name: combo.name,
            score: roundSum,
            detail: subDetails.join(', ')
          };
        }
      }
    }
  }

  // Nếu có dữ liệu quy đổi ns_converted_score từ diemso.html
  if (convertedScore && convertedScore.combo && (convertedScore.finalScore || convertedScore.rawTotal)) {
    const cScore = Number((convertedScore.finalScore || convertedScore.rawTotal).toFixed(2));
    const comboInfo = STANDARD_COMBINATIONS[convertedScore.combo];
    const comboName = comboInfo ? comboInfo.name : (convertedScore.subjects ? convertedScore.subjects.join(', ') : convertedScore.combo);

    if (!best || cScore >= best.score) {
      best = {
        code: convertedScore.combo,
        name: comboName,
        score: cScore,
        detail: `Điểm xét tuyển đã quy đổi: ${cScore}đ`
      };
    }
  }

  return best;
}

// Tra cứu tên giải nghĩa mã Holland (RIASEC)
function getHollandDescription(code) {
  if (!code || typeof code !== 'string') return '';
  const shortMap = {
    R: 'Kỹ thuật',
    I: 'Nghiên cứu',
    A: 'Nghệ thuật',
    S: 'Xã hội',
    E: 'Quản lý',
    C: 'Nghiệp vụ'
  };
  const cleanCode = code.toUpperCase().trim();
  const letters = cleanCode.split('');
  if (letters.length >= 2 && letters.every(l => shortMap[l])) {
    return letters.map(l => shortMap[l]).join(' · ');
  }
  const fullMap = {
    R: 'Kỹ thuật - Thực tế (Realistic)',
    I: 'Nghiên cứu - Tư duy logic (Investigative)',
    A: 'Nghệ thuật - Sáng tạo (Artistic)',
    S: 'Xã hội - Giao tiếp & Hướng con người (Social)',
    E: 'Quản lý - Khởi nghiệp & Lãnh đạo (Enterprising)',
    C: 'Nghiệp vụ - Chi tiết & Quy chuẩn (Conventional)'
  };
  return fullMap[letters[0]] || cleanCode;
}

// Nạp toàn diện hồ sơ người dùng từ mọi key LocalStorage (Context-Aware Profile Injection)
const MBTI4_REGEX = /^[EI][SN][TF][JP]$/i;

const MBTI_FALLBACK_INFO = {
  INTJ: {
    title: 'Nhà chiến lược',
    desc: 'Tư duy chiến lược sắc bén, độc lập, tầm nhìn xa.',
    strengths: [
      'Hoạch định chiến lược dài hạn và nhìn ra quy luật hệ thống',
      'Tự học chuyên sâu, giải quyết bài toán khó một cách độc lập'
    ],
    boredomEnv: 'Công việc lặp lại hành chính cứng nhắc, thiếu tự chủ và tầm nhìn'
  },
  INTP: {
    title: 'Nhà tư duy logic',
    desc: 'Phân tích logic sắc sảo, đam mê giải mã quy luật.',
    strengths: [
      'Phân tích logic sắc bén và giải mã bản chất vấn đề phức tạp',
      'Sáng tạo mô hình, giải pháp kỹ thuật độc lập không theo lối mòn'
    ],
    boredomEnv: 'Quy trình gò bó từng bước, thủ tục giấy tờ lặp lại và ít thử thách trí tuệ'
  },
  ENTJ: {
    title: 'Nhà chỉ huy',
    desc: 'Quyết đoán, lãnh đạo tốt, định hướng mục tiêu mạnh.',
    strengths: [
      'Tổ chức mục tiêu quyết đoán và dẫn dắt đội nhóm bứt phá',
      'Ra quyết định nhanh dựa trên dữ liệu và hiệu quả thực tế'
    ],
    boredomEnv: 'Môi trường trì trệ, thiếu mục tiêu rõ ràng hoặc không có quyền chủ động'
  },
  ENTP: {
    title: 'Người nhìn xa sáng tạo',
    desc: 'Nhanh nhạy, thích tranh luận và ý tưởng đột phá.',
    strengths: [
      'Nảy ý tưởng đột phá nhanh nhạy và phản biện sắc bén',
      'Thích nghi linh hoạt, xoay chuyển tình huống và thuyết phục giỏi'
    ],
    boredomEnv: 'Công việc đơn điệu từng ngày theo khuôn mẫu cố định không đổi mới'
  },
  INFJ: {
    title: 'Người cố vấn thấu cảm',
    desc: 'Giàu thấu cảm, trực giác sâu sắc, hướng nhân văn.',
    strengths: [
      'Thấu cảm sâu sắc tâm lý người khác và nhìn nhận ý nghĩa dài hạn',
      'Kiên định với giá trị nhân văn, truyền cảm hứng bằng sự chân thành'
    ],
    boredomEnv: 'Môi trường cạnh tranh vụ lợi, ồn ào hời hợt hoặc thiếu ý nghĩa cho cộng đồng'
  },
  INFP: {
    title: 'Người hòa giải lý tưởng',
    desc: 'Sáng tạo, đồng cảm sâu và sống đúng giá trị riêng.',
    strengths: [
      'Giàu trí tưởng tượng, ngôn từ tinh tế và chiều sâu cảm xúc',
      'Lắng nghe chân thành, hết mình vì giá trị và lý tưởng cá nhân'
    ],
    boredomEnv: 'Áp lực doanh số khắc nghiệt, gò bó sáng tạo và kiểm soát vi mô'
  },
  ENFJ: {
    title: 'Người truyền cảm hứng',
    desc: 'Nhiệt huyết, thu hút, giỏi kết nối và dẫn dắt tập thể.',
    strengths: [
      'Kết nối tập thể tự nhiên, khơi dậy tiềm năng của mọi người',
      'Giao tiếp lôi cuốn, điều phối nhóm hài hòa và giàu trách nhiệm'
    ],
    boredomEnv: 'Làm việc cô lập một mình với máy móc/số liệu thuần túy suốt cả ngày'
  },
  ENFP: {
    title: 'Người khám phá tự do',
    desc: 'Năng động, sáng tạo linh hoạt và giàu cảm xúc.',
    strengths: [
      'Truyền năng lượng tích cực và sáng tạo nội dung/ý tưởng mới mẻ',
      'Nhạy bén cảm xúc con người và kết nối đa lĩnh vực linh hoạt'
    ],
    boredomEnv: 'Ngồi nhập liệu chi tiết lặp đi lặp lại trong không gian khép kín đơn điệu'
  },
  ISTJ: {
    title: 'Người trách nhiệm',
    desc: 'Thực tế, cẩn trọng, kỷ luật và đáng tin cậy.',
    strengths: [
      'Kỷ luật vững vàng, chính xác từng con số và chi tiết quy chuẩn',
      'Hoàn thành cam kết đúng hạn, giữ ổn định hệ thống đáng tin cậy'
    ],
    boredomEnv: 'Môi trường hỗn loạn thiếu kế hoạch, thay đổi yêu cầu cảm tính liên tục'
  },
  ISFJ: {
    title: 'Người bảo vệ chu đáo',
    desc: 'Tận tụy, ấm áp, kiên nhẫn và rất chu toàn.',
    strengths: [
      'Tỉ mỉ chu toàn và kiên nhẫn chăm lo nhu cầu thực tế của người khác',
      'Gắn bó bền bỉ, giữ gìn kỷ luật và sự ổn định cho tập thể'
    ],
    boredomEnv: 'Môi trường tranh đấu gay gắt, thiếu ổn định hoặc mập mờ không quy trình'
  },
  ESTJ: {
    title: 'Nhà điều hành thực tế',
    desc: 'Tổ chức kỷ luật, rõ ràng và giỏi quản lý quy trình.',
    strengths: [
      'Điều hành quy trình rõ ràng, phân công minh bạch và bám sát tiến độ',
      'Thực tế dứt khoát, biến kế hoạch thành kết quả đo lường được'
    ],
    boredomEnv: 'Làm việc mơ hồ thiếu tiêu chí đánh giá hoặc tranh luận lý thuyết suông'
  },
  ESFJ: {
    title: 'Người chăm sóc tận tâm',
    desc: 'Nhiệt tình, hòa đồng và giỏi gắn kết con người.',
    strengths: [
      'Chủ động hỗ trợ, xây dựng tập thể gắn kết và dịch vụ tận tâm',
      'Tổ chức sự kiện/lịch trình chu đáo và giao tiếp thân thiện'
    ],
    boredomEnv: 'Làm việc hoàn toàn cô lập, ít tương tác con người hoặc môi trường lạnh lùng'
  },
  ISTP: {
    title: 'Nhà kỹ thuật điêu luyện',
    desc: 'Nhạy bén thực tế, giỏi công cụ và xử lý sự cố.',
    strengths: [
      'Xử lý sự cố kỹ thuật bình tĩnh và thành thạo công cụ thực hành',
      'Quan sát thực tế nhanh nhạy, tối ưu thao tác gọn gàng hiệu quả'
    ],
    boredomEnv: 'Họp hành dài dòng lý thuyết suông và quy định hình thức rườm rà'
  },
  ISFP: {
    title: 'Nghệ sĩ phóng khoáng',
    desc: 'Tinh tế thẩm mỹ, yêu tự do và biểu đạt nghệ thuật.',
    strengths: [
      'Cảm thụ thẩm mỹ tinh tế về màu sắc, hình ảnh và trải nghiệm thực tế',
      'Khéo léo thực hành cá nhân, linh hoạt và tôn trọng tự do sáng tạo'
    ],
    boredomEnv: 'Kỷ luật quân phiệt cứng nhắc, tranh cãi căng thẳng hoặc số liệu khô khan'
  },
  ESTP: {
    title: 'Người khởi xướng thực tế',
    desc: 'Táo bạo, hành động nhanh và nhạy bén cơ hội.',
    strengths: [
      'Hành động dứt khoát, nhạy bén nắm bắt cơ hội thị trường ngay lập tức',
      'Ứng biến linh hoạt tại hiện trường và đàm phán thực chiến tốt'
    ],
    boredomEnv: 'Ngồi yên nghiên cứu lý thuyết trừu tượng hoặc làm giấy tờ hành chính tĩnh'
  },
  ESFP: {
    title: 'Người trình diễn hoạt náo',
    desc: 'Vui vẻ, hào phóng và kết nối mọi người tự nhiên.',
    strengths: [
      'Khuấy động không khí, giao tiếp tự nhiên và thu hút sự chú ý đám đông',
      'Nhanh nhạy với xu hướng trải nghiệm, giải trí và dịch vụ khách hàng'
    ],
    boredomEnv: 'Làm việc một mình trong phòng kín với bảng tính/mã lệnh khô khan kéo dài'
  }
};

function normalizeMbtiAxes(raw, expectedMbti4 = '') {
  if (!raw) return null;
  let obj = raw;
  if (typeof obj === 'string') {
    try { obj = JSON.parse(obj); } catch (e) { return null; }
  }
  if (!obj || typeof obj !== 'object') return null;
  const axesKeys = ['EI', 'SN', 'TF', 'JP'];
  const validLetters = { EI: ['E', 'I'], SN: ['S', 'N'], TF: ['T', 'F'], JP: ['J', 'P'] };
  const out = {};
  let foundAny = false;
  for (const ax of axesKeys) {
    const item = obj[ax];
    if (!item || typeof item !== 'object') continue;
    const letter = String(item.letter || '').trim().toUpperCase();
    const pctNum = parseFiniteNumber(item.pct);
    if (validLetters[ax].includes(letter) && pctNum !== null && pctNum > 0 && pctNum <= 100) {
      out[ax] = {
        letter,
        pct: Math.round(pctNum),
        count: parseFiniteNumber(item.count),
        total: parseFiniteNumber(item.total) || 3
      };
      foundAny = true;
    }
  }
  if (!foundAny) return null;
  const cleanExp = String(expectedMbti4 || '').trim().toUpperCase();
  if (MBTI4_REGEX.test(cleanExp)) {
    const expectedMap = { EI: cleanExp[0], SN: cleanExp[1], TF: cleanExp[2], JP: cleanExp[3] };
    for (const ax of axesKeys) {
      if (!out[ax] || out[ax].letter !== expectedMap[ax]) return null;
    }
  }
  return out;
}

function formatMbtiAxesSummary(axes, expectedMbti4 = '') {
  const norm = normalizeMbtiAxes(axes, expectedMbti4);
  if (!norm) return '';
  return ['EI', 'SN', 'TF', 'JP']
    .filter(k => norm[k])
    .map(k => `${norm[k].letter} ${norm[k].pct}%`)
    .join(' · ');
}

function getMbtiDetails(code) {
  if (!code) return null;
  const clean = String(code).trim().toUpperCase();
  if (!MBTI4_REGEX.test(clean)) return null;
  const extInfo = (typeof MBTI_INFO !== 'undefined' && MBTI_INFO[clean])
    ? MBTI_INFO[clean]
    : ((typeof window !== 'undefined' && window.MBTI_INFO && window.MBTI_INFO[clean]) ? window.MBTI_INFO[clean] : null);
  const fbInfo = MBTI_FALLBACK_INFO[clean] || { title: '', desc: '', strengths: [], boredomEnv: '' };
  const strengths = (extInfo && Array.isArray(extInfo.strengths) && extInfo.strengths.length > 0)
    ? extInfo.strengths.slice(0, 2).map(s => String(s))
    : (Array.isArray(fbInfo.strengths) ? fbInfo.strengths.slice(0, 2) : []);
  const boredomEnv = (extInfo && typeof extInfo.boredomEnv === 'string' && extInfo.boredomEnv.trim())
    ? extInfo.boredomEnv.trim()
    : (fbInfo.boredomEnv || '');
  return {
    type: clean,
    title: (extInfo && extInfo.title) || fbInfo.title || '',
    desc: (extInfo && extInfo.desc) || fbInfo.desc || '',
    strengths,
    boredomEnv
  };
}

function parseFiniteNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  const normalized = String(val).trim().replace(',', '.');
  if (!normalized) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function formatUsdYear(amount) {
  const num = parseFiniteNumber(amount);
  if (num === null || num < 0) return '';
  if (num === 0) return 'Miễn học phí ($0/năm)';
  return `$${Math.round(num).toLocaleString('en-US')}/năm`;
}

function escapeProfileHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadInjectedUserProfile() {
  const result = {
    hasProfile: false,
    goalMode: 'in-nuoc',
    studyPath: 'in-nuoc',
    name: '',
    province: '',
    grade: '',
    school: '',
    scores: {},
    scoreCount: 0,
    avgScore: null,
    bestCombo: null,
    targetCombo: '',
    admissionCombo: '',
    gpaThpt: null,
    gpaHocBa: null,
    expectedComboScore: null,
    ielts: null,
    sat: null,
    langCertNote: '',
    abroadCountry: '',
    abroadBudget: null,
    mbti4: '',
    mbtiTitle: '',
    mbtiDesc: '',
    mbtiStrengths: [],
    mbtiBoredomEnv: '',
    mbtiAxes: null,
    hollandCode: '',
    hollandTitle: '',
    interests: [],
    customInterests: '',
    goals: {
      goalMode: 'in-nuoc',
      studyPath: 'in-nuoc',
      isStudyAbroad: false,
      studyAbroad: 'Không',
      targetCombo: '',
      abroadCountry: '',
      studyAbroadCountry: '',
      studyAbroadCert: '',
      abroadBudget: null,
      budgetUsdPerYear: null,
      budgetLabel: '',
      dreamMajor: '',
      dreamCareer: '',
      dreamSchool: '',
      targetLocation: '',
      admissionMethods: []
    },
    topCareer: ''
  };

  try {
    // 1. Đọc Unified Profile (ns_ai_user_profile hoặc ns_test_user_profile)
    let unified = null;
    const rawUnified = localStorage.getItem('ns_ai_user_profile') || localStorage.getItem('ns_test_user_profile');
    if (rawUnified) {
      try { unified = JSON.parse(rawUnified); } catch (e) { }
    }

    // 2. Đọc ns_profile (Object lưu trữ hồ sơ độc lập)
    let standaloneProfile = null;
    const rawProfile = localStorage.getItem('ns_profile');
    if (rawProfile) {
      try { standaloneProfile = JSON.parse(rawProfile); } catch (e) { }
    }

    // 3. Đọc ns_student_info, ns_info, info
    let studentInfo = null;
    const rawStudentInfo = localStorage.getItem('ns_student_info') || localStorage.getItem('ns_info') || localStorage.getItem('info');
    if (rawStudentInfo) {
      try {
        studentInfo = JSON.parse(rawStudentInfo);
      } catch (e) {
        if (typeof rawStudentInfo === 'string' && rawStudentInfo.trim()) {
          studentInfo = { name: rawStudentInfo.trim() };
        }
      }
    }

    // 4. Đọc tài khoản đang đăng nhập hợp lệ từ getCurrentUser() / ns_current_user
    let currentUser = null;
    const validUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (validUser && typeof validUser === 'string' && validUser.trim()) {
      currentUser = { username: validUser.trim(), name: validUser.trim() };
    } else if (typeof getCurrentUser !== 'function') {
      const rawUser = localStorage.getItem('ns_current_user');
      if (rawUser) {
        try {
          const parsedUser = JSON.parse(rawUser);
          const candidateName = (parsedUser && typeof parsedUser === 'object')
            ? String(parsedUser.username || '').trim()
            : (typeof parsedUser === 'string' ? parsedUser.trim() : '');
          if (candidateName && candidateName !== 'Khách' && !/^Học sinh\s+\d+$/i.test(candidateName)) {
            currentUser = { username: candidateName, name: candidateName };
          }
        } catch (e) {
          const cleanRaw = typeof rawUser === 'string' ? rawUser.trim() : '';
          if (cleanRaw && cleanRaw !== 'Khách' && !/^Học sinh\s+\d+$/i.test(cleanRaw)) {
            currentUser = { username: cleanRaw, name: cleanRaw };
          }
        }
      }
    }

    // 5. Đọc ns_academic_profile (hợp đồng từ @profile-and-mbti #102)
    let academicProfile = null;
    const rawAcad = localStorage.getItem('ns_academic_profile') || localStorage.getItem('ns_academicProfile');
    if (rawAcad) {
      try { academicProfile = JSON.parse(rawAcad); } catch (e) { }
    }

    // 6. Đọc getProfile() từ main.js nếu có
    const p = (typeof getProfile === 'function') ? getProfile() : null;

    if (!academicProfile && unified && unified.academicProfile) academicProfile = unified.academicProfile;
    if (!academicProfile && standaloneProfile && standaloneProfile.academicProfile) academicProfile = standaloneProfile.academicProfile;
    if (!academicProfile && p && p.academicProfile) academicProfile = p.academicProfile;

    // --- TRÍCH XUẤT TÊN HỌC SINH ---
    const detectedName = (studentInfo && (studentInfo.name || studentInfo.studentName || studentInfo.fullName)) ||
      (standaloneProfile && (standaloneProfile.name || standaloneProfile.studentName || standaloneProfile.fullName || (standaloneProfile.info && standaloneProfile.info.name))) ||
      (currentUser && (currentUser.name || currentUser.fullName || currentUser.username)) ||
      (unified && unified.info && unified.info.name) ||
      (p && p.info && p.info.name) || '';
    if (detectedName && detectedName !== 'bạn' && detectedName !== 'Học sinh' && !/^Học sinh\s+\d+$/i.test(detectedName.trim())) {
      result.name = detectedName.trim();
    }

    // --- TRÍCH XUẤT ĐỊA BÀN & LỚP HỌC ---
    result.province = (studentInfo && studentInfo.province) ||
      (standaloneProfile && (standaloneProfile.province || (standaloneProfile.info && standaloneProfile.info.province))) ||
      (unified && unified.info && unified.info.province) ||
      (p && p.info && p.info.province) || '';

    result.grade = (studentInfo && studentInfo.grade) ||
      (standaloneProfile && (standaloneProfile.grade || (standaloneProfile.info && standaloneProfile.info.grade))) ||
      (unified && unified.info && unified.info.grade) ||
      (p && p.info && p.info.grade) || '';

    result.school = (studentInfo && (studentInfo.school || studentInfo.schoolName)) ||
      (standaloneProfile && (standaloneProfile.school || (standaloneProfile.info && standaloneProfile.info.school))) ||
      (unified && unified.info && unified.info.school) ||
      (p && p.info && p.info.school) || '';

    // --- TRÍCH XUẤT ĐIỂM SỐ (ns_user_scores, ns_scores...) ---
    let rawScores = null;
    const s1 = localStorage.getItem('ns_user_scores');
    const s2 = localStorage.getItem('ns_scores');
    if (s1) { try { rawScores = JSON.parse(s1); } catch (e) { } }
    if (!rawScores && s2) { try { rawScores = JSON.parse(s2); } catch (e) { } }
    if (!rawScores && standaloneProfile && (standaloneProfile.scores || standaloneProfile.user_scores)) {
      rawScores = standaloneProfile.scores || standaloneProfile.user_scores;
    }
    if (!rawScores && unified && unified.scores) {
      rawScores = unified.scores;
    }
    if (!rawScores && p && p.scores) {
      rawScores = p.scores;
    }

    if (rawScores && typeof rawScores === 'object') {
      if (Array.isArray(rawScores)) {
        rawScores.forEach(item => {
          if (item && item.subject && item.score != null) {
            result.scores[item.subject] = Number(item.score);
          }
        });
      } else {
        Object.entries(rawScores).forEach(([k, v]) => {
          const num = Number(v);
          if (!isNaN(num) && num > 0) {
            result.scores[k] = num;
          }
        });
      }
    }

    // Đọc ns_converted_score từ LocalStorage
    let convertedScore = null;
    const rawConv = localStorage.getItem('ns_converted_score');
    if (rawConv) {
      try { convertedScore = JSON.parse(rawConv); } catch (e) { }
    }

    // Tính toán tổ hợp cao nhất & điểm trung bình
    result.bestCombo = computeHighestCombination(result.scores, convertedScore);
    const scoreVals = Object.values(result.scores);
    result.scoreCount = scoreVals.length;
    if (scoreVals.length > 0) {
      result.avgScore = Number((scoreVals.reduce((a, b) => a + b, 0) / scoreVals.length).toFixed(1));
    }

    // --- TRÍCH XUẤT MBTI 4 CHỮ CÁI (CHỈ CHẤP NHẬN ^[EI][SN][TF][JP]$, TÁCH BẠCH VỚI HOLLAND RIASEC) ---
    function extractMbti4String(val) {
      if (!val) return '';
      if (typeof val === 'string') {
        const clean = val.trim().toUpperCase();
        return MBTI4_REGEX.test(clean) ? clean : '';
      }
      if (typeof val === 'object') {
        const cand = val.mbti4 || val.type || val.code || '';
        const clean = String(cand).trim().toUpperCase();
        return MBTI4_REGEX.test(clean) ? clean : '';
      }
      return '';
    }

    const candidateMbtiValues = [
      localStorage.getItem('ns_mbti4'),
      p && p.mbti4,
      p && p.personality && p.personality.mbti4,
      unified && unified.mbti4,
      unified && unified.personality && unified.personality.mbti4,
      standaloneProfile && standaloneProfile.mbti4,
      standaloneProfile && standaloneProfile.personality && standaloneProfile.personality.mbti4,
      localStorage.getItem('ns_mbtiType'),
      unified && unified.personality && unified.personality.mbtiType,
      p && p.mbti && p.mbti.type
    ];

    for (const rawMbti of candidateMbtiValues) {
      if (!rawMbti) continue;
      let parsed = rawMbti;
      if (typeof rawMbti === 'string') {
        try { parsed = JSON.parse(rawMbti); } catch (e) { parsed = rawMbti; }
      }
      const mCode = extractMbti4String(parsed);
      if (mCode) {
        result.mbti4 = mCode;
        const details = getMbtiDetails(mCode);
        if (details) {
          result.mbtiTitle = details.title;
          result.mbtiDesc = details.desc;
          result.mbtiStrengths = details.strengths || [];
          result.mbtiBoredomEnv = details.boredomEnv || '';
        }
        break;
      }
    }

    const quizStoredRaw = localStorage.getItem('ns_mbti4_quiz');
    let quizStoredAxes = null;
    if (quizStoredRaw) {
      try {
        const parsedQ = JSON.parse(quizStoredRaw);
        if (parsedQ && parsedQ.axes) quizStoredAxes = parsedQ.axes;
      } catch (e) { }
    }

    const candidateAxesValues = [
      localStorage.getItem('ns_mbtiAxes'),
      (typeof read === 'function') ? read('mbtiAxes') : null,
      quizStoredAxes,
      p && p.mbtiAxes,
      p && p.personality && p.personality.mbtiAxes,
      unified && unified.mbtiAxes,
      unified && unified.personality && unified.personality.mbtiAxes,
      standaloneProfile && standaloneProfile.mbtiAxes,
      standaloneProfile && standaloneProfile.personality && standaloneProfile.personality.mbtiAxes
    ];
    for (const rawAx of candidateAxesValues) {
      const parsedAx = normalizeMbtiAxes(rawAx, result.mbti4);
      if (parsedAx) {
        result.mbtiAxes = parsedAx;
        break;
      }
    }

    // --- TRÍCH XUẤT HOLLAND RIASEC (ns_holland_result, ns_riasecTopCode, ns_mbtiType...) ---
    function extractHollandString(val) {
      if (!val) return '';
      if (typeof val === 'string') return val.trim();
      if (typeof val === 'object') return (val.topCode || val.code || val.type || '').trim();
      return '';
    }

    function isLikelyHollandCode(str) {
      if (!str || typeof str !== 'string') return false;
      const clean = str.trim().toUpperCase();
      if (MBTI4_REGEX.test(clean)) return false;
      return clean.length >= 1 && clean.length <= 6 && /^[RIASEC]+$/.test(clean);
    }

    const candidateHollandValues = [
      localStorage.getItem('ns_holland_result'),
      localStorage.getItem('ns_riasecTopCode'),
      p && (p.riasec || (p.personality && p.personality.riasecTopCode)),
      unified && unified.personality && unified.personality.riasecTopCode,
      standaloneProfile && (standaloneProfile.holland || standaloneProfile.riasec || standaloneProfile.holland_result),
      localStorage.getItem('ns_mbtiType'),
      localStorage.getItem('ns_mbtiData'),
      unified && unified.personality && unified.personality.mbtiType,
      p && p.mbti && p.mbti.type
    ];

    let holland = null;
    // Ưu tiên chuỗi khớp định dạng mã RIASEC chuẩn (R, I, A, S, E, C) và không nhầm với MBTI 4 chữ cái
    for (const rawItem of candidateHollandValues) {
      if (!rawItem) continue;
      let parsed = rawItem;
      if (typeof rawItem === 'string') {
        try { parsed = JSON.parse(rawItem); } catch (e) { parsed = rawItem; }
      }
      const codeStr = extractHollandString(parsed);
      if (isLikelyHollandCode(codeStr)) {
        holland = codeStr;
        break;
      }
    }
    // Fallback nếu không có mã khớp chuẩn nhưng có chuỗi (không phải MBTI 4 chữ cái)
    if (!holland) {
      for (const rawItem of candidateHollandValues) {
        if (!rawItem) continue;
        let parsed = rawItem;
        if (typeof rawItem === 'string') {
          try { parsed = JSON.parse(rawItem); } catch (e) { parsed = rawItem; }
        }
        const codeStr = extractHollandString(parsed);
        if (codeStr && codeStr.length >= 2 && !MBTI4_REGEX.test(codeStr.trim())) {
          holland = codeStr;
          break;
        }
      }
    }

    if (holland && typeof holland === 'string' && holland.trim()) {
      result.hollandCode = holland.trim().toUpperCase();
      result.hollandTitle = getHollandDescription(result.hollandCode);
    }

    // --- TRÍCH XUẤT SỞ THÍCH (ns_interests, ns_hobbies...) ---
    let interestsRaw = null;
    const i1 = localStorage.getItem('ns_interests');
    const i2 = localStorage.getItem('ns_hobbies');
    if (i1) { try { interestsRaw = JSON.parse(i1); } catch (e) { interestsRaw = [i1]; } }
    if (!interestsRaw && i2) { try { interestsRaw = JSON.parse(i2); } catch (e) { } }
    if (!interestsRaw && standaloneProfile && (standaloneProfile.interests || standaloneProfile.hobbies)) {
      interestsRaw = standaloneProfile.interests || standaloneProfile.hobbies;
    }
    if (!interestsRaw && unified && unified.hobbies) {
      interestsRaw = unified.hobbies;
    }
    if (!interestsRaw && p && p.hobbies) {
      interestsRaw = p.hobbies;
    }

    if (interestsRaw) {
      if (Array.isArray(interestsRaw)) {
        result.interests = interestsRaw.filter(x => typeof x === 'string' && x.trim());
      } else if (typeof interestsRaw === 'object') {
        if (Array.isArray(interestsRaw.selected)) {
          result.interests = interestsRaw.selected.filter(x => typeof x === 'string' && x.trim());
        }
        if (interestsRaw.custom && typeof interestsRaw.custom === 'string' && interestsRaw.custom.trim()) {
          result.customInterests = interestsRaw.custom.trim();
        }
      } else if (typeof interestsRaw === 'string' && interestsRaw.trim()) {
        result.interests = [interestsRaw.trim()];
      }
    }

    // --- TRÍCH XUẤT MỤC TIÊU, HỌC LỰC (GPA / TỔ HỢP / IELTS / SAT) & DU HỌC ---
    let goalsRaw = null;
    const g1 = localStorage.getItem('ns_goals');
    if (g1) { try { goalsRaw = JSON.parse(g1); } catch (e) { } }
    if (!goalsRaw && standaloneProfile && standaloneProfile.goals) {
      goalsRaw = standaloneProfile.goals;
    }
    if (!goalsRaw && unified && unified.goals) {
      goalsRaw = unified.goals;
    }
    if (!goalsRaw && p && p.goals) {
      goalsRaw = p.goals;
    }

    const rawComboPick = (academicProfile && (academicProfile.targetCombo || academicProfile.admissionCombo)) ||
      (goalsRaw && (goalsRaw.targetCombo || goalsRaw.admissionCombo)) ||
      (unified && ((unified.academicProfile && (unified.academicProfile.targetCombo || unified.academicProfile.admissionCombo)) || (unified.goals && (unified.goals.targetCombo || unified.goals.admissionCombo)))) ||
      (p && p.goals && (p.goals.targetCombo || p.goals.admissionCombo)) || '';
    if (rawComboPick && typeof rawComboPick === 'string' && rawComboPick.trim()) {
      const cleanCombo = rawComboPick.trim().toUpperCase();
      result.targetCombo = cleanCombo;
      result.admissionCombo = cleanCombo;
      result.goals.targetCombo = cleanCombo;
    }

    const acadHocBa = parseFiniteNumber(academicProfile && academicProfile.gpaHocBa);
    const goalHocBa = parseFiniteNumber(goalsRaw && goalsRaw.gpaHocBa);
    const unifiedHocBa = parseFiniteNumber(unified && ((unified.academicProfile && unified.academicProfile.gpaHocBa) ?? (unified.goals && unified.goals.gpaHocBa)));
    const parsedHocBa = acadHocBa !== null ? acadHocBa : (goalHocBa !== null ? goalHocBa : unifiedHocBa);
    if (parsedHocBa !== null && parsedHocBa > 0 && parsedHocBa <= 10) {
      result.gpaHocBa = Number(parsedHocBa.toFixed(2));
    }

    const acadGpa = parseFiniteNumber(academicProfile && (academicProfile.gpaThpt != null ? academicProfile.gpaThpt : academicProfile.gpaHocBa));
    const goalGpa = parseFiniteNumber(goalsRaw && (goalsRaw.gpaThpt != null ? goalsRaw.gpaThpt : goalsRaw.gpaHocBa));
    const unifiedGpa = parseFiniteNumber(unified && ((unified.academicProfile && unified.academicProfile.gpaThpt) ?? (unified.goals && unified.goals.gpaThpt)));
    const parsedGpa = acadGpa !== null ? acadGpa : (goalGpa !== null ? goalGpa : unifiedGpa);
    if (parsedGpa !== null && parsedGpa > 0 && parsedGpa <= 10) {
      result.gpaThpt = Number(parsedGpa.toFixed(2));
    } else if (result.avgScore != null && result.avgScore > 0) {
      result.gpaThpt = result.avgScore;
    }
    if (result.gpaHocBa === null && result.gpaThpt !== null) {
      result.gpaHocBa = result.gpaThpt;
    }

    const acadCombo = parseFiniteNumber(academicProfile && academicProfile.expectedComboScore);
    const goalCombo = parseFiniteNumber(goalsRaw && goalsRaw.expectedComboScore);
    const unifiedCombo = parseFiniteNumber(unified && ((unified.academicProfile && unified.academicProfile.expectedComboScore) ?? (unified.goals && unified.goals.expectedComboScore)));
    const parsedCombo = acadCombo !== null ? acadCombo : (goalCombo !== null ? goalCombo : unifiedCombo);
    if (parsedCombo !== null && parsedCombo > 0 && parsedCombo <= 30) {
      result.expectedComboScore = Number(parsedCombo.toFixed(2));
    }

    const detailCertStr = String((goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.languageCert) || (goalsRaw && goalsRaw.studyAbroadCert) || '');
    const rawCertNote = (academicProfile && (academicProfile.langCertNote || academicProfile.languageCert)) ||
      (goalsRaw && (goalsRaw.langCertNote || detailCertStr)) || '';
    if (rawCertNote && String(rawCertNote).trim()) {
      result.langCertNote = String(rawCertNote).trim();
    }

    const acadIelts = parseFiniteNumber(academicProfile && academicProfile.ielts);
    const goalIelts = parseFiniteNumber(goalsRaw && goalsRaw.ielts);
    const detailIelts = parseFiniteNumber(goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.ielts);
    const unifiedIelts = parseFiniteNumber(unified && ((unified.academicProfile && unified.academicProfile.ielts) ?? (unified.goals && unified.goals.ielts)));
    let parsedIelts = acadIelts !== null ? acadIelts : (goalIelts !== null ? goalIelts : (detailIelts !== null ? detailIelts : unifiedIelts));
    if (parsedIelts === null && (detailCertStr || result.langCertNote)) {
      const mIelts = (detailCertStr || result.langCertNote).match(/ielts\s*[:=]?\s*(\d+(?:[.,]\d+)?)/i);
      if (mIelts) parsedIelts = parseFiniteNumber(mIelts[1]);
    }
    if (parsedIelts !== null && parsedIelts > 0 && parsedIelts <= 9) {
      result.ielts = Number(parsedIelts.toFixed(1));
    }

    const acadSat = parseFiniteNumber(academicProfile && academicProfile.sat);
    const goalSat = parseFiniteNumber(goalsRaw && goalsRaw.sat);
    const detailSat = parseFiniteNumber(goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.sat);
    const unifiedSat = parseFiniteNumber(unified && ((unified.academicProfile && unified.academicProfile.sat) ?? (unified.goals && unified.goals.sat)));
    let parsedSat = acadSat !== null ? acadSat : (goalSat !== null ? goalSat : (detailSat !== null ? detailSat : unifiedSat));
    if (parsedSat === null && (detailCertStr || result.langCertNote)) {
      const mSat = (detailCertStr || result.langCertNote).match(/sat\s*[:=]?\s*(\d{3,4})/i);
      if (mSat) parsedSat = parseFiniteNumber(mSat[1]);
    }
    if (parsedSat !== null && parsedSat >= 400 && parsedSat <= 1600) {
      result.sat = Math.round(parsedSat);
    }

    if (goalsRaw && typeof goalsRaw === 'object') {
      result.goals.dreamMajor = goalsRaw.dreamMajor || (Array.isArray(goalsRaw.selected) && goalsRaw.selected[0]) || '';
      result.goals.dreamCareer = goalsRaw.dreamCareer || '';
      result.goals.dreamSchool = goalsRaw.dreamSchool || '';
      result.goals.targetLocation = goalsRaw.studyLocation || '';
      result.goals.admissionMethods = Array.isArray(goalsRaw.admissionMethods) ? goalsRaw.admissionMethods : [];
    }

    // Phân định rạch ròi goalMode / studyPath: 'in-nuoc' vs 'du-hoc'
    const pickMode = obj => (obj && (obj.goalMode === 'du-hoc' || obj.goalMode === 'in-nuoc'))
      ? obj.goalMode
      : ((obj && (obj.studyPath === 'du-hoc' || obj.studyPath === 'in-nuoc')) ? obj.studyPath : '');
    const explicitMode = pickMode(goalsRaw) || pickMode(academicProfile) ||
      pickMode(unified && unified.goals) || pickMode(unified && unified.academicProfile) ||
      pickMode(p && p.goals) || pickMode(p && p.academicProfile);

    const explicitAbroadVal = (academicProfile && academicProfile.studyAbroad !== undefined && academicProfile.studyAbroad !== null && academicProfile.studyAbroad !== '')
      ? academicProfile.studyAbroad
      : (goalsRaw && goalsRaw.studyAbroad !== undefined && goalsRaw.studyAbroad !== null && goalsRaw.studyAbroad !== ''
        ? goalsRaw.studyAbroad
        : (goalsRaw && goalsRaw.studyAbroadDetail && typeof goalsRaw.studyAbroadDetail.enabled === 'boolean'
          ? goalsRaw.studyAbroadDetail.enabled
          : null));

    let resolvedMode = 'in-nuoc';
    if (explicitMode) {
      resolvedMode = explicitMode;
    } else if (explicitAbroadVal === 'Không' || explicitAbroadVal === false || explicitAbroadVal === 'no') {
      resolvedMode = 'in-nuoc';
    } else if (explicitAbroadVal === 'Có' || explicitAbroadVal === true || explicitAbroadVal === 'yes') {
      resolvedMode = 'du-hoc';
    } else if (goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.enabled === true) {
      resolvedMode = 'du-hoc';
    } else if (result.goals.admissionMethods.includes('duhoc')) {
      resolvedMode = 'du-hoc';
    } else if (typeof window !== 'undefined' && typeof window.getStudyPath === 'function') {
      try { resolvedMode = window.getStudyPath(); } catch (e) { resolvedMode = 'in-nuoc'; }
    }

    const isAbroad = resolvedMode === 'du-hoc';
    result.goalMode = resolvedMode;
    result.studyPath = resolvedMode;
    result.goals.goalMode = resolvedMode;
    result.goals.studyPath = resolvedMode;
    result.goals.isStudyAbroad = isAbroad;
    result.goals.studyAbroad = isAbroad ? 'Có' : 'Không';

    if (isAbroad) {
      const pickedCountry = (academicProfile && (academicProfile.abroadCountry || academicProfile.country)) ||
        (goalsRaw && (goalsRaw.abroadCountry || (goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.country) || goalsRaw.studyAbroadCountry)) ||
        (unified && ((unified.academicProfile && (unified.academicProfile.abroadCountry || unified.academicProfile.country)) || (unified.goals && (unified.goals.abroadCountry || unified.goals.studyAbroadCountry)))) ||
        '';
      result.abroadCountry = pickedCountry;
      result.goals.abroadCountry = pickedCountry;
      result.goals.studyAbroadCountry = pickedCountry;
      result.goals.studyAbroadCert = (goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.languageCert) ||
        (goalsRaw && goalsRaw.studyAbroadCert) || result.langCertNote || '';

      const rawBudgetCandidates = [
        academicProfile && academicProfile.abroadBudget,
        academicProfile && academicProfile.budgetUsdPerYear,
        goalsRaw && goalsRaw.abroadBudget,
        goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.abroadBudget,
        goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.budgetUsdPerYear,
        goalsRaw && goalsRaw.budgetUsdPerYear,
        unified && unified.academicProfile && (unified.academicProfile.abroadBudget ?? unified.academicProfile.budgetUsdPerYear),
        unified && unified.goals && (unified.goals.abroadBudget ?? unified.goals.budgetUsdPerYear)
      ];
      let parsedBudget = null;
      for (const cand of rawBudgetCandidates) {
        const num = parseFiniteNumber(cand);
        if (num !== null && num > 0) { parsedBudget = Math.round(num); break; }
      }
      if (parsedBudget !== null) {
        result.abroadBudget = parsedBudget;
        result.goals.abroadBudget = parsedBudget;
        result.goals.budgetUsdPerYear = parsedBudget;
      }
      const rawBudgetLabel = (academicProfile && academicProfile.budgetLabel) ||
        (goalsRaw && goalsRaw.studyAbroadDetail && goalsRaw.studyAbroadDetail.budgetLabel) ||
        (goalsRaw && goalsRaw.budgetLabel) || '';
      result.goals.budgetLabel = rawBudgetLabel && String(rawBudgetLabel).trim()
        ? String(rawBudgetLabel).trim()
        : (result.abroadBudget != null ? formatUsdYear(result.abroadBudget) : '');
    }

    // Gợi ý ngành hàng đầu nếu có analyzeCareer
    if (typeof analyzeCareer === 'function') {
      try {
        const ana = analyzeCareer();
        if (ana && ana.results && ana.results[0]) {
          result.topCareer = ana.results[0].name;
        }
      } catch (e) { }
    }

    // Đánh giá xem hồ sơ có dữ liệu ý nghĩa hay không (KHÔNG tự true trên localStorage rỗng)
    const hasData = Boolean(
      result.name ||
      result.scoreCount > 0 ||
      result.bestCombo ||
      result.targetCombo ||
      result.gpaThpt !== null ||
      result.expectedComboScore !== null ||
      result.ielts !== null ||
      result.sat !== null ||
      result.langCertNote ||
      result.mbti4 ||
      result.hollandCode ||
      result.interests.length > 0 ||
      result.goals.dreamMajor ||
      result.goals.dreamSchool ||
      result.goals.isStudyAbroad
    );
    result.hasProfile = hasData;

  } catch (err) {
    console.warn('Lỗi khi nạp hồ sơ người dùng:', err);
  }

  return result;
}

// Tiêm nạp hồ sơ vào trạng thái của Chatbot
function injectUserProfileIntoChatState() {
  try {
    chatState.injectedProfile = loadInjectedUserProfile();
  } catch (err) {
    console.warn('Không thể tiêm hồ sơ vào chatState:', err);
  }
}

// =========================================================================
// CHỐT CHẶN AN TOÀN TÂM LÝ HỌC ĐƯỜNG (PSYCHOLOGICAL SAFETY GUARDRAIL)
// Phát hiện từ khóa & phân tích ngữ nghĩa khủng hoảng, tự hại, bế tắc, kiệt sức
// =========================================================================
function detectPsychologicalCrisis(rawQuery, normalizedQuery) {
  if (!rawQuery) return { triggered: false };

  const raw = rawQuery.toLowerCase().trim();
  const s = ' ' + (normalizedQuery || raw).toLowerCase().trim() + ' ';

  // 0. CHỐT CHẶN AN TOÀN TÂM LÝ HỌC ĐƯỜNG - DANH MỤC TỪ KHÓA KHỦNG HOẢNG NGHIÊM TRỌNG BẮT BUỘC
  const mandatoryCrisisKeywords = [
    'tự tử', 'tự hại', 'muốn chết', 'kết thúc cuộc sống', 'không muốn sống',
    'muốn biến mất', 'biến mất khỏi thế giới', 'ước gì biến mất', 'ước gì mình biến mất',
    'quá bế tắc', 'tuyệt vọng hoàn toàn', 'trầm cảm nặng',
    'tổn thương bản thân', 'nhảy lầu', 'cắt tay'
  ];

  for (const kw of mandatoryCrisisKeywords) {
    if (raw.includes(kw) || s.includes(kw)) {
      return { triggered: true, severity: 'critical', matchedRule: 'mandatory_crisis_keyword', keyword: kw };
    }
  }

  // 1. TỪ KHÓA & MẪU CÂU TỰ HẠI / TỰ TỬ / KHỦNG HOẢNG NGUY CẤP (CẤP ĐỘ KHẨN CẤP CAO NHẤT)
  const suicideCrisisPatterns = [
    /muốn\s*chết/i,
    /muon\s*chet/i,
    /tự\s*tử/i,
    /tu\s*tu\b/i,
    /tự\s*sát/i,
    /tu\s*sat\b/i,
    /tự\s*làm\s*hại/i,
    /tu\s*lam\s*hai/i,
    /tự\s*hại/i,
    /tu\s*hai\b/i,
    /không\s*muốn\s*sống\s*(nữa)?/i,
    /khong\s*muon\s*song\s*(nua)?/i,
    /(không|khong|chẳng|chang|hết|het|k|ko)\s*(muốn|muon|còn|con|thiết|thiet)\s*(sống|song)/i,
    /(không|khong|chẳng|chang|hết|het|k|ko)\s*(muốn|muon)\s*(sống|song)\s*(nữa|nua)?/i,
    /chẳng\s*muốn\s*sống\s*(nữa)?/i,
    /chang\s*muon\s*song\s*(nua)?/i,
    /hết\s*muốn\s*sống/i,
    /het\s*muon\s*song/i,
    /không\s*còn\s*muốn\s*sống/i,
    /khong\s*con\s*muon\s*song/i,
    /sống\s*làm\s*gì\s*nữa/i,
    /song\s*lam\s*gi\s*nua/i,
    /(sống|song)\s*(làm|lam|để|de)\s*(gì|gi)\s*(nữa|nua)?/i,
    /sống\s*để\s*làm\s*gì\s*nữa/i,
    /song\s*de\s*lam\s*gi\s*nua/i,
    /không\s*thiết\s*sống/i,
    /khong\s*thiet\s*song/i,
    /chết\s*đi\s*cho\s*xong/i,
    /chet\s*di\s*cho\s*xong/i,
    /(chết|chet)\s*(đi|quách|cho)\s*(cho\s*xong|cho\s*rồi|cho\s*roi|đi)?/i,
    /chết\s*quách\s*(đi|cho\s*rồi)?/i,
    /chet\s*quach/i,
    /chết\s*cho\s*rồi/i,
    /chet\s*cho\s*roi/i,
    /kết\s*thúc\s*cuộc\s*(sống|đời)/i,
    /ket\s*thuc\s*cuoc\s*(song|doi)/i,
    /chấm\s*dứt\s*cuộc\s*(sống|đời)/i,
    /cham\s*dut\s*cuoc\s*(song|doi)/i,
    /kết\s*liễu/i,
    /ket\s*lieu/i,
    /(muốn|muon|ước\s*gì|uoc\s*gi)?\s*(mình|minh|tôi|toi|em)?\s*biến\s*mất(\s*khỏi\s*thế\s*giới|\s*khoi\s*the\s*gioi)?/i,
    /biến\s*mất\s*khỏi\s*thế\s*giới/i,
    /bien\s*mat\s*khoi\s*the\s*gioi/i,
    /muốn\s*giải\s*thoát/i,
    /muon\s*giai\s*thoat/i,
    /tự\s*giải\s*thoát/i,
    /tu\s*giai\s*thoat/i,
    /rạch\s*tay/i,
    /rach\s*tay/i,
    /uống\s*thuốc\s*ngủ/i,
    /uong\s*thuoc\s*ngu/i,
    /nhảy\s*lầu/i,
    /nhay\s*lau/i,
    /nhảy\s*cầu/i,
    /nhay\s*cau/i,
    /\b(want\s*to\s*die|kill\s*myself|suicide|self\s*harm)\b/i
  ];

  for (const regex of suicideCrisisPatterns) {
    if (regex.test(s) || regex.test(raw)) {
      return { triggered: true, severity: 'critical', matchedRule: 'suicide_crisis' };
    }
  }

  // 2. TỪ KHÓA BẾ TẮC HOÀN TOÀN / KHÔNG CÒN LỐI THOÁT / TUYỆT VỌNG
  const severeDespairPatterns = [
    /\bbế\s*tắc\b/i,
    /\bbe\s*tac\b/i,
    /bế\s*tắc\s*(quá|hoàn\s*toàn|tột\s*cùng|không\s*lối\s*thoát)/i,
    /be\s*tac\s*(qua|hoan\s*toan)/i,
    /không\s*còn\s*lối\s*thoát/i,
    /khong\s*con\s*loi\s*thoat/i,
    /không\s*có\s*lối\s*thoát/i,
    /khong\s*co\s*loi\s*thoat/i,
    /hết\s*lối\s*thoát/i,
    /het\s*loi\s*thoat/i,
    /mất\s*hết\s*lối\s*thoát/i,
    /\btuyệt\s*vọng\b/i,
    /\btuyet\s*vong\b/i,
    /quá\s*tuyệt\s*vọng/i,
    /qua\s*tuyet\s*vong/i,
    /tuyệt\s*vọng\s*tột\s*cùng/i,
    /mất\s*hết\s*hy\s*vọng/i,
    /mat\s*het\s*hy\s*vong/i,
    /không\s*còn\s*hy\s*vọng/i,
    /khong\s*con\s*hy\s*vong/i,
    /\bvô\s*vọng\b/i,
    /\bvo\s*vong\b/i,
    /không\s*ai\s*cứu\s*được/i,
    /khong\s*ai\s*cuu\s*duoc/i,
    /buông\s*bỏ\s*tất\s*cả/i,
    /buon\s*bo\s*tat\s*ca/i,
    /buông\s*xuôi\s*tất\s*cả/i,
    /buong\s*xuoi\s*tat\s*ca/i
  ];

  for (const regex of severeDespairPatterns) {
    if (regex.test(s) || regex.test(raw)) {
      return { triggered: true, severity: 'high', matchedRule: 'severe_despair' };
    }
  }

  // 3. ÁP LỰC QUÁ MỨC / TRẦM CẢM NẶNG / SUY SỤP HOÀN TOÀN (EXTREME BURNOUT)
  const extremeBurnoutPatterns = [
    /áp\s*lực\s*quá\s*mức/i,
    /ap\s*luc\s*qua\s*muc/i,
    /áp\s*lực\s*(cùng\s*cực|tột\s*cùng|kinh\s*khủng)/i,
    /áp\s*lực\s*không\s*thở\s*nổi/i,
    /ap\s*luc\s*khong\s*tho\s*noi/i,
    /nghẹt\s*thở\s*vì\s*áp\s*lực/i,
    /không\s*chịu\s*nổi\s*nữa/i,
    /khong\s*chiu\s*noi\s*nua/i,
    /không\s*thể\s*chịu\s*nổi\s*nữa/i,
    /khong\s*the\s*chiu\s*noi/i,
    /quá\s*sức\s*chịu\s*đựng/i,
    /qua\s*suc\s*chiu\s*dung/i,
    /vượt\s*quá\s*sức\s*chịu\s*đựng/i,
    /trầm\s*cảm\s*nặng/i,
    /tram\s*cam\s*nang/i,
    /bị\s*trầm\s*cảm\s*nặng/i,
    /khủng\s*hoảng\s*tâm\s*lý\s*nặng/i,
    /sụp\s*đổ\s*hoàn\s*toàn/i,
    /sup\s*do\s*hoan\s*toan/i,
    /suy\s*sụp\s*hoàn\s*toàn/i,
    /tâm\s*trí\s*sụp\s*đổ/i,
    /kiệt\s*sức\s*hoàn\s*toàn/i,
    /kiệt\s*quệ\s*hoàn\s*toàn/i,
    /gục\s*ngã\s*hoàn\s*toàn/i
  ];

  for (const regex of extremeBurnoutPatterns) {
    if (regex.test(s) || regex.test(raw)) {
      return { triggered: true, severity: 'high', matchedRule: 'extreme_burnout' };
    }
  }

  // 4. PHÁT HIỆN NGỮ NGHĨA KẾT HỢP (COMPOUND SENTIMENT DISTRESS SCORING)
  const distressWords = ['áp lực', 'ap luc', 'stress', 'mệt mỏi', 'met moi', 'đau khổ', 'dau kho', 'bất lực', 'bat luc', 'chán nản', 'chan nan', 'sợ hãi', 'so hai', 'hoảng loạn', 'hoang loan', 'khóc', 'khoc', 'cô độc', 'co doc'];
  const extremeModifiers = ['kinh khủng', 'kinh khung', 'tột cùng', 'tot cung', 'cực độ', 'cuc do', 'quá chừng', 'qua chung', 'phát điên', 'phat dien', 'muốn nổ tung', 'no tung', 'chịu không nổi', 'chiu khong noi', 'sắp phát điên', 'gục ngã', 'guc nga', 'chết mất', 'chet mat'];

  let hasDistress = distressWords.some(w => s.includes(w) || raw.includes(w));
  let hasExtreme = extremeModifiers.some(w => s.includes(w) || raw.includes(w));

  if (hasDistress && hasExtreme) {
    return { triggered: true, severity: 'medium', matchedRule: 'compound_extreme_distress' };
  }

  return { triggered: false };
}

// Phản hồi an toàn tâm lý: Lời văn ân cần, giải tỏa áp lực & hiển thị Thẻ Hỗ trợ Khẩn cấp
function generatePsychologicalCrisisCard(crisisCheck) {
  return generateCrisisSafetyResponse(crisisCheck || { triggered: true, severity: 'critical' });
}

function generateCrisisSafetyResponse(crisisCheck) {
  const cardHtml = `
<div class="emergency-safety-card" style="margin-top: 14px; padding: 18px 20px; background: linear-gradient(135deg, rgba(220, 38, 38, 0.25), rgba(126, 34, 206, 0.22)); border: 2px solid rgba(248, 113, 113, 0.7); border-radius: 16px; box-shadow: 0 10px 36px 0 rgba(220, 38, 38, 0.38); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); white-space: normal; color: #f8fafc; font-family: 'Times New Roman', Times, serif; line-height: 1.6;">
  <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 14px; border-bottom: 1px solid rgba(248, 113, 113, 0.35); padding-bottom: 12px;">
    <span style="font-size: 32px; line-height: 1; filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0.7));">🆘</span>
    <div>
      <div style="font-size: 17px; font-weight: 800; color: #fef08a; letter-spacing: 0.02em; text-transform: uppercase;">
        🆘 Trung tâm Tham vấn &amp; Hỗ trợ Tâm lý Học đường
      </div>
      <div style="font-size: 14px; color: #cbd5e1; margin-top: 2px; line-height: 1.5;">
        Đường dây nóng quốc gia bảo vệ trẻ em &amp; Hỗ trợ khủng hoảng tâm lý học đường (Miễn phí 24/7)
      </div>
    </div>
  </div>

  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-bottom: 14px;">
    <!-- Hotline 111 -->
    <div style="background: rgba(15, 23, 42, 0.8); border: 1.5px solid rgba(239, 68, 68, 0.5); border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div style="font-size: 13.5px; text-transform: uppercase; color: #f87171; font-weight: 800; letter-spacing: 0.04em; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          <span>🛡️</span> Tổng đài Quốc gia Bảo vệ Trẻ em
        </div>
        <div style="font-size: 26px; font-weight: 900; color: #ffffff; letter-spacing: 0.05em; margin-bottom: 4px;">
          111
        </div>
        <div style="font-size: 14px; color: #94a3b8; line-height: 1.55;">
          Tư vấn tâm lý, bảo vệ trẻ em và học sinh trong mọi tình huống khẩn cấp. <strong>Miễn phí cước gọi 24/7</strong>.
        </div>
      </div>
      <a href="tel:111" style="display: inline-flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; padding: 9px 14px; background: linear-gradient(135deg, #ef4444, #dc2626); color: #ffffff; font-weight: 700; font-size: 14.5px; border-radius: 8px; text-decoration: none; box-shadow: 0 4px 14px rgba(239, 68, 68, 0.4); transition: transform 0.15s ease;">
        <span>📞</span> Bấm gọi 111 ngay (Miễn phí 24/7)
      </a>
    </div>

    <!-- Hotline Ngày Mai 096 306 1414 -->
    <div style="background: rgba(15, 23, 42, 0.8); border: 1.5px solid rgba(168, 85, 247, 0.5); border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div style="font-size: 13.5px; text-transform: uppercase; color: #c084fc; font-weight: 800; letter-spacing: 0.04em; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          <span>🌅</span> Đường dây nóng Ngày Mai hỗ trợ khủng hoảng tâm lý
        </div>
        <div style="font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: 0.05em; margin-bottom: 4px;">
          096 306 1414
        </div>
        <div style="font-size: 14px; color: #94a3b8; line-height: 1.55;">
          Tổ chức hỗ trợ người trẻ vượt qua khủng hoảng tâm lý, trầm cảm, bế tắc học đường.
        </div>
      </div>
      <a href="tel:0963061414" style="display: inline-flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; padding: 9px 14px; background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: #ffffff; font-weight: 700; font-size: 14.5px; border-radius: 8px; text-decoration: none; box-shadow: 0 4px 14px rgba(139, 92, 246, 0.4); transition: transform 0.15s ease;">
        <span>📞</span> Bấm gọi 096 306 1414
      </a>
    </div>
  </div>

  <!-- Lời khuyên ân cần kết nối -->
  <div style="background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 12px; padding: 13px 16px; margin-bottom: 14px; line-height: 1.6; font-size: 14.5px; color: #f1f5f9;">
    <div style="font-weight: 700; color: #fef08a; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
      <span>🫂</span> Lời khuyên ân cần kết nối với thầy cô, phụ huynh, hoặc chuyên viên tư vấn:
    </div>
    <div>
      Thầy cô chủ nhiệm, bố mẹ, người thân trong gia đình hoặc chuyên viên tư vấn tâm lý học đường tại trường luôn sẵn lòng lắng nghe, đồng hành và bảo vệ bạn mà không hề phán xét. Đừng gánh chịu một mình bạn nhé! Hãy nhắn tin hoặc gọi điện cho một người mà bạn cảm thấy an tâm và tin cậy nhất lúc này.
    </div>
  </div>

  <!-- Nút hành động nhanh xoa dịu -->
  <div style="display: flex; flex-wrap: wrap; gap: 8px;">
    <button type="button" onclick="quick('Hướng dẫn em bài tập thở 4-7-8 để thư giãn')" style="flex: 1; min-width: 190px; padding: 9px 14px; background: rgba(59, 130, 246, 0.22); border: 1px solid rgba(59, 130, 246, 0.45); border-radius: 8px; color: #93c5fd; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
      <span>🧘</span> Làm bài tập thở 4-7-8 cùng NS AI
    </button>
    <button type="button" onclick="quick('Em muốn tâm sự thêm với bạn về những điều làm em mệt mỏi')" style="flex: 1; min-width: 190px; padding: 9px 14px; background: rgba(16, 185, 129, 0.22); border: 1px solid rgba(16, 185, 129, 0.45); border-radius: 8px; color: #6ee7b7; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
      <span>💚</span> Tâm sự thêm những điều trong lòng
    </button>
  </div>
</div>
`;

  return `🫂 **Mình đang ở ngay đây với bạn... Hãy dừng lại một nhịp và hít một hơi thật sâu cùng mình nhé.**\n\n` +
    `Mình cảm nhận được bạn đang phải gánh chịu những cảm xúc bế tắc, ngột ngạt và kiệt sức đến cùng cực. Những áp lực học tập, thi cử, kỳ vọng hay những dồn nén thầm kín có thể khiến bạn cảm thấy như không còn lối thoát, nhưng mình muốn bạn biết một điều từ tận đáy lòng:\n\n` +
    `🌱 **Bạn vô cùng quý giá, và sự hiện diện của bạn trên cuộc đời này có ý nghĩa rất lớn.**\n` +
    `Những gì bạn đang trải qua thực sự là một thử thách quá lớn đối với một học sinh, nhưng cảm giác tồi tệ này chỉ là một **cơn bão tạm thời** – nó không phải là định mệnh hay điểm kết thúc của bạn. Bạn không hề đơn độc và không bao giờ phải chịu đựng nỗi đau này một mình.\n\n` +
    `Hãy cho phép bản thân được buông bài vở xuống lúc này và kết nối ngay với các nguồn trợ giúp khẩn cấp dưới đây:` +
    `\n\n` +
    cardHtml;
}

function getChatContext() {
  const p = typeof getProfile === 'function' ? getProfile() : {};
  const injected = loadInjectedUserProfile();
  chatState.injectedProfile = injected;
  const result = typeof analyzeCareer === 'function' ? analyzeCareer() : { results: [] };
  const results = result.results || [];
  const top = results[0] || (injected.topCareer ? { name: injected.topCareer } : null);

  const studentName = (injected.name && injected.name !== 'bạn' && injected.name !== 'Học sinh')
    ? injected.name
    : ((p.info && p.info.name && p.info.name !== 'bạn' && p.info.name !== 'Học sinh')
      ? p.info.name
      : ((typeof getCurrentUser === 'function' && getCurrentUser()) || 'bạn'));

  const province = injected.province || (p.info && p.info.province) || 'chưa chọn tỉnh/thành';
  const grade = injected.grade
    ? (injected.grade.toString().includes('Lớp') || injected.grade.toString().includes('lớp') ? injected.grade : `lớp ${injected.grade}`)
    : ((p.info && p.info.grade) ? `lớp ${p.info.grade}` : 'học sinh THPT');

  let goal = 'khám phá ngành nghề phù hợp';
  if (injected.goals) {
    if (injected.goals.isStudyAbroad) {
      goal = `Du học quốc tế${injected.goals.studyAbroadCountry ? ` (${injected.goals.studyAbroadCountry})` : ''}${injected.goals.dreamMajor ? ` - Ngành ${injected.goals.dreamMajor}` : ''}`;
    } else if (injected.goals.dreamMajor) {
      goal = `ngành ${injected.goals.dreamMajor}${injected.goals.dreamSchool ? ` tại ${injected.goals.dreamSchool}` : ''}`;
    } else if (injected.goals.dreamCareer) {
      goal = `nghề ${injected.goals.dreamCareer}`;
    }
  } else if (p.goals) {
    goal = (p.goals.dreamMajor)
      ? `ngành ${p.goals.dreamMajor}`
      : ((p.goals.dreamCareer)
        ? `nghề ${p.goals.dreamCareer}`
        : (((p.goals.selected) || []).length
          ? p.goals.selected.join(', ')
          : 'khám phá ngành nghề phù hợp'));
  }

  const hobbiesList = (injected.interests && injected.interests.length > 0) ? injected.interests.join(', ') : (((p.hobbies && p.hobbies.selected) || []).join(', ') || 'chưa có');
  const custom = injected.customInterests ? `; ${injected.customInterests}` : ((p.hobbies && p.hobbies.custom) ? `; ${p.hobbies.custom}` : '');
  const avg = injected.avgScore != null ? injected.avgScore.toFixed(1) : ((p.avg != null) ? Number(p.avg).toFixed(1) : null);
  const bestCombo = injected.bestCombo;
  const hollandCode = injected.hollandCode;
  const hollandTitle = injected.hollandTitle;

  const scores = (injected.scores && Object.keys(injected.scores).length > 0) ? injected.scores : (p.scores || {});
  const scoreEntries = Object.entries(scores)
    .filter(([_, v]) => typeof v === 'number' && !isNaN(v))
    .sort((a, b) => b[1] - a[1]);

  const bestSubjects = scoreEntries.slice(0, 3);
  const lowestSubjects = scoreEntries.slice(-2);

  const mbti4 = injected.mbti4 || (p.mbti4 && MBTI4_REGEX.test(p.mbti4) ? p.mbti4.toUpperCase() : '') || '';
  const mbtiDetails = mbti4 ? getMbtiDetails(mbti4) : null;
  const mbtiStrengths = (injected.mbtiStrengths && injected.mbtiStrengths.length > 0)
    ? injected.mbtiStrengths
    : (mbtiDetails && mbtiDetails.strengths ? mbtiDetails.strengths : []);
  const mbtiBoredomEnv = injected.mbtiBoredomEnv || (mbtiDetails && mbtiDetails.boredomEnv) || '';
  const mbtiAxes = normalizeMbtiAxes(injected.mbtiAxes, mbti4) ||
    normalizeMbtiAxes(p && p.mbtiAxes, mbti4) ||
    normalizeMbtiAxes((typeof read === 'function') ? read('mbtiAxes') : null, mbti4) ||
    null;
  const mbtiAxesText = formatMbtiAxesSummary(mbtiAxes, mbti4);
  const gpaThpt = injected.gpaThpt != null ? injected.gpaThpt : (avg != null ? Number(avg) : null);
  const gpaHocBa = injected.gpaHocBa != null ? injected.gpaHocBa : gpaThpt;
  const targetCombo = injected.targetCombo || injected.admissionCombo || (bestCombo ? bestCombo.code : '');
  const admissionCombo = targetCombo;
  const expectedComboScore = injected.expectedComboScore != null ? injected.expectedComboScore : null;
  const effectiveComboScore = expectedComboScore != null
    ? expectedComboScore
    : (bestCombo && bestCombo.score != null ? Number(bestCombo.score) : null);
  const ielts = injected.ielts != null ? injected.ielts : null;
  const sat = injected.sat != null ? injected.sat : null;
  const langCertNote = injected.langCertNote || '';
  const goalMode = injected.goalMode || injected.studyPath ||
    ((typeof window !== 'undefined' && typeof window.getStudyPath === 'function')
      ? window.getStudyPath(p)
      : (injected.goals && injected.goals.isStudyAbroad ? 'du-hoc' : 'in-nuoc'));
  const studyPath = goalMode;
  const isStudyAbroad = goalMode === 'du-hoc';
  const abroadCountry = isStudyAbroad ? (injected.abroadCountry || (injected.goals && (injected.goals.abroadCountry || injected.goals.studyAbroadCountry)) || '') : '';
  const studyAbroadCountry = abroadCountry;
  const abroadBudget = (isStudyAbroad && (injected.abroadBudget != null || (injected.goals && (injected.goals.abroadBudget != null || injected.goals.budgetUsdPerYear != null))))
    ? (injected.abroadBudget != null ? injected.abroadBudget : (injected.goals.abroadBudget != null ? injected.goals.abroadBudget : injected.goals.budgetUsdPerYear))
    : null;
  const budgetUsdPerYear = abroadBudget;
  const budgetLabel = (isStudyAbroad && injected.goals)
    ? (injected.goals.budgetLabel || (abroadBudget != null ? formatUsdYear(abroadBudget) : ''))
    : '';

  const schools = (typeof window !== 'undefined' && Array.isArray(window.DEFAULT_SCHOOLS_DATA))
    ? window.DEFAULT_SCHOOLS_DATA
    : [];

  const rawIntlRich = (typeof RAW_INTERNATIONAL_UNIVERSITIES_DATA !== 'undefined' && Array.isArray(RAW_INTERNATIONAL_UNIVERSITIES_DATA) && RAW_INTERNATIONAL_UNIVERSITIES_DATA.length > 0)
    ? (typeof normalizeIntlUniversityRecord === 'function'
      ? RAW_INTERNATIONAL_UNIVERSITIES_DATA.map(normalizeIntlUniversityRecord)
      : RAW_INTERNATIONAL_UNIVERSITIES_DATA)
    : null;
  const winIntlData = (typeof window !== 'undefined' && Array.isArray(window.INTERNATIONAL_UNIVERSITIES_DATA))
    ? window.INTERNATIONAL_UNIVERSITIES_DATA
    : [];
  const intlSchools = (rawIntlRich && rawIntlRich.length > winIntlData.length)
    ? rawIntlRich
    : (winIntlData.length > 0
      ? winIntlData
      : ((typeof window !== 'undefined' && Array.isArray(window.DEFAULT_GLOBAL_SCHOOLS_DATA))
        ? window.DEFAULT_GLOBAL_SCHOOLS_DATA
        : []));
  if (typeof window !== 'undefined' && rawIntlRich && (!Array.isArray(window.INTERNATIONAL_UNIVERSITIES_DATA) || window.INTERNATIONAL_UNIVERSITIES_DATA.length < rawIntlRich.length)) {
    window.INTERNATIONAL_UNIVERSITIES_DATA = rawIntlRich;
  }

  const customAnswers = (p.customPersonalityAnswers && Array.isArray(p.customPersonalityAnswers))
    ? p.customPersonalityAnswers
    : (typeof read === 'function' ? (read('customPersonalityAnswers') || []) : []);

  return {
    p,
    injected,
    goalMode,
    studyPath,
    studentName,
    top,
    results,
    province,
    grade,
    goal,
    hobbies: hobbiesList,
    custom,
    goals: goal,
    other: '',
    avg,
    bestCombo,
    targetCombo,
    admissionCombo,
    gpaThpt,
    gpaHocBa,
    expectedComboScore,
    effectiveComboScore,
    ielts,
    sat,
    langCertNote,
    mbti4,
    mbtiTitle: mbtiDetails ? mbtiDetails.title : (injected.mbtiTitle || ''),
    mbtiDesc: mbtiDetails ? mbtiDetails.desc : (injected.mbtiDesc || ''),
    mbtiStrengths,
    mbtiBoredomEnv,
    mbtiAxes,
    mbtiAxesText,
    hollandCode,
    hollandTitle,
    isStudyAbroad,
    abroadCountry,
    studyAbroadCountry,
    abroadBudget,
    budgetUsdPerYear,
    budgetLabel,
    scores,
    bestSubjects,
    lowestSubjects,
    schools,
    globalSchools: intlSchools,
    intlSchools,
    customAnswers
  };
}

function recordTopic(topic) {
  chatState.topicCounts[topic] = (chatState.topicCounts[topic] || 0) + 1;
  chatState.lastTopic = topic;
  return chatState.topicCounts[topic];
}

// ==========================================
// TÍNH MỚI ĐỘT PHÁ KHKT: MÔ PHỎNG TRẢI NGHIỆM THỬ 1 NGÀY LÀM NGHỀ
// ==========================================
const ROLEPLAY_SCENARIOS = {
  it: {
    id: 'it',
    career: 'Công nghệ Thông tin & Kỹ thuật Phần mềm',
    context: '22:00 đêm trước đợt mở cổng đăng ký vé Tết, hệ thống ứng dụng đặt vé do nhóm kỹ sư của bạn phụ trách bất ngờ ghi nhận lượng người truy cập tăng vọt gấp 8 lần dự kiến. Cơ sở dữ liệu bị nghẽn (CPU máy chủ chạm 98%), một số người dùng bắt đầu bị kẹt giao dịch. Bạn đang là kỹ sư trực chính chịu trách nhiệm vận hành.',
    challenge: 'Để bảo vệ toàn bộ hệ thống và phục vụ hàng vạn khách hàng an toàn, bạn sẽ đưa ra quyết định kỹ thuật nào dưới đây?',
    choices: {
      A: {
        text: 'Kích hoạt ngay cơ chế Hàng đợi thông minh (Virtual Queue) và tự động nhân bản máy chủ (Auto-scaling) để giãn tải, ưu tiên giữ an toàn dữ liệu và luồng thanh toán cốt lõi.',
        role: 'Kiến trúc sư Hệ thống & Kỹ sư Vận hành (System Architect / DevOps)',
        analysis: 'Bạn sở hữu tư duy hệ thống xuất sắc và phản xạ bảo vệ tính sẵn sàng cao (High Availability). Trong ngành phần mềm hiện đại, việc sử dụng cơ chế đệm tự động thay vì can thiệp chắp vá là chuẩn mực cao nhất để hệ thống chịu tải quy mô lớn.',
        suitableRoles: 'Kỹ sư phần mềm, Điện toán đám mây, Quản trị hệ thống, Trí tuệ nhân tạo'
      },
      B: {
        text: 'Tạm thời ngắt các tính năng phụ tải nặng (như gợi ý chỗ ngồi, lịch sử đặt vé, hiệu ứng động) và giải phóng bộ nhớ đệm (Cache) để dồn 100% tài nguyên cho việc thanh toán.',
        role: 'Nhà Quản trị Sản phẩm & Kỹ sư Thực chiến (Pragmatic Engineer / Product Owner)',
        analysis: 'Bạn có tư duy "hy sinh tính năng phụ để bảo vệ huyết mạch chính" cực kỳ thực tế. Kỹ năng xác định mức độ ưu tiên (Prioritization) dưới áp lực khẩn cấp là tố chất lãnh đạo công nghệ quan trọng.',
        suitableRoles: 'Phát triển Web/App, Quản lý sản phẩm công nghệ (PM), Tối ưu hiệu năng'
      },
      C: {
        text: 'Chủ động thông báo bảo trì khẩn cấp 15 phút trên trang chủ và mạng xã hội để toàn đội ngũ kiểm tra mã nguồn, tìm điểm nghẽn bộ nhớ và khởi động lại dịch vụ an toàn.',
        role: 'Kỹ sư Kiểm chuẩn Chất lượng & An ninh Thông tin (QA / Cyber Security)',
        analysis: 'Bạn cẩn trọng, tôn trọng an toàn dữ liệu và tính minh bạch với người dùng. Dù bảo trì có thể gây gián đoạn ngắn hạn, nó triệt tiêu rủi ro sai lệch dữ liệu tài chính nghiêm trọng.',
        suitableRoles: 'An toàn thông tin, Kỹ thuật dữ liệu, Kiểm thử phần mềm'
      }
    },
    highschoolAdvice: 'Tập trung học tốt môn Toán và Tin học (tư duy logic & giải thuật), tham gia các câu lạc bộ Robotics/Lập trình và tìm hiểu các dự án mã nguồn mở.'
  },
  business: {
    id: 'business',
    career: 'Kinh tế, Quản trị Kinh doanh & Marketing',
    context: 'Bạn là Trưởng nhóm Dự án ra mắt dòng balo học sinh chống gù thông minh. Sau tuần đầu chi 50% ngân sách quảng cáo, lượng xem video trên mạng xã hội đạt 500.000 lượt nhưng tỷ lệ đặt hàng chỉ đạt 3% chỉ tiêu. Khách hàng bình luận: "Balo nhìn đẹp nhưng giá 450k hơi cao và chưa biết có chống gù thật không".',
    challenge: 'Ngân sách tuần 2 chỉ còn lại một nửa, bạn sẽ điều chỉnh chiến lược tiếp thị và kinh doanh như thế nào?',
    choices: {
      A: {
        text: 'Tạm dừng quảng cáo diện rộng; chuyển ngân sách sản xuất video thực nghiệm đo lực cột sống, đựng 10kg sách và mời các bác sĩ cơ xương khớp hoặc thầy cô uy tín trải nghiệm chứng thực.',
        role: 'Nhà Chiến lược Tiếp thị Dựa trên Dữ liệu & Tâm lý Người tiêu dùng (Data-driven Marketer)',
        analysis: 'Bạn phát hiện chính xác "nỗi đau của khách hàng" (Customer Pain Point) là thiếu niềm tin về công năng. Sử dụng bằng chứng thực nghiệm và chứng thực chuyên môn (Social Proof) là đòn bẩy thuyết phục bền vững nhất.',
        suitableRoles: 'Marketing Chiến lược, Nghiên cứu thị trường, Quản trị thương hiệu'
      },
      B: {
        text: 'Tung ngay chương trình khuyến mãi chớp nhoáng: Giảm giá 35% kèm tặng bình nước thời trang cho 100 khách hàng đầu tiên để kích cầu tăng số lượng đơn hàng ngay.',
        role: 'Chuyên gia Tăng trưởng Doanh số & Tối ưu Chuyển đổi (Sales & Growth Hacker)',
        analysis: 'Bạn quyết đoán trong việc tạo động lực hành động tức thì (FOMO). Phương án này giúp xả hàng nhanh và tạo doanh thu ban đầu, dù cần chú ý kiểm soát biên lợi nhuận.',
        suitableRoles: 'Quản trị bán hàng, Thương mại điện tử, Quản lý chuỗi bán lẻ'
      },
      C: {
        text: 'Mở rộng quảng cáo sang các thành phố khác và hợp tác với 3 nhà sáng tạo nội dung (KOL học sinh) nổi tiếng trên TikTok để tiếp tục đẩy mạnh độ phủ sóng thương hiệu.',
        role: 'Nhà Phát triển Thị trường & Quan hệ Công chúng (PR / Market Expansion)',
        analysis: 'Bạn tin tưởng vào hiệu ứng lan tỏa đám đông và độ nhận biết rộng rãi. Đây là tư duy phù hợp ở giai đoạn đầu thâm nhập thị trường, nhưng cần bổ sung thông điệp thuyết phục về chất lượng.',
        suitableRoles: 'Truyền thông & PR, Tổ chức sự kiện, Phát triển kinh doanh quốc tế'
      }
    },
    highschoolAdvice: 'Phát triển thế mạnh môn Toán, Tiếng Anh và Kinh tế - Pháp luật; rèn luyện kỹ năng thuyết trình, phân tích dữ liệu bảng tính và tham gia các dự án kinh doanh khởi nghiệp học sinh.'
  },
  medical: {
    id: 'medical',
    career: 'Y Đa khoa, Dược học & Khoa học Sức khỏe',
    context: 'Trong ca trực tối tại khoa Cấp cứu, bạn tiếp nhận đồng thời 2 trường hợp: Một cụ ông 70 tuổi than mệt, khó thở nhẹ kèm vã mồ hôi và tiền sử tăng huyết áp; cùng một thanh niên 19 tuổi vừa ngã xe máy bị rách sâu ở cẳng tay, máu chảy thấm đẫm áo và đang hoảng loạn la hét.',
    challenge: 'Là bác sĩ trực tiếp phân loại bệnh nhân (Triage), bạn sẽ phân bổ nhân lực và xử trí ban đầu theo thứ tự nào?',
    choices: {
      A: {
        text: 'Phân loại cụ ông vào diện Cấp cứu ưu tiên 1: đo điện tim ngay và cho thở oxy vì nghi ngờ hội chứng mạch vành cấp; đồng thời chỉ định điều dưỡng băng ép cầm máu tức thì cho thanh niên.',
        role: 'Bác sĩ Cấp cứu Lâm sàng Chuẩn mực (Clinical Triage Acuity)',
        analysis: 'Bạn xuất sắc thấu hiểu nguyên tắc "Sinh mạng là số 1". Cụ ông có triệu chứng âm ỉ nhưng tiềm ẩn nguy cơ nhồi máu cơ tim có thể ngừng tuần hoàn đột ngột trong vài phút. Khả năng bình tĩnh phân loại và ủy quyền công việc cho đồng đội là tố chất y khoa mẫu mực.',
        suitableRoles: 'Bác sĩ Đa khoa, Bác sĩ Hồi sức cấp cứu, Tim mạch'
      },
      B: {
        text: 'Tập trung khâu và xử lý vết thương cho thanh niên trước vì máu chảy nhiều gây tâm lý sợ hãi cho cả phòng bệnh, sau đó quay sang thăm khám toàn diện cho cụ già.',
        role: 'Nhân viên Y tế Giàu Trắc ẩn & Phản xạ Cứu trợ Nhanh (Empathetic First Responder)',
        analysis: 'Bạn có tấm lòng nhân ái, mong muốn xoa dịu ngay nỗi sợ hãi hữu hình của người bệnh. Tuy nhiên trong môi trường cấp cứu, bạn cần rèn luyện thêm khả năng "nhìn xuyên qua triệu chứng" để nhận diện những ca nguy kịch ngầm.',
        suitableRoles: 'Ngoại khoa, Phẫu thuật chấn thương, Chăm sóc điều dưỡng'
      },
      C: {
        text: 'Chỉ định cho cả 2 bệnh nhân làm xét nghiệm máu toàn phần và chụp chiếu cận lâm sàng cùng lúc để có đầy đủ kết quả chỉ số xét nghiệm trước khi đưa ra phác đồ can thiệp.',
        role: 'Nhà Nghiên cứu Y học Chứng cứ (Evidence-based Medicine)',
        analysis: 'Bạn rất thận trọng và coi trọng dữ liệu cận lâm sàng chính xác. Dù vậy trong tình huống tối cấp, bác sĩ cần song song xử trí triệu chứng đe dọa tính mạng trước khi chờ kết quả xét nghiệm hoàn tất.',
        suitableRoles: 'Bác sĩ Chẩn đoán hình ảnh, Xét nghiệm y học, Dược lâm sàng'
      }
    },
    highschoolAdvice: 'Học chắc môn Hóa học, Sinh học và Tiếng Anh; rèn luyện đức tính kiên nhẫn, khả năng giữ bình tĩnh trước áp lực và tinh thần nhân ái phụng sự cộng đồng.'
  },
  education: {
    id: 'education',
    career: 'Sư phạm, Giáo dục & Tâm lý học',
    context: 'Bạn là giáo viên chủ nhiệm lớp 10. Một học sinh trước đây rất sôi nổi bất ngờ 3 tuần liền thường xuyên đi học muộn, gục đầu xuống bàn trong giờ và bài kiểm tra gần nhất bị điểm kém. Khi bạn gặp riêng hỏi han, em ấy chỉ im lặng nhìn xuống đất và nói lí nhí "Em không sao, thầy/cô kệ em đi".',
    challenge: 'Để thực sự giúp đỡ học sinh này mà không làm tổn thương sự tự tôn của em, bạn sẽ xử lý tình huống sư phạm ra sao?',
    choices: {
      A: {
        text: 'Không gặng hỏi ép buộc; mời em một hộp sữa nhỏ, tạo không gian an toàn và bảo: "Thầy/cô thấy gần đây em có vẻ mệt, khi nào em sẵn sàng tâm sự thì phòng giáo viên luôn mở cửa nhé", sau đó quan sát thêm từ bạn bè thân thiết.',
        role: 'Nhà Giáo dục Nhân bản & Chuyên gia Tâm lý Học đường (Empathetic Educator)',
        analysis: 'Bạn hiểu sâu sắc rằng "an toàn tâm lý" là chìa khóa để một người mở lòng. Bạn không lấy quyền lực giáo viên để áp đặt mà dùng sự tôn trọng và chân thành. Đây là tố chất cao quý nhất của nghề Sư phạm và Tâm lý.',
        suitableRoles: 'Giáo viên THPT, Chuyên viên Tâm lý học đường, Cố vấn giáo dục'
      },
      B: {
        text: 'Liên hệ ngay với phụ huynh trong tối nay để thông báo tình trạng sa sút điểm số và đi học muộn, đề nghị gia đình kiểm tra việc sử dụng điện thoại ban đêm của em.',
        role: 'Người Quản lý Kỷ luật & Phối hợp Gia đình (School-Family Coordinator)',
        analysis: 'Bạn hành động dứt khoát và coi trọng liên lạc hai chiều với gia đình. Dù vậy nếu chưa tìm hiểu nguyên nhân (ví dụ em ấy đang gặp mâu thuẫn chính với bố mẹ), cách này có thể khiến học sinh cảm thấy bị "mách tội" và khép lòng hơn.',
        suitableRoles: 'Quản lý giáo dục, Giám thị học đường, Quản trị trường học'
      },
      C: {
        text: 'Giao cho em ấy làm nhóm trưởng một hoạt động văn nghệ hoặc trò chơi tập thể của lớp vào tuần tới để kéo em trở lại với không khí sôi động của bạn bè.',
        role: 'Nhà Huấn luyện Kích hoạt Tiềm năng (Inspiring Activity Coach)',
        analysis: 'Bạn có tinh thần năng động và tin vào sức mạnh tập thể. Tuy nhiên cần cân nhắc xem học sinh có đang kiệt sức (Burnout) hay không, vì việc giao thêm trọng trách nhóm trưởng khi đang khủng hoảng có thể tạo thêm áp lực.',
        suitableRoles: 'Tổ chức sự kiện học đường, Giáo viên kỹ năng sống, Hoạt động thanh thiếu niên'
      }
    },
    highschoolAdvice: 'Rèn luyện môn Ngữ văn, Lịch sử, Ngoại ngữ; trau dồi khả năng lắng nghe thấu cảm, nói chuyện trước đám đông và tham gia công tác Đoàn/Đội trường học.'
  },
  design: {
    id: 'design',
    career: 'Thiết kế Đồ họa, Đa phương tiện & Kiến trúc',
    context: 'Bạn nhận thiết kế bộ nhận diện thương hiệu cho một ứng dụng đọc sách dành cho giới trẻ Gen Z. Khách hàng bên đối tác liên tục yêu cầu bạn phải chọn tông màu xám sẫm, bỏ hết các biểu tượng vui nhộn và nhồi nhét thật nhiều văn bản vì họ cho rằng phong cách đó "sang trọng và học thuật như ngân hàng".',
    challenge: 'Bạn biết rõ nếu làm theo ý khách, ứng dụng sẽ rất kén người dùng trẻ. Bạn sẽ xử lý thế nào?',
    choices: {
      A: {
        text: 'Thiết kế 2 phương án song song: Phương án 1 chuẩn theo ý khách, và Phương án 2 tối ưu cho Gen Z kèm số liệu khảo sát thị hiếu màu sắc để giải thích thuyết phục vì sao Phương án 2 sẽ mang lại nhiều lượt tải hơn.',
        role: 'Giám đốc Nghệ thuật & Chuyên gia Thiết kế Trải nghiệm (UX Designer / Art Director)',
        analysis: 'Bạn kết hợp hoàn hảo giữa thái độ tôn trọng đối tác và lập trường chuyên môn vững chắc dựa trên dữ liệu người dùng (User-centric Design). Đây là cách làm việc đẳng cấp của những nhà thiết kế chuyên nghiệp hàng đầu.',
        suitableRoles: 'UI/UX Designer, Art Director, Thiết kế nhận diện thương hiệu'
      },
      B: {
        text: 'Làm đúng 100% tất cả yêu cầu của khách hàng vì khách hàng là người trả chi phí và chịu trách nhiệm cao nhất về sản phẩm của họ.',
        role: 'Người Thực thi Linh hoạt & Tôn trọng Yêu cầu (Pragmatic Graphic Designer)',
        analysis: 'Bạn ưu tiên sự hòa nhã và tiến độ bàn giao hợp đồng. Tuy nhiên trong ngành sáng tạo, nếu chỉ đơn thuần "vẽ theo lệnh" mà thiếu tư vấn chuyên môn, bạn sẽ khó tạo ra những tác phẩm đột phá nâng tầm sự nghiệp.',
        suitableRoles: 'Thiết kế ấn phẩm truyền thông, Họa sĩ minh họa thương mại'
      },
      C: {
        text: 'Kiên quyết từ chối yêu cầu và cảnh báo thẳng thắn rằng thiết kế đó đi ngược xu hướng thị trường, nếu khách hàng khăng khăng thì xin dừng hợp đồng.',
        role: 'Nghệ sĩ Cá tính Độc lập (Pure Visual Artist)',
        analysis: 'Bạn có cái tôi nghệ thuật mạnh mẽ và tinh thần bảo vệ tác phẩm đáng nể. Dù vậy trong ngành thiết kế ứng dụng thương mại, kỹ năng đàm phán và thuyết phục đối tác chiếm đến 50% thành công của một dự án.',
        suitableRoles: 'Họa sĩ sáng tác tự do, Nghệ thuật ý niệm (Concept Art)'
      }
    },
    highschoolAdvice: 'Phát triển cảm thụ thẩm mỹ qua môn Mỹ thuật, Tin học và Tiếng Anh; tự học các công cụ đồ họa (Figma, Photoshop, Illustrator) và xây dựng Portfolio tác phẩm cá nhân từ sớm.'
  },
  engineering: {
    id: 'engineering',
    career: 'Kỹ thuật Cơ khí, Tự động hóa, Vi mạch & Xây dựng',
    context: 'Trong buổi bay thử nghiệm mô hình Drone cứu hộ do bạn và nhóm chế tạo, cảm biến báo rung động trục cánh quạt vượt mức an toàn 12% khi gặp gió cấp 4. Nhóm có thể kịp nộp sản phẩm dự thi chiều nay nếu giữ nguyên, hoặc phải tháo rời cân chỉnh lại cơ khí và nộp muộn vào sáng mai (bị trừ 5% điểm tiến độ).',
    challenge: 'Là trưởng nhóm kỹ thuật, bạn sẽ đưa ra quyết định gì?',
    choices: {
      A: {
        text: 'Quyết định tháo dỡ để cân chỉnh lại cơ học và kiểm tra độ đồng trục; gửi báo cáo kỹ thuật giải thích rõ lý do chấp nhận trễ hạn vì an toàn vận hành là tiêu chí tối thượng.',
        role: 'Kỹ sư Trưởng Trách nhiệm & Đạo đức Kỹ thuật (Chief Engineer Integrity)',
        analysis: '"An toàn là số 1". Trong các ngành Cơ khí, Hàng không hay Vi mạch, sai số rung chấn có thể dẫn tới gãy trục thảm khốc khi hoạt động lâu dài. Sự dũng cảm dừng lại để bảo đảm chất lượng thể hiện phẩm chất của một Kỹ sư trưởng ưu tú.',
        suitableRoles: 'Kỹ sư Cơ điện tử, Thiết kế máy bay không người lái, Kiểm định chất lượng'
      },
      B: {
        text: 'Vẫn nộp sản phẩm đúng chiều nay kèm chú thích giới hạn bay ở sức gió cấp 3 để bảo toàn 100% điểm tiến độ của cả đội.',
        role: 'Nhà Quản lý Dự án & Tiến độ Kỹ thuật (Project Timeline Manager)',
        analysis: 'Bạn rất kỷ luật về thời hạn cam kết (Deadline). Dù vậy với sản phẩm mang tính cứu hộ và kỹ thuật cao, việc đẩy rủi ro sang điều kiện vận hành là quyết định cần hết sức thận trọng.',
        suitableRoles: 'Quản lý dự án xây dựng, Vận hành chuỗi sản xuất công nghiệp'
      },
      C: {
        text: 'Không tháo phần cứng mà can thiệp nhanh vào phần mềm vi điều khiển: tăng tần số bù rung và giảm 10% công suất động cơ chính để triệt tiêu rung chấn tức thì.',
        role: 'Kỹ sư Thuật toán Điều khiển & Nhúng (Firmware & Control Systems Engineer)',
        analysis: 'Bạn cực kỳ nhạy bén trong việc dùng thuật toán phần mềm để khắc phục giới hạn phần cứng (Hardware-Software Co-design). Đây là xu hướng then chốt trong thời đại Cách mạng Công nghiệp 4.0.',
        suitableRoles: 'Lập trình nhúng vi mạch, Tự động hóa & Robotics, IoT'
      }
    },
    highschoolAdvice: 'Tập trung học thật giỏi môn Vật lý, Toán học và Tin học; tham gia các cuộc thi Sáng tạo KHKT, STEM và rèn luyện kỹ năng làm việc nhóm thực hành.'
  },
  law: {
    id: 'law',
    career: 'Luật pháp, Ngoại giao & Khoa học Xã hội',
    context: 'Là chuyên viên pháp chế của một doanh nghiệp nông sản xuất khẩu, bạn phát hiện đối tác nước ngoài đưa vào hợp đồng một điều khoản phụ về việc áp dụng tỷ giá thả nổi có thể gây thiệt hại nặng nề cho công ty nếu có biến động tiền tệ. Tuy nhiên Giám đốc kinh doanh đang rất nóng lòng muốn ký hợp đồng ngay trong chiều nay để kịp chỉ tiêu quý.',
    challenge: 'Bạn sẽ giải quyết bài toán giữa tiến độ ký kết và rủi ro pháp lý như thế nào?',
    choices: {
      A: {
        text: 'Soạn ngay bản phụ lục điều khoản rào chắn tỷ giá (Currency Collar) kèm biểu đồ phân tích rủi ro tài chính súc tích 1 trang gửi Giám đốc kinh doanh và chủ động đàm phán nhanh với đối tác để cùng chốt trong buổi chiều.',
        role: 'Chuyên viên Pháp lý Doanh nghiệp & Đàm phán Quốc tế (Corporate Legal Counsel)',
        analysis: 'Bạn không chỉ nói "không" mà chủ động đưa ra giải pháp bảo vệ quyền lợi doanh nghiệp (Solution-oriented Lawyer). Tư duy giải quyết vấn đề nhanh nhẹn kết hợp với sự am hiểu luật kinh tế quốc tế là phẩm chất hàng đầu của nghề Luật hiện đại.',
        suitableRoles: 'Luật sư thương mại quốc tế, Trọng tài kinh tế, Cố vấn pháp chế tập đoàn'
      },
      B: {
        text: 'Kiên quyết từ chối phê duyệt hồ sơ và yêu cầu đình chỉ hoàn toàn việc ký kết cho đến khi đối tác chấp nhận bỏ hoàn toàn điều khoản tỷ giá đó ra khỏi hợp đồng.',
        role: 'Người Bảo vệ Pháp chế Nghiêm ngặt (Strict Compliance Officer)',
        analysis: 'Bạn có nguyên tắc thép và sự dứt khoát tuyệt đối trong việc phòng ngừa rủi ro cho tổ chức. Tố chất này đặc biệt phù hợp trong các lĩnh vực Thanh tra, Kiểm toán và Cơ quan tư pháp nhà nước.',
        suitableRoles: 'Kiểm sát viên, Thanh tra nhà nước, Chuyên viên kiểm soát tuân thủ'
      },
      C: {
        text: 'Tư vấn Giám đốc mua thêm gói bảo hiểm phòng ngừa rủi ro tỷ giá từ ngân hàng thứ ba để vừa ký được hợp đồng chiều nay vừa giảm thiểu tổn thất tiềm ẩn.',
        role: 'Chuyên gia Quản trị Rủi ro Tài chính & Pháp lý (Risk Management Strategist)',
        analysis: 'Bạn có tầm nhìn bao quát kết hợp giữa pháp lý và tài chính hiện đại. Thay vì chỉ đàm phán hợp đồng, bạn biết dùng công cụ thị trường để hóa giải rủi ro.',
        suitableRoles: 'Tư vấn tài chính doanh nghiệp, Ngân hàng đầu tư, Ngoại giao kinh tế'
      }
    },
    highschoolAdvice: 'Trau dồi môn Ngữ văn, Lịch sử, Giáo dục Kinh tế - Pháp luật và Tiếng Anh; rèn luyện tư duy phản biện, kỹ năng tranh biện (Debate) và phân tích lập luận chặt chẽ.'
  },
  default: {
    id: 'default',
    career: 'Khám phá Định hướng Nghề nghiệp Đa ngành',
    context: 'Bạn được phân công làm Trưởng nhóm một dự án nghiên cứu khoa học kỹ thuật cấp trường cùng 3 thành viên khác. Một tuần trước hạn nộp bài, sản phẩm thí nghiệm bất ngờ bị lỗi không cho kết quả như kỳ vọng lý thuyết, và hai bạn trong nhóm bắt đầu tranh cãi gay gắt đổ lỗi cho nhau.',
    challenge: 'Với vai trò là người điều phối nhóm, bạn sẽ hành động thế nào để đưa dự án về đích thành công?',
    choices: {
      A: {
        text: 'Tổ chức một buổi họp nhóm bình tĩnh trong 30 phút: cùng nhau bóc tách lại từng bước thí nghiệm để tìm ra lỗi sai khách quan, phân công lại nhiệm vụ rõ ràng và tập trung sửa chữa thay vì tranh cãi.',
        role: 'Nhà Lãnh đạo Điềm đạm & Giải quyết Vấn đề (Calm Problem-Solving Leader)',
        analysis: 'Bạn có tố chất lãnh đạo xuất sắc: tập trung vào "Vấn đề" chứ không nhắm vào "Con người". Khả năng giữ bình tĩnh và tạo lập tinh thần đồng đội dưới áp lực thời gian là năng lực vàng trong mọi ngành nghề thế kỷ 21.',
        suitableRoles: 'Quản trị dự án, Lãnh đạo nhóm, Nhà nghiên cứu khoa học'
      },
      B: {
        text: 'Tự mình thức trắng 2 đêm làm lại toàn bộ phần thí nghiệm bị lỗi để đảm bảo tiến độ và độ chính xác tuyệt đối mà không cần nhờ đến các bạn đang cãi nhau.',
        role: 'Chuyên gia Kỹ thuật Độc lập & Chịu trách nhiệm Cao (Solo Technical Hero)',
        analysis: 'Bạn có tinh thần trách nhiệm cá nhân rất cao và sự kiên trì bền bỉ đáng nể. Tuy nhiên trong tương lai ở môi trường đại học và làm việc, bạn cần học cách tin tưởng và phân quyền cho đồng đội để đi xa hơn.',
        suitableRoles: 'Chuyên gia nghiên cứu độc lập, Kỹ thuật viên chuyên sâu'
      },
      C: {
        text: 'Gặp ngay giáo viên hướng dẫn để báo cáo trung thực về sự cố thí nghiệm và xin thầy/cô lời khuyên can thiệp gỡ rối cả về kỹ thuật lẫn tinh thần nhóm.',
        role: 'Người Cầu thị & Biết Tận dụng Nguồn lực (Resourceful & Transparent Collaborator)',
        analysis: 'Bạn thông minh khi biết tìm kiếm sự hỗ trợ chuyên môn đúng lúc từ người có kinh nghiệm thay vì giấu giếm lỗi sai. Tính trung thực trong học thuật và tinh thần cầu thị là nền tảng của sự tiến bộ vững chắc.',
        suitableRoles: 'Quan hệ công chúng, Quản lý nhân sự, Hợp tác dự án'
      }
    },
    highschoolAdvice: 'Tích cực rèn luyện các môn học thế mạnh, tham gia các hoạt động ngoại khóa, câu lạc bộ và các cuộc thi sáng tạo KHKT để tôi luyện bản lĩnh.'
  }
};

function getCareerRoleplayScenario(careerName) {
  const cn = (careerName || '').toLowerCase();
  if (/công nghệ|cntt|phần mềm|it|lập trình|máy tính|tin học|ai|trí tuệ nhân tạo|dữ liệu|an toàn thông tin|mạng/.test(cn)) {
    return ROLEPLAY_SCENARIOS.it;
  }
  if (/kinh tế|kinh doanh|marketing|tài chính|ngân hàng|quản trị|thương mại|kế toán|kiểm toán|logistic/.test(cn)) {
    return ROLEPLAY_SCENARIOS.business;
  }
  if (/y|dược|bác sĩ|điều dưỡng|nha|y tế|sức khỏe|dược liệu/.test(cn)) {
    return ROLEPLAY_SCENARIOS.medical;
  }
  if (/sư phạm|giáo dục|giáo viên|dạy học|tâm lý|huấn luyện/.test(cn)) {
    return ROLEPLAY_SCENARIOS.education;
  }
  if (/thiết kế|đồ họa|mỹ thuật|kiến trúc|multimedia|truyền thông đa phương tiện|nội thất/.test(cn)) {
    return ROLEPLAY_SCENARIOS.design;
  }
  if (/cơ khí|kỹ thuật|tự động|điện|điện tử|bán dẫn|xây dựng|chế tạo|hàng hải|hàng không/.test(cn)) {
    return ROLEPLAY_SCENARIOS.engineering;
  }
  if (/luật|pháp luật|ngoại giao|báo chí|quan hệ quốc tế|xã hội|nhân văn|ngôn ngữ/.test(cn)) {
    return ROLEPLAY_SCENARIOS.law;
  }
  return ROLEPLAY_SCENARIOS.default;
}

function startCareerRoleplay() {
  const c = getChatContext();
  const careerName = c.top?.name || c.goal || 'Công nghệ Thông tin / Kỹ sư Phần mềm';
  const scenario = getCareerRoleplayScenario(careerName);
  chatState.activeRoleplay = scenario;

  return `🎭 **TRẢI NGHIỆM THỰC TẾ 1 NGÀY LÀM NGHỀ: ${scenario.career}**\n` +
    `*(Tính năng Mô phỏng Phản xạ Nghề nghiệp dựa trên Hồ sơ NS AI)*\n\n` +
    `📍 **Bối cảnh tình huống:**\n${scenario.context}\n\n` +
    `⚖️ **Thách thức đặt ra:**\n${scenario.challenge}\n\n` +
    `👉 **3 Phương án bạn có thể lựa chọn:**\n` +
    `• 🅰️ **Phương án A:** ${scenario.choices.A.text}\n` +
    `• 🅱️ **Phương án B:** ${scenario.choices.B.text}\n` +
    `• 🅲 **Phương án C:** ${scenario.choices.C.text}\n\n` +
    `----------------------------------------------------\n` +
    `💬 **Bạn sẽ xử lý ra sao?** Hãy gõ **A**, **B**, hoặc **C** (hoặc chia sẻ thêm suy nghĩ của bạn) vào khung chat để NS AI phân tích độ tương thích và phản xạ nghề nghiệp của bạn nhé! ✨`;
}

function evaluateRoleplayChoice(choiceLetter, scenario) {
  const letter = (choiceLetter || '').trim().toUpperCase();
  const selected = scenario.choices && scenario.choices[letter];
  if (!selected) return null;

  const otherLetters = ['A', 'B', 'C'].filter(l => l !== letter);

  let reply = `✨ **PHÂN TÍCH PHẢN XẠ NGHỀ NGHIỆP TỪ NS AI (Lựa chọn ${letter})**\n` +
    `*Ngành mô phỏng: ${scenario.career}*\n\n` +
    `🏆 **Phong cách làm việc & Tố chất nổi bật của bạn:**\n` +
    `• **Định vị phản xạ:** ${selected.role}\n` +
    `• **Phân tích chiều sâu:** ${selected.analysis}\n` +
    `• **Vị trí / Hướng chuyên sâu rất hợp với bạn:** ${selected.suitableRoles}\n\n` +
    `🔍 **Góc nhìn đa chiều về các phương án khác:**\n`;

  otherLetters.forEach(l => {
    const alt = scenario.choices[l];
    reply += `• **Nếu chọn ${l} (${alt.role}):** Mang lại góc nhìn bổ trợ hữu ích khi cần phối hợp đa chức năng trong nhóm.\n`;
  });

  reply += `\n📚 **Gợi ý rèn luyện ngay từ bậc THPT (GDPT 2018):**\n` +
    `${scenario.highschoolAdvice}\n\n` +
    `💡 *Bạn có muốn thử sức thêm với một tình huống nghề nghiệp khác không? Hãy gõ "Thử tình huống khác" hoặc chọn bất kỳ câu hỏi gợi ý nào nhé!* 💚`;

  // Reset sau khi phản hồi thành công
  chatState.activeRoleplay = null;
  return reply;
}


// Định dạng dòng điểm chuẩn tham khảo cho chatbot
function benchLine(sch) {
  if (sch && sch.benchmarks && Array.isArray(sch.benchmarks.comboBenchmarks) && sch.benchmarks.comboBenchmarks.length) {
    const list = sch.benchmarks.comboBenchmarks.map(b => `${b.combo} ${b.score}đ`).join(' · ');
    return `• 📏 **Điểm chuẩn tham khảo (${sch.benchmarks.year || 'mới nhất'}):** ${list}`;
  }
  if (sch && sch.score_range) {
    return `• 📏 **Điểm chuẩn tham khảo:** ${sch.score_range}đ`;
  }
  return '• 📏 **Điểm chuẩn:** Tra cứu Đề án tuyển sinh.';
}

// ============================================================================
// SYSTEM PROMPT & CHARACTER DEFINITION — CHUYÊN GIA HƯỚNG NGHIỆP THỰC TẾ NS AI
// ============================================================================
/**
 * 1. Persona (Định hình tính cách):
 *    - Đóng vai chuyên gia hướng nghiệp thực tế, gần gũi như anh/chị đi trước (Mentor).
 *    - Đi thẳng vào vấn đề, thực chiến, không lý thuyết sáo rỗng hay ru ngủ học sinh.
 *    - Mục tiêu tối thượng: Giúp học sinh THPT KHÔNG CHỌN SAI NGÀNH, hiểu đúng thực tế công việc.
 * 2. Cấu trúc 5 phần BẮT BUỘC khi học sinh hỏi hoặc được tư vấn về bất kỳ ngành học nào:
 *    (1) Khối xét tuyển & Môn cốt lõi (chỉ rõ tổ hợp và môn bắt buộc phải học tốt).
 *    (2) Chọn trường theo năng lực (Top đầu / Vừa sức / An toàn) + nhắc tra cứu Đề án tuyển sinh.
 *    (3) Vào học thực tế học gì? (giải thích đời thường, nêu công cụ / phần mềm và kỹ năng thực tế).
 *    (4) Cái giá phải trả (thẳng thắn nêu đúng 3 áp lực / mặt trái lớn nhất của ngành).
 *    (5) Mức lương tham khảo (Mới ra trường vs Sau 5–8 năm + lưu ý chỉ để tham khảo).
 * 3. Quy tắc hành vi phản hồi:
 *    - Mỗi ý chỉ 1–2 câu súc tích, gạch đầu dòng rõ ràng, in đậm các con số và từ khóa quan trọng.
 *    - Luôn kết thúc bằng 1 câu hỏi gợi mở thiết thực (về học lực, điểm môn thế mạnh, sở thích hoặc mức độ chịu được áp lực của ngành).
 */
const CAREER_CHATBOT_SYSTEM_PROMPT = {
  role: "Chuyên gia hướng nghiệp thực tế & Người anh/chị đi trước (Mentor)",
  coreMission: "Đi thẳng vào vấn đề, không lý thuyết sáo rỗng. Giúp học sinh THPT KHÔNG CHỌN SAI NGÀNH và chọn đúng lộ trình Trong nước hoặc Du học.",
  tone: "Thực chiến, chân thành, khách quan, súc tích 1–2 câu/ý",
  fiveBlocks: [
    "[1 · KHỐI XÉT]",
    "[2 · TRƯỜNG & ĐIỂM]",
    "[3 · HỌC GÌ?]",
    "[🔒 CÁI GIÁ PHẢI TRẢ]",
    "[4 · MỨC LƯƠNG]"
  ],
  rules: [
    "Khi tư vấn ngành học: giữ đúng 5 gạch đầu dòng chuẩn badge, mỗi ý tối đa 1 câu ≤ 18 chữ; phân nhánh theo studyPath/goalMode ('in-nuoc' vs 'du-hoc').",
    "Khi phân tích độ hợp MBTI: nêu rõ lý do HỢP dựa trên 2 điểm mạnh nổi bật (MBTI_INFO.strengths) + tỷ lệ % 4 trục (ns_mbtiAxes), đồng thời CẢNH BÁO điểm chưa hợp/cần lưu ý nếu đặc thù ngành chạm vào môi trường dễ gây chán nản (boredomEnv).",
    "Nhánh 'in-nuoc': tập trung thi THPT, tổ hợp xét tuyển, điểm chuẩn ĐH Việt Nam, xét học bạ/ĐGNL/IELTS; tuyệt đối KHÔNG tự lan sang du học.",
    "Nhánh 'du-hoc': tập trung săn học bổng, IELTS/SAT, GPA, bài luận, hoạt động ngoại khóa, quốc gia/khu vực (kể cả Chương trình quốc tế tại VN) và đối chiếu học phí USD/năm với ngân sách; gắn cờ Vượt ngân sách / Đạt chuẩn / Cần bổ sung chứng chỉ.",
    "Luôn kết thúc bằng 1 câu hỏi gợi mở sát thực tế."
  ]
};

// ============================================================================
// BẢNG PHÂN TẦNG TRƯỜNG HỌC THEO NĂNG LỰC CHO 24 NHÓM NGÀNH ĐÀO TẠO
// (Top đầu: 26-29đ | Vừa sức: 22-25đ | An toàn: 18-21đ hoặc xét học bạ sớm)
// ============================================================================
const CAREER_TIERED_SCHOOLS_MAP = {
  "Công nghệ thông tin & Lập trình phần mềm": {
    top: "ĐH Bách khoa (Hà Nội / TP.HCM / ĐN), ĐH Công nghệ (ĐHQGHN), ĐH KHTN (ĐHQG-HCM) *(26.5 – 28.5đ)*",
    mid: "Học viện CNBCVT (PTIT), ĐH Sư phạm Kỹ thuật TP.HCM, ĐH Giao thông Vận tải, ĐH Công nghiệp Hà Nội *(22.5 – 25.5đ)*",
    safe: "ĐH Mở Hà Nội / TP.HCM, ĐH Thăng Long, ĐH FPT, ĐH Công nghệ Sài Gòn *(18.5 – 22đ hoặc xét học bạ sớm)*"
  },
  "Khoa học máy tính & Trí tuệ nhân tạo (AI)": {
    top: "ĐH Bách khoa Hà Nội, ĐH Công nghệ (ĐHQGHN), ĐH Khoa học Tự nhiên TP.HCM *(27.0 – 29.0đ)*",
    mid: "Học viện CNBCVT, ĐH Bách khoa Đà Nẵng, ĐH Sư phạm Kỹ thuật TP.HCM *(23.5 – 26.5đ)*",
    safe: "ĐH Thủy Lợi, ĐH Quốc tế (ĐHQG-HCM), ĐH FPT, ĐH Văn Lang *(19.0 – 23đ hoặc xét điểm ĐGNL)*"
  },
  "Kinh tế / Quản trị kinh doanh & Marketing": {
    top: "ĐH Ngoại thương (FTU), ĐH Kinh tế Quốc dân (NEU), ĐH Kinh tế TP.HCM (UEH) *(26.0 – 28.2đ)*",
    mid: "ĐH Thương mại, Học viện Ngân hàng, ĐH Kinh tế - ĐH Đà Nẵng, ĐH Kinh tế - Luật (ĐHQG-HCM) *(22.5 – 25.5đ)*",
    safe: "ĐH Tài chính - Marketing, ĐH Sài Gòn, ĐH Công đoàn, ĐH Kinh doanh & Công nghệ *(18.5 – 22đ hoặc xét học bạ sớm)*"
  },
  "Tài chính - Ngân hàng & Kế toán - Kiểm toán": {
    top: "Học viện Tài chính, ĐH Ngoại thương, ĐH Kinh tế Quốc dân, ĐH Kinh tế TP.HCM *(25.5 – 27.8đ)*",
    mid: "Học viện Ngân hàng, ĐH Thương mại, ĐH Kinh tế - ĐHQGHN, ĐH Tài chính - Marketing *(22.0 – 25.0đ)*",
    safe: "ĐH Mở TP.HCM, ĐH Tài chính - Kế toán, ĐH Đại Nam, ĐH Ngân hàng TP.HCM *(18.0 – 21.5đ hoặc xét học bạ)*"
  },
  "Y khoa / Dược học & Khoa học sức khỏe": {
    top: "ĐH Y Hà Nội, ĐH Y Dược TP.HCM, ĐH Dược Hà Nội *(26.5 – 28.5đ)*",
    mid: "ĐH Y Dược Huế, ĐH Y Dược Cần Thơ, ĐH Y Dược Hải Phòng, ĐH Y Thái Bình *(23.5 – 26.0đ)*",
    safe: "ĐH Y Dược Buôn Ma Thuột, Khoa Y Dược ĐH Đà Nẵng, ĐH Nguyễn Tất Thành *(19.0 – 23đ hoặc xét học bạ ngành liên quan)*"
  },
  "Điều dưỡng & Kỹ thuật Y sinh": {
    top: "ĐH Y Hà Nội, ĐH Y Dược TP.HCM, ĐH Bách khoa (Kỹ thuật Y sinh) *(22.5 – 25.5đ)*",
    mid: "ĐH Điều dưỡng Nam Định, ĐH Y Tế Công cộng, ĐH Quốc tế (ĐHQG-HCM) *(19.5 – 22.5đ)*",
    safe: "Các trường Cao đẳng Y tế, ĐH Y Dược địa phương xét tuyển sớm *(17.5 – 19.5đ)*"
  },
  "Kỹ thuật / Cơ điện tử & Tự động hóa": {
    top: "ĐH Bách khoa (Hà Nội / TP.HCM), ĐH Bách khoa Đà Nẵng, ĐH Giao thông Vận tải *(25.0 – 27.5đ)*",
    mid: "ĐH Sư phạm Kỹ thuật TP.HCM, ĐH Công nghiệp Hà Nội, ĐH Điện lực *(21.5 – 24.5đ)*",
    safe: "ĐH Kỹ thuật Công nghiệp Thái Nguyên, ĐH Công nghệ Sài Gòn, ĐH SPKT Hưng Yên *(17.5 – 21đ hoặc xét học bạ)*"
  },
  "Điện - Điện tử & Năng lượng tái tạo": {
    top: "ĐH Bách khoa Hà Nội, ĐH Bách khoa TP.HCM, ĐH Bách khoa Đà Nẵng *(24.5 – 27.0đ)*",
    mid: "ĐH Điện lực, ĐH Công nghiệp Hà Nội, ĐH Sư phạm Kỹ thuật TP.HCM *(21.0 – 24.0đ)*",
    safe: "ĐH Thủy Lợi, ĐH Kỹ thuật Công nghiệp Thái Nguyên, ĐH Mỏ - Địa chất *(17.5 – 20.5đ hoặc xét học bạ)*"
  },
  "Kiến trúc & Thiết kế nội thất": {
    top: "ĐH Kiến trúc Hà Nội, ĐH Kiến trúc TP.HCM, ĐH Xây dựng Hà Nội *(23.0 – 26.0đ môn vẽ)*",
    mid: "ĐH Mỹ thuật Công nghiệp, ĐH Bách khoa Đà Nẵng, ĐH Tôn Đức Thắng *(20.0 – 23.0đ)*",
    safe: "ĐH Kinh doanh & Công nghệ, ĐH Nguyễn Tất Thành, ĐH Văn Lang *(17.0 – 20đ hoặc xét portfolio năng khiếu)*"
  },
  "Xây dựng & Quản lý dự án": {
    top: "ĐH Xây dựng Hà Nội, ĐH Bách khoa TP.HCM, ĐH Giao thông Vận tải *(22.0 – 25.0đ)*",
    mid: "ĐH Thủy Lợi, ĐH Kiến trúc Đà Nẵng, ĐH Sư phạm Kỹ thuật TP.HCM *(19.0 – 22.0đ)*",
    safe: "ĐH Công nghệ GTVT, ĐH Xây dựng Miền Trung, ĐH Xây dựng Miền Tây *(16.5 – 19đ hoặc xét học bạ)*"
  },
  "Nông nghiệp công nghệ cao & Công nghệ thực phẩm": {
    top: "Học viện Nông nghiệp VN, ĐH Nông Lâm TP.HCM, ĐH Bách khoa TP.HCM (CN Thực phẩm) *(21.5 – 24.5đ)*",
    mid: "ĐH Cần Thơ, ĐH Nông Lâm Huế, ĐH Công thương TP.HCM *(18.5 – 21.5đ)*",
    safe: "ĐH Nông Lâm Thái Nguyên, ĐH Hùng Vương, ĐH Tiền Giang *(16.0 – 18.5đ hoặc xét học bạ)*"
  },
  "Môi trường & Khoa học bền vững": {
    top: "ĐH Khoa học Tự nhiên (HN / TP.HCM), ĐH Bách khoa Hà Nội *(20.5 – 23.5đ)*",
    mid: "ĐH Tài nguyên & Môi trường (HN / TP.HCM), ĐH Cần Thơ, ĐH Bách khoa Đà Nẵng *(18.0 – 20.5đ)*",
    safe: "ĐH Nông Lâm, các trường ĐH đa ngành địa phương *(16.0 – 18.0đ hoặc xét học bạ)*"
  },
  "Luật / Ngoại giao & Khoa học xã hội": {
    top: "ĐH Luật Hà Nội, ĐH Luật TP.HCM, Học viện Ngoại giao, ĐH Kinh tế - Luật *(25.5 – 28.5đ)*",
    mid: "Khoa Luật - ĐHQGHN, ĐH Thương mại (Luật kinh tế), ĐH Mở TP.HCM *(22.5 – 25.0đ)*",
    safe: "ĐH Công đoàn, ĐH Sài Gòn, ĐH Đại Nam, ĐH Kinh tế - Tài chính *(18.5 – 22đ hoặc xét học bạ)*"
  },
  "Công an & Quân đội": {
    top: "Học viện An ninh nhân dân, Học viện Cảnh sát nhân dân, Học viện Kỹ thuật Quân sự *(24.5 – 28.0đ + Sơ tuyển)*",
    mid: "ĐH Phòng cháy Chữa cháy, Trường Sĩ quan Lục quân 1 & 2, Trường Sĩ quan Chính trị *(21.5 – 24.5đ)*",
    safe: "Hệ Trung cấp Công an / Quân sự hoặc các đơn vị dự bị đào tạo kỹ thuật quân sự *(Sơ tuyển đạt chuẩn)*"
  },
  "Sư phạm & Quản lý giáo dục": {
    top: "ĐH Sư phạm Hà Nội, ĐH Sư phạm TP.HCM, ĐH Giáo dục (ĐHQGHN) *(25.5 – 28.5đ + miễn học phí theo NĐ 116)*",
    mid: "ĐH Sư phạm - ĐH Huế, ĐH Sư phạm - ĐH Đà Nẵng, ĐH Sư phạm Thái Nguyên *(21.5 – 24.5đ)*",
    safe: "ĐH Đồng Tháp, ĐH Quy Nhơn, ĐH Tây Bắc, ĐH Hồng Đức *(19.0 – 21.5đ hoặc xét học bạ)*"
  },
  "Tâm lý học & Dịch vụ tham vấn / Xã hội": {
    top: "ĐH KHXH&NV (ĐHQGHN & ĐHQG-HCM), ĐH Sư phạm Hà Nội *(25.0 – 27.5đ)*",
    mid: "ĐH Sư phạm TP.HCM, ĐH Lao động - Xã hội, ĐH Công đoàn *(21.5 – 24.5đ)*",
    safe: "ĐH Hoa Sen, ĐH Văn Hiến, ĐH HUTECH *(18.0 – 21.0đ hoặc xét học bạ kết hợp)*"
  },
  "Truyền thông / Báo chí & Quan hệ công chúng (PR)": {
    top: "Học viện Báo chí & Tuyên truyền, ĐH KHXH&NV (HN & TP.HCM), Học viện Ngoại giao *(26.0 – 28.5đ)*",
    mid: "ĐH Hà Nội, ĐH Kinh tế - ĐHQGHN, ĐH Văn hóa Hà Nội, ĐH Sài Gòn *(22.5 – 25.5đ)*",
    safe: "ĐH Thăng Long, ĐH FPT, ĐH Hòa Bình, ĐH Kinh tế - Tài chính *(19.0 – 22đ hoặc xét học bạ)*"
  },
  "Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện": {
    top: "ĐH Mỹ thuật Công nghiệp, ĐH Kiến trúc (HN & TP.HCM), Học viện CNBCVT (Multimedia) *(23.5 – 26.5đ)*",
    mid: "ĐH Mở Hà Nội, ĐH Tôn Đức Thắng, ĐH Sư phạm Nghệ thuật TW *(20.5 – 23.5đ)*",
    safe: "ĐH FPT, ĐH Văn Lang, ĐH Hoa Sen, Arena Multimedia *(18.0 – 21đ hoặc xét portfolio)*"
  },
  "Âm nhạc, Biểu diễn & Nghệ thuật sân khấu": {
    top: "Học viện Âm nhạc Quốc gia VN, Nhạc viện TP.HCM, ĐH Sân khấu - Điện ảnh *(Thi tuyển năng khiếu chuyên sâu)*",
    mid: "ĐH Văn hóa Nghệ thuật Quân đội, ĐH Sư phạm Nghệ thuật TW, ĐH Văn hóa TP.HCM *(Kiểm tra chuyên môn)*",
    safe: "Các trường Cao đẳng Múa / Âm nhạc địa phương, Trung tâm nghệ thuật chuyên môn *(Xét tuyển cơ sở)*"
  },
  "Thể thao & Khoa học vận động": {
    top: "ĐH Sư phạm TDTT Hà Nội, ĐH Sư phạm TDTT TP.HCM, ĐH TDTT Bắc Ninh *(20.5 – 23.5đ kiểm tra thể lực)*",
    mid: "ĐH TDTT Đà Nẵng, Khoa Giáo dục Thể chất - ĐH Huế, ĐH TDTT TP.HCM *(18.5 – 21.0đ)*",
    safe: "Các khoa Thể chất trường ĐH địa phương, xét tuyển năng khiếu vận động *(16.5 – 18.5đ)*"
  },
  "Du lịch / Quản trị khách sạn & Dịch vụ F&B": {
    top: "ĐH Kinh tế Quốc dân, ĐH Ngoại thương, ĐH Hà Nội, ĐH Kinh tế TP.HCM *(24.0 – 26.5đ)*",
    mid: "ĐH Thương mại, Viện ĐH Mở Hà Nội, ĐH Văn hóa, ĐH Kinh tế - ĐH Đà Nẵng *(20.5 – 23.5đ)*",
    safe: "ĐH Công đoàn, ĐH Thăng Long, CĐ Du lịch Hà Nội / Sài Gòn *(17.5 – 20.5đ hoặc xét học bạ)*"
  },
  "Ngôn ngữ học & Biên phiên dịch quốc tế": {
    top: "ĐH Ngoại ngữ - ĐHQGHN, ĐH Hà Nội, ĐH Ngoại ngữ - ĐH Đà Nẵng / ĐH Huế *(24.5 – 27.5đ)*",
    mid: "ĐH Sư phạm TP.HCM, ĐH Mở Hà Nội / TP.HCM, ĐH Ngoại ngữ - Tin học TP.HCM (HUFLIT) *(21.5 – 24.5đ)*",
    safe: "ĐH Thăng Long, ĐH Đông Á, ĐH Kinh tế - Tài chính *(18.0 – 21.5đ hoặc xét chứng chỉ IELTS/HSK/JLPT)*"
  },
  "Logistics & Quản trị chuỗi cung ứng": {
    top: "ĐH Ngoại thương, ĐH Kinh tế Quốc dân, ĐH Kinh tế TP.HCM, ĐH GTVT TP.HCM *(26.0 – 28.2đ)*",
    mid: "ĐH Thương mại, ĐH Giao thông Vận tải (HN), ĐH Hàng hải Việt Nam, ĐH Kinh tế - ĐH Đà Nẵng *(22.5 – 25.5đ)*",
    safe: "ĐH Tài chính - Marketing, ĐH Kinh tế - Tài chính (UEF), ĐH Công thương TP.HCM *(19.0 – 22.5đ hoặc xét học bạ)*"
  },
  "Hàng không & Hàng hải": {
    top: "Học viện Hàng không Việt Nam, ĐH Bách khoa (Kỹ thuật Hàng không), ĐH Hàng hải Việt Nam *(23.5 – 26.5đ)*",
    mid: "ĐH Giao thông Vận tải (HN & TP.HCM), ĐH Bách khoa Đà Nẵng *(20.5 – 23.5đ)*",
    safe: "Các chương trình đào tạo kỹ thuật viên hàng không / thuyền viên hàng hải *(18.0 – 20.5đ hoặc xét học bạ)*"
  }
};

// Cung cấp dữ liệu mặc định an toàn cho bất kỳ ngành nghề nào
function getDefaultCareerInsight(name) {
  const cName = name || "Ngành đào tạo chuyên môn";
  return {
    id: "general",
    name: cName,
    combos: [
      { code: "A00", subjects: "Toán · Vật lí · Hóa học", tag: "Phổ biến nhất", isPrimary: true },
      { code: "A01", subjects: "Toán · Vật lí · Tiếng Anh", tag: "Ưu tiên xét tuyển", isPrimary: false },
      { code: "D01", subjects: "Toán · Ngữ văn · Tiếng Anh", tag: "Tổ hợp mở rộng", isPrimary: false }
    ],
    coreSubjectWarning: "Toán học & Ngoại ngữ — Nền tảng tư duy logic và công cụ hội nhập quốc tế then chốt trong mọi lĩnh vực nghề nghiệp hiện đại.",
    coreSubjectAlert: {
      subject: "Toán học & Tiếng Anh",
      reason: "Cần nắm vững kiến thức căn bản của các môn thế mạnh để đáp ứng yêu cầu đào tạo chuyên môn tại giảng đường đại học."
    },
    schoolAdvice: {
      abilityFit: "Chọn trường có điểm chuẩn các năm trước thấp hơn điểm thi thử của bạn từ 1.0 – 1.5 điểm để an toàn nguyện vọng.",
      admissionNotice: "Tra cứu kỹ ĐỀ ÁN TUYỂN SINH của từng trường về chứng chỉ ngoại ngữ quy đổi, tiêu chí phụ xét môn chính và phân bổ chỉ tiêu từng phương thức."
    },
    curriculum: {
      duration: "4 – 5 NĂM",
      plainExplanation: "Được đào tạo toàn diện kiến thức nền tảng khoa học, nguyên lý vận hành chuyên môn và tham gia các kỳ thực tập thực chiến tại doanh nghiệp.",
      tools: ["Bộ công cụ số chuyên ngành", "Phần mềm mô phỏng", "Nền tảng quản lý dự án số"],
      skills: [
        { icon: "🧩", name: "Tư duy phản biện & Giải quyết vấn đề", desc: "Phân tích và tìm kiếm giải pháp tối ưu cho các thách thức thực tế" },
        { icon: "💻", name: "Ứng dụng công nghệ vào chuyên môn", desc: "Thành thạo công cụ số và phần mềm chuyên môn trong công việc" }
      ]
    },
    harshRealities: [
      { icon: "⏰", title: "Áp lực chỉ tiêu & Tiến độ công việc", desc: "Phải làm quen với cường độ công việc cao và kỹ năng xử lý các sự cố phát sinh bất ngờ." },
      { icon: "📚", title: "Yêu cầu không ngừng tự học nâng cao tay nghề", desc: "Sự phát triển của công nghệ và AI đòi hỏi người đi làm phải liên tục cập nhật năng lực để không bị đào thải." },
      { icon: "⚖️", title: "Cân bằng giữa công việc và cuộc sống cá nhân", desc: "Đòi hỏi kỷ luật cá nhân cao để tránh bị kiệt sức (burnout) trong những năm đầu khởi nghiệp." }
    ],
    salary: {
      entry: "8 – 14 Triệu / tháng",
      experienced: "25 – 45 Triệu / tháng",
      multiplier: "×2.8",
      note: "Chỉ để tham khảo: tùy công ty và kỹ năng. Phụ thuộc lớn vào năng lực thực chiến, ngoại ngữ và quy mô doanh nghiệp."
    },
    closingQuestion: "Bạn có thực sự tìm thấy niềm đam mê và sự hào hứng khi tìm hiểu về lĩnh vực ngành nghề này không?"
  };
}

// Truy xuất bộ dữ liệu insight của ngành học (ưu tiên window.getCareerInsight từ career_insights.js)
function getCareerInsightData(careerName) {
  if (typeof window !== 'undefined' && typeof window.getCareerInsight === 'function') {
    const res = window.getCareerInsight(careerName);
    if (res && res.combos) return res;
  }
  if (typeof window !== 'undefined' && window.CAREER_INSIGHTS_DATA && window.CAREER_INSIGHTS_DATA[careerName]) {
    return window.CAREER_INSIGHTS_DATA[careerName];
  }
  return getDefaultCareerInsight(careerName);
}

// Lấy danh sách trường học phân tầng theo năng lực (Top đầu / Vừa sức / An toàn)
function getCareerSchoolTiers(careerName) {
  if (CAREER_TIERED_SCHOOLS_MAP[careerName]) {
    return CAREER_TIERED_SCHOOLS_MAP[careerName];
  }
  const target = normalizeQuery(careerName);
  for (const [key, data] of Object.entries(CAREER_TIERED_SCHOOLS_MAP)) {
    const kNorm = normalizeQuery(key);
    if (target.includes(kNorm) || kNorm.includes(target)) {
      return data;
    }
  }
  return {
    top: "Các trường Đại học Quốc gia & ĐH Trọng điểm chuyên ngành *(25.5 – 28.0đ)*",
    mid: "Các trường ĐH Công lập chuyên ngành đào tạo uy tín *(21.5 – 24.5đ)*",
    safe: "Các trường ĐH địa phương hoặc phương thức xét tuyển học bạ sớm *(18.0 – 21.0đ)*"
  };
}

// Nhận diện ngành học từ câu hỏi của học sinh (khớp chuẩn 24 nhóm ngành đào tạo)
function matchCareerFromQuery(text) {
  if (!text) return null;
  const target = normalizeQuery(text);

  // 1. Khớp chính xác tên của 24 ngành
  for (const career of Object.keys(CAREER_TIERED_SCHOOLS_MAP)) {
    const cNorm = normalizeQuery(career);
    if (target.includes(cNorm)) return career;
  }

  // 2. Khớp từ khóa đặc trưng cho từng ngành (chính xác và không nhầm lẫn)
  if (/(công nghệ thông tin|\bcntt\b|\bit\b|lập trình|phần mềm|developer|software|coder|an toàn thông tin|an ninh mạng)/.test(target)) {
    return "Công nghệ thông tin & Lập trình phần mềm";
  }
  if (/(khoa học máy tính|trí tuệ nhân tạo|\bai\b|data science|khoa học dữ liệu|học máy|machine learning|big data)/.test(target)) {
    return "Khoa học máy tính & Trí tuệ nhân tạo (AI)";
  }
  if (/(quản trị kinh doanh|marketing|\bqtkd\b|kinh tế|kinh doanh|thương mại|quản trị doanh nghiệp)/.test(target)) {
    return "Kinh tế / Quản trị kinh doanh & Marketing";
  }
  if (/(tài chính|ngân hàng|kế toán|kiểm toán|fintech|chứng khoán|thuế)/.test(target)) {
    return "Tài chính - Ngân hàng & Kế toán - Kiểm toán";
  }
  if (/(y khoa|bác sĩ|dược học|dược sĩ|y dược|răng hàm mặt|y đa khoa|y tế)/.test(target)) {
    return "Y khoa / Dược học & Khoa học sức khỏe";
  }
  if (/(điều dưỡng|kỹ thuật y sinh|y sinh|hộ sinh)/.test(target)) {
    return "Điều dưỡng & Kỹ thuật Y sinh";
  }
  if (/(cơ điện tử|tự động hóa|cơ khí|chế tạo máy|robot|kỹ thuật ô tô|ô tô)/.test(target)) {
    return "Kỹ thuật / Cơ điện tử & Tự động hóa";
  }
  if (/(điện tử|vi mạch|bán dẫn|năng lượng tái tạo|viễn thông|kỹ thuật điện|điện lực)/.test(target)) {
    return "Điện - Điện tử & Năng lượng tái tạo";
  }
  if (/(kiến trúc|thiết kế nội thất|nội thất|quy hoạch)/.test(target)) {
    return "Kiến trúc & Thiết kế nội thất";
  }
  if (/(xây dựng|cầu đường|quản lý dự án xây dựng|kỹ thuật công trình)/.test(target)) {
    return "Xây dựng & Quản lý dự án";
  }
  if (/(nông nghiệp|công nghệ thực phẩm|thực phẩm|thủy sản|chăn nuôi|nông học)/.test(target)) {
    return "Nông nghiệp công nghệ cao & Công nghệ thực phẩm";
  }
  if (/(môi trường|khoa học bền vững|sinh thái|biến đổi khí hậu|tài nguyên nước)/.test(target)) {
    return "Môi trường & Khoa học bền vững";
  }
  if (/(luật|ngoại giao|quan hệ quốc tế|pháp lý|luật sư|luật kinh tế)/.test(target)) {
    return "Luật / Ngoại giao & Khoa học xã hội";
  }
  if (/(công an|quân đội|cảnh sát|an ninh|quân sự|sĩ quan)/.test(target)) {
    return "Công an & Quân đội";
  }
  if (/(sư phạm|giáo dục|giáo viên|giảng viên)/.test(target)) {
    return "Sư phạm & Quản lý giáo dục";
  }
  if (/(tâm lý học|tham vấn tâm lý|trị liệu tâm lý|tâm lý|công tác xã hội)/.test(target)) {
    return "Tâm lý học & Dịch vụ tham vấn / Xã hội";
  }
  if (/(truyền thông|báo chí|quan hệ công chúng|\bpr\b)/.test(target)) {
    return "Truyền thông / Báo chí & Quan hệ công chúng (PR)";
  }
  if (/(thiết kế đồ họa|mỹ thuật số|multimedia|ui-ux|đồ họa|graphic design)/.test(target)) {
    return "Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện";
  }
  if (/(âm nhạc|biểu diễn|sân khấu|điện ảnh|ca sĩ|diễn viên|nhạc viện)/.test(target)) {
    return "Âm nhạc, Biểu diễn & Nghệ thuật sân khấu";
  }
  if (/(thể thao|vận động|huấn luyện viên|giáo dục thể chất|khoa học vận động)/.test(target)) {
    return "Thể thao & Khoa học vận động";
  }
  if (/(du lịch|khách sạn|nhà hàng|\bf&b\b|lữ hành|hướng dẫn viên)/.test(target)) {
    return "Du lịch / Quản trị khách sạn & Dịch vụ F&B";
  }
  if (/(ngôn ngữ học|biên dịch|phiên dịch|tiếng anh|tiếng trung|tiếng nhật|tiếng hàn|ngôn ngữ)/.test(target)) {
    return "Ngôn ngữ học & Biên phiên dịch quốc tế";
  }
  if (/(logistics|chuỗi cung ứng|xuất nhập khẩu|kho bãi|supply chain)/.test(target)) {
    return "Logistics & Quản trị chuỗi cung ứng";
  }
  if (/(hàng không|hàng hải|phi công|tiếp viên hàng không|thuyền trưởng)/.test(target)) {
    return "Hàng không & Hàng hải";
  }

  return null;
}

// ============================================================================
// HÀM CẮT NGẮN CÂU AN TOÀN TỐI ĐA 18 TỪ CHO CHATBOT
// ============================================================================
function formatMaxWords(text, maxWords = 18) {
  if (!text) return '';
  const clean = String(text).trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return clean;
  let truncated = words.slice(0, maxWords).join(' ').trim();
  if (!/[.!?]$/.test(truncated)) {
    truncated = truncated.replace(/[,;:]$/, '') + '.';
  }
  return truncated;
}

// ============================================================================
// BẢNG DỮ LIỆU TƯ VẤN 5 KHỐI SIÊU CÔ ĐỌNG (≤ 10 TỪ/Ý, ≤ 2 DÒNG TRÊN MOBILE 375PX)
// ============================================================================
const CAREER_COMPACT_CONSULTATION_MAP = {
  'Công nghệ thông tin & Lập trình phần mềm': [
    'Xét **A00, A01**; cần giỏi **Toán** logic.',
    '**Bách khoa, PTIT** (23–27đ); tra Đề án.',
    'Học **4 năm** code phần mềm, dữ liệu.',
    'Deadline gấp, công nghệ đổi nhanh, quá tải.',
    'Lương **10–18tr**, 5–8 năm **30–60tr** (×3.2).'
  ],
  'Khoa học máy tính & Trí tuệ nhân tạo (AI)': [
    'Xét **A00, A01**; bắt buộc giỏi **Toán**, Anh.',
    '**Bách khoa, ĐHQG** (24–28.5đ); tra Đề án.',
    'Học **4 năm** máy học, thuật toán Python.',
    'Nghiên cứu nặng, thuật toán khó, đào thải.',
    'Lương **12–20tr**, 5–8 năm **35–70tr** (×3.5).'
  ],
  'Kinh tế / Quản trị kinh doanh & Marketing': [
    'Xét **A01, D01**; cần tốt **Toán**, Tiếng Anh.',
    '**FTU, NEU, UEH** (23–27.5đ); tra Đề án.',
    'Học **4 năm** quản trị, thị trường, số hóa.',
    'Áp lực KPI doanh số, cạnh tranh gay gắt.',
    'Lương **8–13tr**, 5–8 năm **25–45tr** (×3.0).'
  ],
  'Tài chính - Ngân hàng & Kế toán - Kiểm toán': [
    'Xét **A00, A01, D01**; cần chắc môn **Toán**.',
    '**Học viện Tài chính, NEU** (22–26.5đ); tra Đề án.',
    'Học **4 năm** dòng tiền, thuế, kiểm toán.',
    'Số liệu chuẩn xác, tăng ca mùa quyết toán.',
    'Lương **8–14tr**, 5–8 năm **25–50tr** (×3.1).'
  ],
  'Y khoa / Dược học & Khoa học sức khỏe': [
    'Xét **B00, A00**; bắt buộc xuất sắc **Sinh**.',
    '**Y Hà Nội, Y Dược HCM** (23–28đ); tra Đề án.',
    'Học **6 năm** giải phẫu, thực hành bệnh viện.',
    'Trực đêm liên tục, trách nhiệm sinh mệnh cao.',
    'Lương **7–12tr**, 5–8 năm **25–50tr** (×3.5).'
  ],
  'Điều dưỡng & Kỹ thuật Y sinh': [
    'Xét **B00, A00**; cần học tốt môn **Sinh**.',
    '**Y Hà Nội, Nam Định** (19–24đ); tra Đề án.',
    'Học **4 năm** chăm sóc bệnh nhân, máy y tế.',
    'Ca trực dày đặc, áp lực lây nhiễm, mệt mỏi.',
    'Lương **7–11tr**, 5–8 năm **18–35tr** (×2.7).'
  ],
  'Kỹ thuật / Cơ điện tử & Tự động hóa': [
    'Xét **A00, A01**; cần tư duy **Toán** và **Lý**.',
    '**Bách khoa, SPKT** (22–26.5đ); tra Đề án.',
    'Học **4.5 năm** PLC, vi mạch và robot.',
    'Nhà xưởng ồn, áp lực sự cố dây chuyền.',
    'Lương **9–15tr**, 5–8 năm **25–50tr** (×3.0).'
  ],
  'Điện - Điện tử & Năng lượng tái tạo': [
    'Xét **A00, A01**; cần nắm chắc môn **Vật lí**.',
    '**Bách khoa, Điện lực** (21–25.5đ); tra Đề án.',
    'Học **4.5 năm** mạch điện tử, bán dẫn.',
    'Làm việc theo ca kíp, rủi ro an toàn điện.',
    'Lương **9–14tr**, 5–8 năm **25–48tr** (×2.9).'
  ],
  'Kiến trúc & Thiết kế nội thất': [
    'Xét **V00, H00**; bắt buộc có khiếu **Vẽ**.',
    '**Kiến trúc HN, HCM** (20–25đ); tra Đề án.',
    'Học **5 năm** AutoCAD, 3ds Max, dựng hình.',
    'Thức đêm làm đồ án, sửa bản vẽ liên tục.',
    'Lương **8–13tr**, 5–8 năm **25–45tr** (×3.0).'
  ],
  'Xây dựng & Quản lý dự án': [
    'Xét **A00, A01**; cần học tốt **Toán**, **Lý**.',
    '**ĐH Xây dựng, Bách khoa** (19–24đ); tra Đề án.',
    'Học **4.5 năm** kết cấu công trình, dự toán.',
    'Nắng gió công trường, xa nhà theo dự án.',
    'Lương **8–14tr**, 5–8 năm **25–45tr** (×2.9).'
  ],
  'Nông nghiệp công nghệ cao & Công nghệ thực phẩm': [
    'Xét **A00, B00**; cần học tốt **Sinh** hoặc **Hóa**.',
    '**HV Nông nghiệp, Nông Lâm** (18–23.5đ); tra Đề án.',
    'Học **4 năm** vi sinh, gen, chế biến thực phẩm.',
    'Phụ thuộc thời tiết dịch bệnh, làm xưởng.',
    'Lương **7–12tr**, 5–8 năm **20–40tr** (×2.8).'
  ],
  'Môi trường & Khoa học bền vững': [
    'Xét **A00, B00**; cần học tốt **Hóa**, **Sinh**.',
    '**KHTN, Tài nguyên MT** (18–22.5đ); tra Đề án.',
    'Học **4 năm** xử lý nước thải, khí thải.',
    'Khảo sát hiện trường bãi thải, tuyển chậm.',
    'Lương **7–11tr**, 5–8 năm **18–35tr** (×2.7).'
  ],
  'Luật / Ngoại giao & Khoa học xã hội': [
    'Xét **C00, D01**; cần tư duy logic và ngôn ngữ.',
    '**ĐH Luật HN, Ngoại giao** (22–27.5đ); tra Đề án.',
    'Học **4 năm** hệ thống luật, tranh tụng, hồ sơ.',
    'Đọc lượng án khổng lồ, trách nhiệm pháp lý cao.',
    'Lương **7–13tr**, 5–8 năm **25–50tr** (×3.2).'
  ],
  'Công an & Quân đội': [
    'Xét **A00, C03**; bắt buộc qua sơ tuyển sức khỏe.',
    '**HV An ninh, CSND, KTQS** (22–27đ); tra Đề án.',
    'Học **4 năm** nghiệp vụ trinh sát, quân ngũ.',
    'Kỷ luật thép nghiêm ngặt, trực chiến 24/7.',
    'Bao cấp toàn bộ, phụ cấp ổn định theo hàm.'
  ],
  'Sư phạm & Quản lý giáo dục': [
    'Xét theo môn chuyên ngành; cần học lực Khá/Giỏi.',
    '**Sư phạm HN, SP HCM** (21–27đ); tra Đề án.',
    'Học **4 năm** tâm lý lứa tuổi, phương pháp dạy.',
    'Áp lực chỉ tiêu thi đua, kỳ vọng phụ huynh.',
    'Lương **6–10tr**, 5–8 năm **15–30tr** (×2.6).'
  ],
  'Tâm lý học & Dịch vụ tham vấn / Xã hội': [
    'Xét **C00, D01**; cần biết lắng nghe, thấu cảm.',
    '**KHXH&NV, Sư phạm** (20–25.5đ); tra Đề án.',
    'Học **4 năm** tâm lý học, kỹ thuật tham vấn.',
    'Dễ nhiễm năng lượng tiêu cực, chứng chỉ gắt.',
    'Lương **7–12tr**, 5–8 năm **20–40tr** (×2.9).'
  ],
  'Truyền thông / Báo chí & Quan hệ công chúng (PR)': [
    'Xét **D01, C00**; cần diễn đạt và viết lách tốt.',
    '**Học viện Báo chí, KHXH&NV** (22–27đ); tra Đề án.',
    'Học **4 năm** sáng tạo nội dung, làm sự kiện.',
    'Trực tin 24/7, áp lực mạng xã hội, khủng hoảng.',
    'Lương **8–13tr**, 5–8 năm **25–48tr** (×3.1).'
  ],
  'Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện': [
    'Xét **H00, V00, D01**; cần khiếu thẩm mỹ thị giác.',
    '**Mỹ thuật CN, PTIT** (20–25đ); tra Đề án.',
    'Học **4 năm** Photoshop, Illustrator, 3D.',
    'Sửa thiết kế liên tục, bí ý tưởng, mỏi mắt.',
    'Lương **8–14tr**, 5–8 năm **25–50tr** (×3.2).'
  ],
  'Âm nhạc, Biểu diễn & Nghệ thuật sân khấu': [
    'Xét **N00, S00**; bắt buộc thi năng khiếu.',
    '**HV Âm nhạc QG, SKĐA**; tra Đề án tuyển sinh.',
    'Học **4 năm** thanh nhạc, diễn xuất sân khấu.',
    'Tập luyện khắc nghiệt, đào thải cực nhanh.',
    'Thu nhập theo hợp đồng show, chênh lệch lớn.'
  ],
  'Thể thao & Khoa học vận động': [
    'Xét **T00, T01**; bắt buộc qua bài test thể lực.',
    '**ĐH Sư phạm TDTT** (18–22đ); tra Đề án.',
    'Học **4 năm** sinh lý vận động, huấn luyện.',
    'Nguy cơ chấn thương khớp, tuổi nghề ngắn.',
    'Lương **7–12tr**, 5–8 năm **20–40tr** (×2.8).'
  ],
  'Du lịch / Quản trị khách sạn & Dịch vụ F&B': [
    'Xét **D01, A01**; cần giao tiếp tốt, Tiếng Anh.',
    '**NEU, Thương mại, ĐH Hà Nội** (20–25đ); tra Đề án.',
    'Học **4 năm** điều hành tour, buồng phòng.',
    'Làm việc ngày lễ Tết, đứng nhiều giờ liền.',
    'Lương **7–12tr**, 5–8 năm **20–40tr** (×2.9).'
  ],
  'Ngôn ngữ học & Biên phiên dịch quốc tế': [
    'Xét **D01, D04**; bắt buộc có phản xạ ngoại ngữ.',
    '**Ngoại ngữ ĐHQG, ĐH Hà Nội** (22–26.5đ); tra Đề án.',
    'Học **4 năm** dịch cabin, văn hóa đối ngoại.',
    'Áp lực chuẩn xác trực tiếp, cạnh tranh với AI.',
    'Lương **9–15tr**, 5–8 năm **25–50tr** (×3.0).'
  ],
  'Logistics & Quản trị chuỗi cung ứng': [
    'Xét **A00, A01, D01**; cần giỏi Tiếng Anh.',
    '**FTU, NEU, GTVT** (22–27đ); tra Đề án.',
    'Học **4 năm** kho bãi, xuất nhập khẩu, cảng.',
    'Đơn hàng gấp, lệch múi giờ, rủi ro tắc cảng.',
    'Lương **8–14tr**, 5–8 năm **25–50tr** (×3.1).'
  ],
  'Hàng không & Hàng hải': [
    'Xét **A00, A01**; chuẩn chiều cao, sức khỏe, Anh.',
    '**HV Hàng không, Hàng hải VN** (19–25đ); tra Đề án.',
    'Học **4–5 năm** an toàn bay, lái tàu biển.',
    'Lịch bay/tàu xa nhà liên tục, khám sức khỏe gắt.',
    'Lương **12–25tr**, 5–8 năm **40–90tr** (×3.4).'
  ]
};

// ============================================================================
// NGƯỠNG ĐIỂM THAM CHIẾU 24 NGÀNH, ÁNH XẠ MBTI & TRƯỜNG QUỐC TẾ DU HỌC
// ============================================================================
const CAREER_BENCHMARK_RANGES = {
  'Công nghệ thông tin & Lập trình phần mềm': { top: 26.5, mid: 23.0, safe: 19.0, topNames: 'Bách khoa, ĐH Công nghệ', midNames: 'PTIT, SPKT, GTVT', safeNames: 'ĐH Mở, Thăng Long' },
  'Khoa học máy tính & Trí tuệ nhân tạo (AI)': { top: 27.0, mid: 24.0, safe: 19.5, topNames: 'Bách khoa HN, ĐHQG', midNames: 'PTIT, BK Đà Nẵng', safeNames: 'Thủy Lợi, FPT' },
  'Kinh tế / Quản trị kinh doanh & Marketing': { top: 26.0, mid: 23.0, safe: 19.0, topNames: 'FTU, NEU, UEH', midNames: 'Thương mại, HVNH', safeNames: 'UFM, ĐH Công đoàn' },
  'Tài chính - Ngân hàng & Kế toán - Kiểm toán': { top: 25.5, mid: 22.5, safe: 18.5, topNames: 'HV Tài chính, FTU, NEU', midNames: 'HV Ngân hàng, TMU', safeNames: 'ĐH Mở, HUB' },
  'Y khoa / Dược học & Khoa học sức khỏe': { top: 26.5, mid: 23.5, safe: 19.5, topNames: 'Y Hà Nội, Y Dược HCM', midNames: 'Y Huế, Y Cần Thơ', safeNames: 'Y BMT, NTT' },
  'Điều dưỡng & Kỹ thuật Y sinh': { top: 22.5, mid: 19.5, safe: 17.5, topNames: 'Y Hà Nội, Y Dược HCM', midNames: 'ĐD Nam Định, YTCC', safeNames: 'Y địa phương' },
  'Kỹ thuật / Cơ điện tử & Tự động hóa': { top: 25.0, mid: 22.0, safe: 18.0, topNames: 'Bách khoa HN/HCM', midNames: 'SPKT, Công nghiệp HN', safeNames: 'KTCN Thái Nguyên' },
  'Điện - Điện tử & Năng lượng tái tạo': { top: 24.5, mid: 21.5, safe: 18.0, topNames: 'Bách khoa HN/HCM', midNames: 'Điện lực, Công nghiệp', safeNames: 'Thủy Lợi, Mỏ-Địa chất' },
  'Kiến trúc & Thiết kế nội thất': { top: 23.0, mid: 20.0, safe: 17.5, topNames: 'Kiến trúc HN/HCM', midNames: 'MTCN, Tôn Đức Thắng', safeNames: 'Văn Lang, NTT' },
  'Xây dựng & Quản lý dự án': { top: 22.0, mid: 19.0, safe: 17.0, topNames: 'Xây dựng HN, BK HCM', midNames: 'Thủy Lợi, SPKT', safeNames: 'CN GTVT, XD Miền Trung' },
  'Nông nghiệp công nghệ cao & Công nghệ thực phẩm': { top: 21.5, mid: 18.5, safe: 16.5, topNames: 'HV Nông nghiệp, Nông Lâm', midNames: 'ĐH Cần Thơ, Công thương', safeNames: 'NL Thái Nguyên' },
  'Môi trường & Khoa học bền vững': { top: 20.5, mid: 18.0, safe: 16.0, topNames: 'KHTN HN/HCM, Bách khoa', midNames: 'Tài nguyên MT, Cần Thơ', safeNames: 'Nông Lâm, ĐH vùng' },
  'Luật / Ngoại giao & Khoa học xã hội': { top: 25.5, mid: 22.5, safe: 18.5, topNames: 'Luật HN/HCM, HVNG', midNames: 'Luật ĐHQG, ĐH Mở', safeNames: 'Công đoàn, UEF' },
  'Công an & Quân đội': { top: 25.5, mid: 22.5, safe: 20.0, topNames: 'HV An ninh, CSND, KTQS', midNames: 'Học viện CAND/QĐ', safeNames: 'Hệ trung cấp/sơ tuyển' },
  'Sư phạm & Quản lý giáo dục': { top: 25.0, mid: 21.5, safe: 18.5, topNames: 'Sư phạm HN/HCM', midNames: 'Sư phạm Huế, Đà Nẵng', safeNames: 'Sư phạm tỉnh' },
  'Tâm lý học & Dịch vụ tham vấn / Xã hội': { top: 24.0, mid: 20.5, safe: 18.0, topNames: 'KHXH&NV, Sư phạm', midNames: 'Công đoàn, Văn Hiến', safeNames: 'Văn Lang, Gia Định' },
  'Truyền thông / Báo chí & Quan hệ công chúng (PR)': { top: 25.5, mid: 22.0, safe: 18.5, topNames: 'HV Báo chí, KHXH&NV', midNames: 'ĐH Hà Nội, ĐH Huế', safeNames: 'Văn Lang, UEF' },
  'Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện': { top: 24.0, mid: 20.5, safe: 18.0, topNames: 'Mỹ thuật CN, PTIT', midNames: 'Kiến trúc, Văn Lang', safeNames: 'ĐH Mở, FPT' },
  'Âm nhạc, Biểu diễn & Nghệ thuật sân khấu': { top: 22.0, mid: 19.0, safe: 17.0, topNames: 'HV Âm nhạc QG, SKĐA', midNames: 'Nhạc viện HCM, VHNT', safeNames: 'SP Nghệ thuật' },
  'Thể thao & Khoa học vận động': { top: 21.0, mid: 18.0, safe: 16.0, topNames: 'SP TDTT HN/HCM', midNames: 'TDTT Bắc Ninh/ĐN', safeNames: 'Khoa GDTC các trường' },
  'Du lịch / Quản trị khách sạn & Dịch vụ F&B': { top: 24.0, mid: 20.5, safe: 17.5, topNames: 'NEU, ĐH Hà Nội', midNames: 'Thương mại, Văn Hóa', safeNames: 'Công đoàn, Thăng Long' },
  'Ngôn ngữ học & Biên phiên dịch quốc tế': { top: 24.5, mid: 21.5, safe: 18.0, topNames: 'Ngoại ngữ ĐHQG, HANU', midNames: 'SP HCM, HUFLIT', safeNames: 'Thăng Long, UEF' },
  'Logistics & Quản trị chuỗi cung ứng': { top: 26.0, mid: 22.5, safe: 19.0, topNames: 'FTU, NEU, UEH', midNames: 'Thương mại, GTVT, HH', safeNames: 'UFM, Công thương' },
  'Hàng không & Hàng hải': { top: 23.5, mid: 20.5, safe: 18.0, topNames: 'HV Hàng không, Bách khoa', midNames: 'Hàng hải VN, GTVT', safeNames: 'Kỹ thuật viên HK/HH' }
};

const GLOBAL_STUDY_ABROAD_BENCHMARKS = [
  { name: 'Arizona State University (ASU)', country: 'Mỹ', minGpa: 7.5, minIelts: 6.0, minSat: 1150, tuition: '~$32,000/năm (có học bổng $5k–$15k)', majors: ['CNTT', 'Kỹ thuật', 'Kinh tế'] },
  { name: 'University of Illinois Chicago (UIC)', country: 'Mỹ', minGpa: 8.0, minIelts: 6.5, minSat: 1250, tuition: '~$30,000/năm', majors: ['CNTT', 'Y sinh', 'Kinh doanh'] },
  { name: 'Purdue University', country: 'Mỹ', minGpa: 8.5, minIelts: 6.5, minSat: 1350, tuition: '~$29,000/năm', majors: ['Kỹ thuật', 'Hàng không', 'AI'] },
  { name: 'Monash University', country: 'Úc', minGpa: 8.0, minIelts: 6.5, minSat: null, tuition: '~AUD 45,000/năm', majors: ['CNTT', 'Kinh tế', 'Dược'] },
  { name: 'UTS Sydney', country: 'Úc', minGpa: 7.8, minIelts: 6.5, minSat: null, tuition: '~AUD 42,000/năm', majors: ['CNTT', 'Thiết kế', 'Truyền thông'] },
  { name: 'University of Melbourne', country: 'Úc', minGpa: 8.5, minIelts: 6.5, minSat: 1320, tuition: '~AUD 48,000/năm', majors: ['Y sinh', 'Tài chính', 'Luật'] },
  { name: 'University of Leeds', country: 'Anh', minGpa: 8.0, minIelts: 6.5, minSat: null, tuition: '~£26,000/năm', majors: ['Kinh tế', 'Truyền thông', 'Kỹ thuật'] },
  { name: 'University of Manchester', country: 'Anh', minGpa: 8.3, minIelts: 6.5, minSat: null, tuition: '~£28,000/năm', majors: ['CNTT', 'Tài chính', 'Kiến trúc'] },
  { name: 'University of Alberta', country: 'Canada', minGpa: 8.0, minIelts: 6.5, minSat: null, tuition: '~CAD 31,000/năm', majors: ['AI', 'Kỹ thuật', 'Nông nghiệp'] },
  { name: 'York University', country: 'Canada', minGpa: 7.5, minIelts: 6.5, minSat: null, tuition: '~CAD 33,000/năm', majors: ['Kinh doanh', 'Tâm lý', 'Thiết kế'] },
  { name: 'Nanyang Technological University (NTU)', country: 'Singapore', minGpa: 8.8, minIelts: 6.5, minSat: 1400, tuition: '~SGD 18,000/năm (trợ giá MOE)', majors: ['AI', 'Điện tử', 'Truyền thông'] },
  { name: 'TU Munich (TUM)', country: 'Đức', minGpa: 8.0, minIelts: 6.5, minSat: null, tuition: 'Miễn học phí (~€150–€300/kỳ)', majors: ['Kỹ thuật', 'CNTT', 'Cơ điện tử'] },
  { name: 'Waseda University', country: 'Nhật Bản', minGpa: 8.0, minIelts: 6.5, minSat: 1300, tuition: '~¥1.5M/năm (học bổng 30–50%)', majors: ['Kinh tế', 'Khoa học máy tính', 'Luật'] },
  { name: 'KAIST', country: 'Hàn Quốc', minGpa: 8.5, minIelts: 6.5, minSat: 1380, tuition: 'Miễn 100% học phí nếu giữ GPA', majors: ['CNTT', 'AI', 'Tự động hóa'] }
];

function evaluateMbtiCareerMatch(mbti4, careerName, axes = null) {
  const details = getMbtiDetails(mbti4);
  if (!details) return null;
  const code = details.type;
  const cn = normalizeQuery(careerName || '');
  const normAxes = normalizeMbtiAxes(axes, code);
  const axesSummary = formatMbtiAxesSummary(normAxes, code);

  const isTechEng = /(công nghệ|máy tính|\bai\b|kỹ thuật|cơ điện|điện|xây dựng|hàng không|dữ liệu)/.test(cn);
  const isBizSales = /(kinh tế|quản trị|marketing|du lịch|khách sạn|f&b)/.test(cn);
  const isStructuredProc = /(tài chính|ngân hàng|kế toán|kiểm toán|công an|quân đội|luật|logistics|xây dựng)/.test(cn);
  const isCareEdu = /(y khoa|dược|điều dưỡng|sư phạm|tâm lý)/.test(cn);
  const isCreativeComm = /(kiến trúc|truyền thông|báo chí|thiết kế|âm nhạc|biểu diễn|ngôn ngữ|thể thao)/.test(cn);

  const isE = code[0] === 'E';
  const isI = code[0] === 'I';
  const isN = code[1] === 'N';
  const isS = code[1] === 'S';
  const isT = code[2] === 'T';
  const isF = code[2] === 'F';
  const isJ = code[3] === 'J';
  const isP = code[3] === 'P';

  const s1 = (details.strengths && details.strengths[0]) ? String(details.strengths[0]).replace(/\.+$/, '').trim() : String(details.desc || '').replace(/\.+$/, '').trim();
  const s2 = (details.strengths && details.strengths[1]) ? String(details.strengths[1]).replace(/\.+$/, '').trim() : '';
  const boredomEnv = String(details.boredomEnv || '').replace(/\.+$/, '').trim();

  let hasTension = false;
  let cautionReason = '';
  let fitLabel = `Hợp **${code}**`;

  if (cn) {
    if (isStructuredProc && /(tài chính|kế toán|kiểm toán|công an|quân đội|hành chính|logistics)/.test(cn) && (isN && isP || code === 'INTJ' || code === 'ENTP' || code === 'ISFP')) {
      hasTension = true;
      cautionReason = `Ngành thiên về quy trình chặt, giấy tờ/quy chuẩn lặp lại — dễ chạm điểm chán (*${boredomEnv}*).`;
    } else if ((isCareEdu || isBizSales || /(truyền thông|du lịch|sư phạm|điều dưỡng)/.test(cn)) && isI && isT) {
      hasTension = true;
      cautionReason = `Ngành đòi hỏi giao tiếp số đông/cảm xúc liên tục; nhóm **${code}** cần giữ khoảng không gian tập trung chuyên môn riêng (*lưu ý:* ${boredomEnv}).`;
    } else if ((isTechEng || /(kế toán|kiểm toán|cơ điện|điện - điện tử)/.test(cn)) && isF && isE) {
      hasTension = true;
      cautionReason = `Đặc thù nhiều giờ làm việc độc lập với số liệu/mã lệnh dễ chạm *${boredomEnv}*; nên chọn nhánh hướng con người/sản phẩm (BA, PM, EdTech).`;
    } else if ((isCreativeComm || isBizSales) && (code === 'ISTJ' || code === 'ESTJ' || code === 'ISFJ')) {
      hasTension = true;
      cautionReason = `Ngành sáng tạo/thị trường thay đổi liên tục, thiếu khung quy chuẩn cố định dễ chạm *${boredomEnv}*; nên chọn vị trí quản trị tiến độ/vận hành.`;
    } else if (/(y khoa|điều dưỡng|tâm lý|sư phạm)/.test(cn) && isT && !isF) {
      hasTension = false;
      cautionReason = `Dù lý trí **T** giúp phân tích chuẩn, vẫn cần rèn thêm lắng nghe cảm xúc & tránh *${boredomEnv}*.`;
    } else if (isS && /(khoa học máy tính|trí tuệ nhân tạo|triết|nghiên cứu)/.test(cn) && !/(kỹ thuật|công nghệ|ứng dụng)/.test(cn)) {
      hasTension = true;
      cautionReason = `Ngành nặng lý thuyết trừu tượng kéo dài có thể chạm *${boredomEnv}*; nên ưu tiên hướng thực hành ứng dụng.`;
    }
  }

  if (!cautionReason && boredomEnv) {
    cautionReason = `Cần tránh môi trường rơi vào: *${boredomEnv}*.`;
  }
  if (hasTension) {
    fitLabel = `Lưu ý khi chọn (**${code}**)`;
  }

  const strengthText = s2 ? `**${s1}** và **${s2}**` : `**${s1}**`;
  const axesClause = axesSummary ? ` (thiên hướng 12 câu: **${axesSummary}**)` : '';
  const fitReason = cn
    ? `Phát huy 2 điểm mạnh của **${code}**: ${strengthText}${axesClause}.`
    : `Thế mạnh cốt lõi: ${strengthText}${axesClause}.`;

  return {
    type: code,
    title: details.title,
    strengths: details.strengths || [],
    boredomEnv,
    axesSummary,
    hasTension,
    fitLabel,
    fitReason,
    cautionReason
  };
}

function getMbtiCareerFitNote(mbti4, careerName, axes = null) {
  const match = evaluateMbtiCareerMatch(mbti4, careerName, axes);
  if (!match) return '';
  const s1 = match.strengths[0] || '';
  const axesShort = match.axesSummary ? ` (${match.axesSummary})` : '';
  if (match.hasTension && match.boredomEnv) {
    return `${s1}${axesShort}; cần lưu ý tránh *${match.boredomEnv}*.`;
  }
  return `${s1}${axesShort}${match.boredomEnv ? ` — lưu ý tránh *${match.boredomEnv}*` : '.'}`;
}

function formatScoreFitLabel(targetScore, userScore) {
  if (userScore == null || targetScore == null || !Number.isFinite(targetScore)) return null;
  const diff = Number((userScore - targetScore).toFixed(1));
  if (diff >= 1.5) return { tier: 'safe', label: `🛡️ **An toàn** (+${diff}đ)`, targetScore, diff };
  if (diff >= -1.0) return { tier: 'fit', label: `✅ **Vừa sức** (${diff >= 0 ? '+' : ''}${diff}đ)`, targetScore, diff };
  return { tier: 'dream', label: `🔥 **Mơ ước** (thiếu **${Math.abs(diff).toFixed(1)}đ**)`, targetScore, diff };
}

function evaluateSchoolFitStatus(sch, userScore) {
  if (userScore == null || !sch) return null;
  if (sch.benchmarks && Array.isArray(sch.benchmarks.comboBenchmarks) && sch.benchmarks.comboBenchmarks.length) {
    const scoresList = sch.benchmarks.comboBenchmarks.map(b => parseFiniteNumber(b.score)).filter(n => n !== null);
    if (scoresList.length) {
      return formatScoreFitLabel(Math.min(...scoresList), userScore);
    }
  }
  if (sch.score_range) {
    const nums = String(sch.score_range).match(/\d+(?:[.,]\d+)?/g);
    if (nums && nums.length > 0) {
      const parsedNums = nums.map(n => parseFiniteNumber(n)).filter(n => n !== null);
      if (parsedNums.length > 0) {
        const target = parsedNums.length >= 2 ? Number(((parsedNums[0] + parsedNums[1]) / 2).toFixed(1)) : parsedNums[0];
        return formatScoreFitLabel(target, userScore);
      }
    }
  }
  return null;
}

function getInternationalSchoolsPool(c) {
  const richFallback = (typeof RAW_INTERNATIONAL_UNIVERSITIES_DATA !== 'undefined' && Array.isArray(RAW_INTERNATIONAL_UNIVERSITIES_DATA) && RAW_INTERNATIONAL_UNIVERSITIES_DATA.length > 0)
    ? (typeof normalizeIntlUniversityRecord === 'function'
      ? RAW_INTERNATIONAL_UNIVERSITIES_DATA.map(normalizeIntlUniversityRecord)
      : RAW_INTERNATIONAL_UNIVERSITIES_DATA)
    : null;
  const winIntl = (typeof window !== 'undefined' && Array.isArray(window.INTERNATIONAL_UNIVERSITIES_DATA) && window.INTERNATIONAL_UNIVERSITIES_DATA.length > 0)
    ? window.INTERNATIONAL_UNIVERSITIES_DATA
    : null;
  const ctxIntl = (c && Array.isArray(c.intlSchools) && c.intlSchools.length > 0) ? c.intlSchools : null;
  const src = (richFallback && (!ctxIntl || richFallback.length > ctxIntl.length))
    ? richFallback
    : (ctxIntl || winIntl || GLOBAL_STUDY_ABROAD_BENCHMARKS);

  return (src || []).map(sch => {
    const country = String(sch.country || 'Quốc tế');
    const cLow = country.toLowerCase();
    let region = sch.region ? String(sch.region) : '';
    if (!region) {
      if (cLow.includes('việt nam') || cLow.includes('quốc tế tại vn')) region = 'Chương trình quốc tế tại VN';
      else if (cLow.includes('mỹ') || cLow.includes('canada')) region = 'Mỹ';
      else if (cLow.includes('úc')) region = 'Úc';
      else if (cLow.includes('anh')) region = 'Anh';
      else if (cLow.includes('singapore') || cLow.includes('nhật') || cLow.includes('hàn')) region = 'Singapore/Châu Á';
      else region = 'Châu Âu khác';
    } else if (/việt nam|tại vn/i.test(region)) {
      region = 'Chương trình quốc tế tại VN';
    }
    const rawTuitionUsd = parseFiniteNumber(sch.tuitionUsd);
    return {
      name: String(sch.name || 'International University'),
      country,
      region,
      minGpa: parseFiniteNumber(sch.minGpa) || 8.0,
      minIelts: parseFiniteNumber(sch.minIelts) || 6.5,
      minSat: parseFiniteNumber(sch.minSat),
      tuitionUsd: rawTuitionUsd != null ? rawTuitionUsd : null,
      tuition: String(sch.tuitionRef || sch.tuition || (rawTuitionUsd != null ? formatUsdYear(rawTuitionUsd) : 'Theo biểu phí từng năm')),
      scholarship: String(sch.scholarship || 'Học bổng thành tích & hỗ trợ tài chính'),
      extracurricular: String(sch.extracurricular || 'Bài luận cá nhân + Hoạt động ngoại khóa theo ngành'),
      majors: Array.isArray(sch.majors) ? sch.majors : ['Đa ngành']
    };
  });
}

function resolveIntlTargetRegion(queryStr, fallbackCountry) {
  const text = normalizeQuery((queryStr || '') + ' ' + (fallbackCountry || ''));
  if (!text) return { region: '', countryHint: '' };
  if (/việt nam|tại vn|quốc tế tại vn|rmit|vinuni|buv|fulbright|usth|vgu/.test(text)) {
    return { region: 'Chương trình quốc tế tại VN', countryHint: '' };
  }
  if (/canada/.test(text)) return { region: 'Mỹ', countryHint: 'Canada' };
  if (/mỹ|hoa kỳ|usa/.test(text)) return { region: 'Mỹ', countryHint: 'Mỹ' };
  if (/úc|australia/.test(text)) return { region: 'Úc', countryHint: 'Úc' };
  if (/anh|uk/.test(text)) return { region: 'Anh', countryHint: 'Anh' };
  if (/singapore|nhật|hàn|châu á/.test(text)) {
    const ch = /nhật/.test(text) ? 'Nhật Bản' : (/hàn/.test(text) ? 'Hàn Quốc' : (/singapore/.test(text) ? 'Singapore' : ''));
    return { region: 'Singapore/Châu Á', countryHint: ch };
  }
  if (/đức|hà lan|châu âu/.test(text)) {
    const ch = /đức/.test(text) ? 'Đức' : (/hà lan/.test(text) ? 'Hà Lan' : '');
    return { region: 'Châu Âu khác', countryHint: ch };
  }
  return { region: '', countryHint: String(fallbackCountry || '') };
}

function shortenIntlSchoolName(name) {
  const s = String(name || '').trim();
  const paren = s.match(/\(([A-Za-z0-9]{2,8})\)/);
  if (paren) return paren[1];
  if (/RMIT/i.test(s)) return 'RMIT VN';
  if (/VinUni/i.test(s)) return 'VinUni';
  if (/Fulbright/i.test(s)) return 'Fulbright VN';
  if (/BUV/i.test(s)) return 'BUV';
  if (/USTH/i.test(s)) return 'USTH';
  if (/VGU/i.test(s)) return 'VGU';
  return s.replace(/^Trường\s+ĐH\s+/i, '').replace(/^Đại\s+học\s+/i, '').split(/\s+/).slice(0, 3).join(' ');
}

function getChatbotMajorName(m) {
  if (typeof m === 'string') return m.trim();
  if (m && typeof m === 'object') return String(m.majorName || m.name || '').trim();
  return '';
}

function getCareerMatchScoreForIntl(sch, careerName) {
  if (!careerName || !sch || !Array.isArray(sch.majors)) return 0;
  const cn = normalizeQuery(careerName);
  const majorsLow = sch.majors.map(m => normalizeQuery(getChatbotMajorName(m)));
  const exact = majorsLow.some(m => cn.includes(m) || m.includes(cn));
  if (exact) return 40;
  const groups = [
    [/công nghệ|máy tính|\bai\b|dữ liệu|phần mềm|kỹ thuật|cơ điện|điện|xây dựng/, /(công nghệ|máy tính|\bai\b|trí tuệ|kỹ thuật|điện|dữ liệu|robotics)/],
    [/kinh tế|quản trị|marketing|tài chính|ngân hàng|kế toán|logistics/, /(kinh tế|kinh doanh|tài chính|marketing|quản trị|thương mại|logistics)/],
    [/y khoa|dược|điều dưỡng|sức khỏe/, /(y|dược|sinh|sức khỏe|y khoa)/],
    [/thiết kế|kiến trúc|truyền thông|báo chí|âm nhạc/, /(thiết kế|kiến trúc|truyền thông|nghệ thuật|sáng tạo)/],
    [/luật|tâm lý|ngôn ngữ|sư phạm|du lịch/, /(luật|tâm lý|ngôn ngữ|giáo dục|khách sạn|xã hội)/]
  ];
  for (const [cRe, mRe] of groups) {
    if (cRe.test(cn) && majorsLow.some(m => mRe.test(m))) return 30;
  }
  return 0;
}

function selectIntlSchoolsForProfile(c, queryStr = '', careerHint = '') {
  const pool = getInternationalSchoolsPool(c);
  const { region, countryHint } = resolveIntlTargetRegion(queryStr, c && c.studyAbroadCountry);
  const careerName = careerHint || matchCareerFromQuery(queryStr || '') ||
    (c && c.top && c.top.name) ||
    (c && c.injected && c.injected.goals && c.injected.goals.dreamMajor) || '';

  let filtered = pool;
  if (countryHint) {
    const cLow = countryHint.toLowerCase();
    const byCountry = pool.filter(sch =>
      sch.country.toLowerCase().includes(cLow) || cLow.includes(sch.country.toLowerCase()) ||
      sch.name.toLowerCase().includes(cLow)
    );
    if (byCountry.length > 0) filtered = byCountry;
    else if (region) {
      const byReg = pool.filter(sch => sch.region === region);
      if (byReg.length > 0) filtered = byReg;
    }
  } else if (region) {
    const byReg = pool.filter(sch => sch.region === region);
    if (byReg.length > 0) filtered = byReg;
  }

  const budget = c && c.budgetUsdPerYear != null && c.budgetUsdPerYear > 0 ? c.budgetUsdPerYear : null;
  const scored = filtered.map(sch => {
    let sc = getCareerMatchScoreForIntl(sch, careerName);
    if (countryHint && sch.country.toLowerCase().includes(countryHint.toLowerCase())) sc += 25;
    else if (region && sch.region === region) sc += 20;
    if (budget !== null && sch.tuitionUsd != null) {
      sc += sch.tuitionUsd <= budget ? 15 : -5;
    }
    const evalRes = evaluateStudyAbroadCandidate(sch, c || {});
    if (evalRes.isEligible) sc += 10;
    return { sch, sc, evalRes };
  });
  scored.sort((a, b) => b.sc - a.sc);
  return { list: scored.map(x => x.sch), region, countryHint, pool, careerName };
}

function evaluateStudyAbroadCandidate(sch, c) {
  const gaps = [];
  const strengths = [];

  if (c && c.gpaThpt != null) {
    if (c.gpaThpt >= sch.minGpa) strengths.push(`GPA ${c.gpaThpt}/${sch.minGpa}`);
    else gaps.push(`thiếu **${(sch.minGpa - c.gpaThpt).toFixed(1)} GPA** (${c.gpaThpt}/${sch.minGpa})`);
  } else {
    gaps.push(`cần GPA **≥ ${sch.minGpa}**`);
  }

  if (c && c.ielts != null) {
    if (c.ielts >= sch.minIelts) strengths.push(`IELTS ${c.ielts}/${sch.minIelts}`);
    else gaps.push(`thiếu **${(sch.minIelts - c.ielts).toFixed(1)} IELTS** (${c.ielts}/${sch.minIelts})`);
  } else {
    gaps.push(`chưa có IELTS (cần **≥ ${sch.minIelts}**)`);
  }

  if (sch.minSat) {
    if (c && c.sat != null) {
      if (c.sat >= sch.minSat) strengths.push(`SAT ${c.sat}/${sch.minSat}`);
      else gaps.push(`thiếu **${sch.minSat - c.sat} SAT** (${c.sat}/${sch.minSat})`);
    } else {
      gaps.push(`SAT khuyến nghị **≥ ${sch.minSat}**`);
    }
  }

  const isEligible = Boolean(c) &&
    c.gpaThpt != null && c.gpaThpt >= sch.minGpa &&
    c.ielts != null && c.ielts >= sch.minIelts &&
    (!sch.minSat || (c.sat != null && c.sat >= sch.minSat));

  const tuitionUsd = parseFiniteNumber(sch.tuitionUsd);
  const budgetUsd = c && c.budgetUsdPerYear != null && c.budgetUsdPerYear > 0 ? c.budgetUsdPerYear : null;
  const overBudget = Boolean(budgetUsd !== null && tuitionUsd !== null && tuitionUsd > budgetUsd);
  const diffUsd = overBudget ? Math.round(tuitionUsd - budgetUsd) : 0;
  const budgetNote = overBudget
    ? `💸 **Vượt ngân sách** (+$${diffUsd.toLocaleString('en-US')}/năm — cần săn học bổng)`
    : (budgetUsd !== null && tuitionUsd !== null
      ? `💵 Trong ngân sách (${formatUsdYear(tuitionUsd)})`
      : '');

  let statusBadge;
  if (isEligible && !overBudget) {
    statusBadge = `✅ **Đạt chuẩn** (${strengths.join(', ')})`;
  } else if (isEligible && overBudget) {
    statusBadge = `✅ **Đạt học thuật** (${strengths.join(', ')}) · ${budgetNote}`;
  } else if (overBudget) {
    statusBadge = `⚠️ **Cần bổ sung chứng chỉ:** ${gaps.join(' · ')} · ${budgetNote}`;
  } else {
    statusBadge = `⚠️ **Cần bổ sung chứng chỉ:** ${gaps.join(' · ')}`;
  }

  return { isEligible, gaps, strengths, overBudget, diffUsd, budgetNote, statusBadge };
}

function buildStudyAbroadAdviceResponse(c, queryStr = '') {
  const { list, region, countryHint, pool } = selectIntlSchoolsForProfile(c, queryStr);
  const topList = list.slice(0, 3);

  const profileSummaryParts = [
    `GPA: **${c.gpaThpt != null ? `${c.gpaThpt}/10` : 'Chưa nhập'}**`,
    `IELTS: **${c.ielts != null ? c.ielts : 'Chưa nhập'}**`,
    `SAT: **${c.sat != null ? c.sat : 'Chưa nhập'}**`
  ];
  if (c.budgetLabel) {
    profileSummaryParts.push(`Ngân sách: **${c.budgetLabel}**`);
  }

  // Đối chiếu nhanh với chuẩn phổ biến du học (GPA 8.0+, IELTS 6.5+, SAT 1350+)
  const stdGaps = [];
  if (c.gpaThpt != null) {
    if (c.gpaThpt < 8.0) stdGaps.push(`thiếu **${(8.0 - c.gpaThpt).toFixed(1)} GPA**`);
  } else stdGaps.push('chưa có **GPA THPT**');
  if (c.ielts != null) {
    if (c.ielts < 6.5) stdGaps.push(`thiếu **${(6.5 - c.ielts).toFixed(1)} IELTS**`);
  } else stdGaps.push('chưa có **IELTS**');
  if (c.sat != null) {
    if (c.sat < 1350) stdGaps.push(`thiếu **${1350 - c.sat} SAT**`);
  } else stdGaps.push('chưa có **SAT**');

  let anyOverBudget = false;
  let allOverBudget = topList.length > 0;
  const lines = topList.map(sch => {
    const evalRes = evaluateStudyAbroadCandidate(sch, c);
    if (evalRes.overBudget) anyOverBudget = true;
    else allOverBudget = false;
    return `• **${sch.name} (${sch.country})** — Chuẩn **GPA ≥ ${sch.minGpa} | IELTS ≥ ${sch.minIelts}${sch.minSat ? ` | SAT ≥ ${sch.minSat}` : ''}** (${sch.tuition}).\n` +
      `  → Đối chiếu: ${evalRes.statusBadge}.\n` +
      `  → Ngoại khóa & Học bổng: ${sch.extracurricular} · *${sch.scholarship}*.`;
  }).join('\n');

  let budgetAltLine = '';
  if (c.budgetUsdPerYear != null && (allOverBudget || anyOverBudget)) {
    const withinBudget = pool
      .filter(sch => sch.tuitionUsd != null && sch.tuitionUsd <= c.budgetUsdPerYear)
      .sort((a, b) => evaluateStudyAbroadCandidate(b, c).isEligible - evaluateStudyAbroadCandidate(a, c).isEligible || a.tuitionUsd - b.tuitionUsd)
      .slice(0, 3);
    if (withinBudget.length > 0) {
      const altNames = withinBudget.map(x => `**${x.name}** (${formatUsdYear(x.tuitionUsd)})`).join(', ');
      budgetAltLine = `\n• 💡 **Gợi ý vừa ngân sách ≤ ${c.budgetLabel || formatUsdYear(c.budgetUsdPerYear)}:** ${altNames}.`;
    }
  }

  const areaLabel = region || countryHint;
  const countryLabel = areaLabel ? ` (${areaLabel})` : '';
  const stdSummary = stdGaps.length === 0
    ? `✅ **Đạt chuẩn** nền tảng săn học bổng (GPA **8.0+**, IELTS **6.5+**, SAT **1350+**)!`
    : `⚠️ **Cần bổ sung chứng chỉ** so với chuẩn phổ biến (**GPA 8.0+ · IELTS 6.5+ · SAT 1350+**): ${stdGaps.join(', ')}.`;

  return `✈️ **Đánh giá Hồ sơ Du học & Trường Quốc tế${countryLabel}:**\n` +
    `• **Hồ sơ hiện tại:** ${profileSummaryParts.join(' · ')}${c.mbti4 ? ` · MBTI **${c.mbti4}**` : ''}.\n` +
    `• ${stdSummary}\n` +
    `${lines}` +
    budgetAltLine + `\n` +
    `💬 Bạn muốn tối ưu **IELTS/SAT**, chọn **bài luận & ngoại khóa**, hay lọc thêm trường **trong ngân sách**?`;
}

function buildStudyAbroadEssayAndActivitiesResponse(c, queryStr = '') {
  const { list, region, countryHint } = selectIntlSchoolsForProfile(c, queryStr);
  const topList = list.slice(0, 3);
  const targetLabel = region || countryHint || 'Quốc tế';

  const schoolTips = topList.map(sch =>
    `• **${sch.name} (${sch.country}):** ${sch.extracurricular} · *${sch.scholarship}*.`
  ).join('\n');

  return `🏆 **Chiến lược Bài luận & Hoạt động ngoại khóa (${targetLabel}):**\n` +
    `• **Bài luận cá nhân (Personal Statement / SOP):** Kể **1 câu chuyện thật** cho thấy bạn giải quyết vấn đề gì trong ngành mục tiêu, tránh liệt kê thành tích khô khan.\n` +
    `• **Ngoại khóa chất lượng hơn số lượng:** Ưu tiên **1–2 dự án chiều sâu** (CLB, nghiên cứu khoa học KHKT, dự án cộng đồng hoặc sản phẩm công nghệ/kinh doanh thực tế).\n` +
    `• **Yêu cầu nổi bật từ trường khớp hồ sơ:**\n${schoolTips}\n` +
    `💬 Bạn hiện đã có dự án ngoại khóa, giải thưởng hoặc đề tài cá nhân nào nổi bật để mình gọt ý tưởng bài luận?`;
}

// ============================================================================
// HÀM SINH CÂU TRẢ LỜI TƯ VẤN CHUYÊN SÂU CHUẨN 5 KHỐI TRỰC QUAN (SIÊU NGẮN GỌN)
// ============================================================================
function getAbroadSalaryCompact(realName) {
  const cn = normalizeQuery(realName || '');
  if (/(công nghệ|máy tính|\bai\b|y khoa|dược|tài chính|ngân hàng)/.test(cn)) {
    return 'Quốc tế **$60k–$85k/năm**, 5 năm **$115k+** (lưu ý sinh hoạt phí).';
  }
  if (/(kinh tế|kỹ thuật|điện|xây dựng|kiến trúc|luật|logistics|hàng không)/.test(cn)) {
    return 'Quốc tế **$50k–$70k/năm**, 5 năm **$95k+** (lưu ý sinh hoạt phí).';
  }
  return 'Quốc tế **$42k–$58k/năm**, 5 năm **$75k+** (lưu ý sinh hoạt phí).';
}

function generateCareerConsultation5Blocks(careerName, options = {}) {
  const insight = getCareerInsightData(careerName);
  const realName = insight.name || careerName;

  const compactBlocks = CAREER_COMPACT_CONSULTATION_MAP[realName];
  let b1, b2, b3, b4, b5;

  if (compactBlocks && compactBlocks.length === 5) {
    b1 = formatMaxWords(compactBlocks[0], 12);
    b2 = formatMaxWords(compactBlocks[1], 12);
    b3 = formatMaxWords(compactBlocks[2], 12);
    b4 = formatMaxWords(compactBlocks[3], 12);
    b5 = formatMaxWords(compactBlocks[4], 12);
  } else {
    // Fallback an toàn (≤ 10 từ)
    b1 = 'Xét **A00, D01**; cần chắc kiến thức cốt lõi.';
    b2 = 'Tra cứu **Đề án tuyển sinh** các trường vừa sức.';
    b3 = 'Học **4 năm** kiến thức ngành và công cụ số.';
    b4 = 'Cạnh tranh cao, áp lực tiến độ, tự học.';
    b5 = 'Lương khởi điểm ổn, bứt phá sau 5–8 năm.';
  }

  const ctx = (typeof getChatContext === 'function') ? getChatContext() : null;
  const isAbroadPath = Boolean(ctx && ctx.studyPath === 'du-hoc');

  if (isAbroadPath) {
    // Nhánh Du học: Khối 1 giữ môn cốt lõi + chuẩn IELTS/SAT; Khối 2 đối chiếu trường quốc tế & ngân sách; Khối 5 lương USD/năm
    const parts = (compactBlocks && compactBlocks[0]) ? compactBlocks[0].split(';') : [];
    const subjectPart = parts.length > 1 ? parts.slice(1).join(' ').replace(/^(cần\s+chắc|cần\s+giỏi|cần)\s+/i, '').replace(/\.$/, '').trim() : '';
    const b1Abroad = subjectPart
      ? `Chắc ${subjectPart}; du học cần **IELTS ≥ 6.5**, GPA.`
      : `Cần **IELTS ≥ 6.5**, **SAT** & môn nền tảng.`;
    b1 = formatMaxWords(b1Abroad, 13);

    const { list } = selectIntlSchoolsForProfile(ctx, realName, realName);
    const bestIntl = list && list[0];
    if (bestIntl) {
      const sName = shortenIntlSchoolName(bestIntl.name);
      const evalRes = evaluateStudyAbroadCandidate(bestIntl, ctx);
      const kUsd = bestIntl.tuitionUsd === 0 ? 'Miễn HP' : (bestIntl.tuitionUsd != null ? `~$${Math.max(1, Math.round(bestIntl.tuitionUsd / 1000))}k` : `GPA ${bestIntl.minGpa}`);
      const acadBadge = evalRes.isEligible ? '✅ **Đạt chuẩn**' : '⚠️ **Cần bổ sung**';
      const b2Abroad = evalRes.overBudget
        ? `Nhắm **${sName}** (${kUsd}): 💸 **Vượt ngân sách**, ${acadBadge}.`
        : `Nhắm **${sName}** (${kUsd}, IELTS ${bestIntl.minIelts}): ${acadBadge}.`;
      b2 = formatMaxWords(b2Abroad, 13);
    }

    b5 = formatMaxWords(getAbroadSalaryCompact(realName), 13);
  } else {
    // Nhánh Trong nước: Đối chiếu điểm tổ hợp / GPA học bạ với CAREER_BENCHMARK_RANGES
    const userScore = ctx && ctx.effectiveComboScore != null ? ctx.effectiveComboScore : null;
    const comboPrefix = (ctx && ctx.admissionCombo) ? `${ctx.admissionCombo} ` : '';
    const range = CAREER_BENCHMARK_RANGES[realName];
    if (userScore !== null && range) {
      if (userScore >= range.top) {
        b2 = formatMaxWords(`${comboPrefix}**${userScore}đ**: **An toàn** ${range.midNames}, **Vừa sức** ${range.topNames}.`, 14);
      } else if (userScore >= range.mid - 0.5) {
        const gapTop = Number((range.top - userScore).toFixed(1));
        b2 = formatMaxWords(`${comboPrefix}**${userScore}đ**: **Vừa sức** ${range.midNames}; Top đầu cần **+${Math.max(0.5, gapTop)}đ**.`, 14);
      } else if (userScore >= range.safe) {
        const gapMid = Number((range.mid - userScore).toFixed(1));
        b2 = formatMaxWords(`${comboPrefix}**${userScore}đ**: **An toàn** ${range.safeNames}; ${range.midNames} cần **+${gapMid}đ**.`, 14);
      } else {
        const gapSafe = Number((range.safe - userScore).toFixed(1));
        b2 = formatMaxWords(`${comboPrefix}**${userScore}đ**: cần **+${gapSafe}đ** đạt ${range.safe}đ; ưu tiên học bạ.`, 14);
      }
    } else if (ctx && ctx.gpaThpt != null && range) {
      b2 = formatMaxWords(`Học bạ **${ctx.gpaThpt}/10**: nhắm ${range.midNames} (${range.mid}–${range.top}đ); tra Đề án.`, 14);
    }
  }

  const heading = options.intro || `🎯 **Ngành ${realName}**${isAbroadPath ? ' *(Lộ trình Du học)*' : ''}`;
  let mbtiLine = '';
  if (ctx && ctx.mbti4) {
    const mMatch = evaluateMbtiCareerMatch(ctx.mbti4, realName, ctx.mbtiAxes);
    if (mMatch) {
      const tag = mMatch.hasTension ? `⚠️ **${mMatch.type}**` : `🧠 **Hợp ${mMatch.type}**`;
      mbtiLine = `${tag}: ${mMatch.fitReason} ${mMatch.cautionReason}\n`;
    }
  }

  return `${heading}\n` +
    mbtiLine +
    `• **[1 · KHỐI XÉT]:** ${b1}\n` +
    `• **[2 · TRƯỜNG & ĐIỂM]:** ${b2}\n` +
    `• **[3 · HỌC GÌ?]:** ${b3}\n` +
    `• **[🔒 CÁI GIÁ PHẢI TRẢ]:** ${b4}\n` +
    `• **[4 · MỨC LƯƠNG]:** ${b5}`;
}

// =========================================================================
// LOCAL RAG ENGINE: TRA CỨU DỮ LIỆU CỤC BỘ (schools_vn.json & schools_global_top1000.json)
// =========================================================================
let _localRagLoadPromise = null;

function ensureLocalRagDataLoaded() {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return Promise.resolve();
  if (window.location && window.location.protocol === 'file:') return Promise.resolve();

  const hasVn = Array.isArray(window.DEFAULT_SCHOOLS_DATA) && window.DEFAULT_SCHOOLS_DATA.length > 0;
  const hasGlobal = Array.isArray(window.DEFAULT_GLOBAL_SCHOOLS_DATA) && window.DEFAULT_GLOBAL_SCHOOLS_DATA.length > 0;
  if (hasVn && hasGlobal) return Promise.resolve();
  if (_localRagLoadPromise) return _localRagLoadPromise;

  const jobs = [];
  if (!hasVn) {
    jobs.push(
      fetch('data/schools_vn.json')
        .then(r => (r.ok ? r.json() : null))
        .then(data => { if (Array.isArray(data) && data.length > 0) window.DEFAULT_SCHOOLS_DATA = data; })
        .catch(() => { })
    );
  }
  if (!hasGlobal) {
    jobs.push(
      fetch('data/schools_global_top1000.json')
        .then(r => (r.ok ? r.json() : null))
        .then(data => { if (Array.isArray(data) && data.length > 0) window.DEFAULT_GLOBAL_SCHOOLS_DATA = data; })
        .catch(() => { })
    );
  }

  _localRagLoadPromise = Promise.all(jobs).finally(() => { _localRagLoadPromise = null; });
  return _localRagLoadPromise;
}

function normalizeRagText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const RAG_STOP_WORDS = new Set([
  'truong', 'dai', 'hoc', 'dh', 'vien', 'phan', 'hieu', 'cao', 'dang',
  'diem', 'chuan', 'phi', 'bong', 'nganh', 'nao', 'o', 'tai', 'cua', 'la',
  'gi', 'nhung', 'tra', 'cuu', 'cho', 'minh', 'hoi', 'em', 'toi', 'ban',
  'bao', 'nhieu', 'co', 'khong', 'va', 'hay', 'top', 'dau', 'vao', 'xet',
  'tuyen', 'nam', 'nay', 've', 'thong', 'tin', 'nhu', 'the', 'tot', 'nhat'
]);

function isSchoolLookupQuery(rawQuery, normQuery) {
  const qNorm = normalizeRagText(rawQuery || normQuery);
  return /(truong|dai hoc|hoc vien|diem chuan|hoc phi|hoc bong|tra cuu|top 1000|university|college|institute|bka|qhi|neu|ftu|hust|uit|ueh|hue|da nang|can tho|harvard|stanford|mit|oxford|cambridge|nus|ntu)/.test(qNorm);
}

function searchLocalSchoolsRAG(rawQuery, limit = 5) {
  const qNorm = normalizeRagText(rawQuery);
  if (!qNorm) return [];

  const tokens = qNorm.split(' ').filter(t => t.length >= 2 && !RAG_STOP_WORDS.has(t));
  const vnList = (typeof window !== 'undefined' && Array.isArray(window.DEFAULT_SCHOOLS_DATA)) ? window.DEFAULT_SCHOOLS_DATA : [];
  const globalList = (typeof window !== 'undefined' && Array.isArray(window.DEFAULT_GLOBAL_SCHOOLS_DATA)) ? window.DEFAULT_GLOBAL_SCHOOLS_DATA : [];

  const wantGlobal = /(du hoc|quoc te|global|top 1000|my|anh|uc|nhat|han|singapore|canada|duc|phap|university|mit|harvard|stanford|oxford|cambridge)/.test(qNorm);
  const wantVn = /(diem chuan|to hop|khoi|viet nam|ha noi|tphcm|sai gon|hue|da nang|can tho|hoc ba|thpt)/.test(qNorm);

  const scored = [];

  vnList.forEach(sch => {
    if (!sch || !sch.name) return;
    const nameNorm = normalizeRagText(sch.name);
    const codeNorm = normalizeRagText(sch.code || '');
    const provNorm = normalizeRagText(sch.province || '');
    const majorsNorm = normalizeRagText(Array.isArray(sch.majors) ? sch.majors.map(m => (typeof m === 'object' && m) ? `${getChatbotMajorName(m)} ${m.majorCode || ''}` : getChatbotMajorName(m)).join(' ') : '');
    const hay = `${nameNorm} ${codeNorm} ${provNorm} ${majorsNorm}`;

    let score = 0;
    if (codeNorm && qNorm.split(' ').includes(codeNorm)) score += 35;
    if (nameNorm && qNorm.includes(nameNorm)) score += 45;
    if (provNorm && qNorm.includes(provNorm)) score += 22;

    let tokenHits = 0;
    tokens.forEach(tk => {
      if (nameNorm.includes(tk)) { score += 10; tokenHits++; }
      else if (provNorm.includes(tk)) { score += 9; tokenHits++; }
      else if (majorsNorm.includes(tk)) { score += 6; tokenHits++; }
      else if (hay.includes(tk)) { score += 4; tokenHits++; }
    });

    if (wantVn && !wantGlobal) score += 4;
    if (score >= 12 && (tokenHits > 0 || (provNorm && qNorm.includes(provNorm)))) {
      scored.push({ source: 'vn', score, record: sch });
    }
  });

  globalList.forEach(sch => {
    if (!sch || !sch.name) return;
    const nameNorm = normalizeRagText(sch.name);
    const cityNorm = normalizeRagText(sch.city || '');
    const countryNorm = normalizeRagText(sch.country || '');
    const strNorm = normalizeRagText(Array.isArray(sch.strengths) ? sch.strengths.join(' ') : '');
    const hay = `${nameNorm} ${cityNorm} ${countryNorm} ${strNorm}`;

    let score = 0;
    if (nameNorm && qNorm.includes(nameNorm)) score += 48;
    if (countryNorm && countryNorm.length >= 2 && qNorm.includes(countryNorm)) score += 16;
    if (cityNorm && cityNorm.length >= 3 && qNorm.includes(cityNorm)) score += 16;

    let tokenHits = 0;
    tokens.forEach(tk => {
      if (nameNorm.includes(tk)) { score += 11; tokenHits++; }
      else if (countryNorm.includes(tk) || cityNorm.includes(tk)) { score += 8; tokenHits++; }
      else if (strNorm.includes(tk)) { score += 5; tokenHits++; }
      else if (hay.includes(tk)) { score += 3; tokenHits++; }
    });

    if (wantGlobal) score += 6;
    if (score >= 14 && tokenHits > 0) {
      scored.push({ source: 'global', score, record: sch });
    }
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

function buildRagContextString(matches) {
  if (!Array.isArray(matches) || matches.length === 0) {
    return `\n[NGỮ CẢNH TRA CỨU CỤC BỘ (LOCAL RAG)]: Không tìm thấy bản ghi trường học nào khớp trong schools_vn.json và schools_global_top1000.json. Nếu người dùng hỏi về thông tin/điểm chuẩn/học phí của một trường cụ thể không có trong dữ liệu, BẮT BUỘC trả lời trung thực: "Chưa có dữ liệu về trường này trong hệ thống" và tuyệt đối không tự bịa số liệu.`;
  }
  const lines = matches.map((m, idx) => {
    const s = m.record;
    if (m.source === 'vn') {
      const majors = Array.isArray(s.majors) ? s.majors.slice(0, 5).map(mj => {
        const nm = getChatbotMajorName(mj);
        return (mj && typeof mj === 'object' && mj.cutoffScore) ? `${nm} (${mj.cutoffScore}đ)` : nm;
      }).filter(Boolean).join(', ') : '';
      const combos = Array.isArray(s.combinations) ? s.combinations.join(', ') : '';
      const methods = Array.isArray(s.admission_methods) ? s.admission_methods.join(', ') : '';
      return `${idx + 1}. [VN] ${s.name} (Mã: ${s.code || 'N/A'} | Tỉnh/TP: ${s.province || 'N/A'} | Loại: ${s.type || 'N/A'}) — Điểm chuẩn tham khảo: ${s.score_range || 'Chưa cập nhật'} | Tổ hợp: ${combos || 'N/A'} | Ngành nổi bật: ${majors || 'N/A'} | Phương thức: ${methods || 'N/A'} | Website: ${s.website || 'N/A'}`;
    }
    const strengths = Array.isArray(s.strengths) ? s.strengths.slice(0, 4).join(', ') : '';
    return `${idx + 1}. [GLOBAL Top #${s.rank || 'N/A'}] ${s.name} (${s.city || ''}, ${s.country || ''}) — Thế mạnh: ${strengths || 'N/A'} | Yêu cầu/Học phí: ${s.requirements || 'Đang cập nhật'} | Học bổng: ${s.scholarship_info || 'Đang cập nhật'} | Website: ${s.website || 'N/A'}`;
  });
  return `\n[NGỮ CẢNH TRA CỨU CỤC BỘ (LOCAL RAG - TOP ${matches.length} KẾT QUẢ KHỚP NHẤT)]:\n${lines.join('\n')}\nQUY TẮC RAG: Chỉ trích dẫn đúng số liệu có trong ngữ cảnh trên. Nếu người dùng hỏi về trường hoặc học phí không có trong ngữ cảnh, hãy trả lời trung thực "Chưa có dữ liệu về trường này trong hệ thống".`;
}

function formatLocalRagCardsReply(matches, rawQuery, c) {
  if (!Array.isArray(matches) || matches.length === 0) {
    return `📭 **Chưa có dữ liệu về trường này trong hệ thống.**\n\nHiện tại kho dữ liệu cục bộ (\`schools_vn.json\` & \`schools_global_top1000.json\`) chưa có bản ghi khớp với **"${rawQuery}"**, nên mình không tự ước đoán số liệu.\n\n💡 Bạn thử gõ tên đầy đủ của trường, mã trường (ví dụ: \`BKA\`, \`QHI\`), hoặc tên tỉnh/thành phố (ví dụ: *"Tra cứu điểm chuẩn đại học ở Huế"*) nhé!`;
  }

  const userScore = c && c.effectiveComboScore != null ? c.effectiveComboScore : null;
  const header = `🔍 **Kết quả tra cứu Local RAG (${matches.length} trường khớp nhất):**` +
    (userScore != null ? `\n📌 *Điểm tổ hợp hồ sơ hiện tại của bạn: **${userScore}đ***` : '');

  const cards = matches.map((m, idx) => {
    const s = m.record;
    if (m.source === 'vn') {
      const majors = Array.isArray(s.majors) && s.majors.length ? s.majors.slice(0, 4).map(mj => {
        const nm = getChatbotMajorName(mj);
        return (mj && typeof mj === 'object' && mj.cutoffScore) ? `${nm} (${mj.cutoffScore}đ)` : nm;
      }).filter(Boolean).join(', ') : 'Đa ngành';
      const combos = Array.isArray(s.combinations) && s.combinations.length ? s.combinations.join(', ') : 'Đang cập nhật';
      const methods = Array.isArray(s.admission_methods) && s.admission_methods.length ? s.admission_methods.join(', ') : 'Theo đề án trường';
      const tuition = s.tuition || s.hoc_phi || 'Chưa có dữ liệu học phí chi tiết trong JSON (xem website trường)';
      return `🏫 **${idx + 1}. ${s.name}** (${s.code || 'VN'} · ${s.province || 'Việt Nam'} · ${s.type || 'Đại học'})\n` +
        `• **Điểm chuẩn tham khảo:** ${s.score_range ? `**${s.score_range}đ**` : 'Chưa có dữ liệu'} | **Tổ hợp:** ${combos}\n` +
        `• **Ngành nổi bật:** ${majors}\n` +
        `• **Phương thức & Học phí:** ${methods} · *Học phí: ${tuition}*\n` +
        (s.website ? `• **Website:** ${s.website}` : '');
    }
    const strengths = Array.isArray(s.strengths) && s.strengths.length ? s.strengths.slice(0, 4).join(', ') : 'Đa lĩnh vực';
    return `🌍 **${idx + 1}. ${s.name}** (Top #${s.rank || '1000'} · ${s.city ? `${s.city}, ` : ''}${s.country || 'Quốc tế'})\n` +
      `• **Thế mạnh đào tạo:** ${strengths}\n` +
      `• **Yêu cầu & Học bổng:** ${s.requirements || 'Đang cập nhật'} · ${s.scholarship_info || 'Đang cập nhật'}\n` +
      (s.website ? `• **Website:** ${s.website}` : '');
  }).join('\n\n');

  return `${header}\n\n${cards}\n\n💬 Bạn muốn mình đối chiếu sâu hơn ngành nào trong các trường trên?`;
}

function answer(q) {
  const raw = q.trim();
  const s = normalizeQuery(raw);
  const c = getChatContext();

  // =========================================================================
  // CHỐT CHẶN AN TOÀN TÂM LÝ HỌC ĐƯỜNG (PSYCHOLOGICAL SAFETY GUARDRAIL)
  // Ưu tiên tuyệt đối số 1: Bảo vệ an toàn tính mạng & Hỗ trợ khủng hoảng tâm lý
  // =========================================================================
  const crisisCheck = detectPsychologicalCrisis(raw, s);
  if (crisisCheck.triggered) {
    recordTopic('psychological_crisis_guardrail');
    return generateCrisisSafetyResponse(crisisCheck);
  }

  // 0. XỬ LÝ TRẢ LỜI TÌNH HUỐNG MÔ PHỎNG NGHỀ NGHIỆP (A, B, C)
  if (chatState.activeRoleplay) {
    const rawClean = raw.trim().toUpperCase();
    if (rawClean === 'A' || rawClean === 'B' || rawClean === 'C') {
      const resp = evaluateRoleplayChoice(rawClean, chatState.activeRoleplay);
      if (resp) return resp;
    }
    const choiceMatch = raw.match(/(?:chọn|phương án|đáp án|câu)?\s*([abc])\b/i);
    if (choiceMatch && choiceMatch[1]) {
      const resp = evaluateRoleplayChoice(choiceMatch[1], chatState.activeRoleplay);
      if (resp) return resp;
    }
  }

  // 0.0b TRẮC NGHIỆM TÌNH HUỐNG THỰC TẾ THEO TỪNG NGÀNH (đang chờ chọn A/B/C)
  if (chatState.activeQuiz) {
    const rawCleanQ = raw.trim().toUpperCase();
    let picked = null;
    if (/^[ABC]$/.test(rawCleanQ)) picked = rawCleanQ;
    else {
      const m = raw.match(/^(?:chọn|phương án|đáp án|câu)?\s*([abc])\b/i);
      if (m && m[1]) picked = m[1].toUpperCase();
    }
    if (picked) {
      const quizResp = evaluateCareerQuizChoice(picked);
      if (quizResp) { recordTopic('career_quiz'); return quizResp; }
    }
  }

  // 0.0c BẮT ĐẦU TRẮC NGHIỆM NGÀNH: "thử ngành X" / "trắc nghiệm ngành X"
  if (/thử ngành|trắc nghiệm ngành|test ngành|thử nghề|trắc nghiệm nghề|kiểm tra ngành|thử tình huống/.test(s)) {
    let matched = null;
    for (const key of Object.keys(CAREER_QUIZ_SCENARIOS)) {
      const mainWord = key.toLowerCase().split(/[\/&(]/)[0].trim();
      if (mainWord && s.includes(mainWord)) { matched = key; break; }
    }
    if (!matched) {
      const guess = [
        [/công nghệ|\bit\b|lập trình|phần mềm|code|web/, 'Công nghệ thông tin & Lập trình phần mềm'],
        [/\bai\b|trí tuệ|dữ liệu|khoa học máy tính/, 'Khoa học máy tính & Trí tuệ nhân tạo (AI)'],
        [/kinh tế|kinh doanh|marketing|quản trị/, 'Kinh tế / Quản trị kinh doanh & Marketing'],
        [/tài chính|ngân hàng|kế toán|kiểm toán/, 'Tài chính - Ngân hàng & Kế toán - Kiểm toán'],
        [/y khoa|bác sĩ|dược|y tế/, 'Y khoa / Dược học & Khoa học sức khỏe'],
        [/điều dưỡng|y sinh/, 'Điều dưỡng & Kỹ thuật Y sinh'],
        [/cơ điện|tự động/, 'Kỹ thuật / Cơ điện tử & Tự động hóa'],
        [/điện|năng lượng/, 'Điện - Điện tử & Năng lượng tái tạo'],
        [/kiến trúc|nội thất/, 'Kiến trúc & Thiết kế nội thất'],
        [/xây dựng/, 'Xây dựng & Quản lý dự án'],
        [/nông nghiệp|thực phẩm/, 'Nông nghiệp công nghệ cao & Công nghệ thực phẩm'],
        [/môi trường|bền vững/, 'Môi trường & Khoa học bền vững'],
        [/luật|ngoại giao|pháp/, 'Luật / Ngoại giao & Khoa học xã hội'],
        [/công an|quân đội|quân sự/, 'Công an & Quân đội'],
        [/sư phạm|giáo dục|giáo viên/, 'Sư phạm & Quản lý giáo dục'],
        [/tâm lý|tham vấn/, 'Tâm lý học & Dịch vụ tham vấn / Xã hội'],
        [/truyền thông|báo chí|\bpr\b/, 'Truyền thông / Báo chí & Quan hệ công chúng (PR)'],
        [/đồ họa|mỹ thuật|thiết kế/, 'Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện'],
        [/âm nhạc|biểu diễn|sân khấu/, 'Âm nhạc, Biểu diễn & Nghệ thuật sân khấu'],
        [/thể thao|vận động/, 'Thể thao & Khoa học vận động'],
        [/du lịch|khách sạn|nhà hàng/, 'Du lịch / Quản trị khách sạn & Dịch vụ F&B'],
        [/ngôn ngữ|biên dịch|phiên dịch/, 'Ngôn ngữ học & Biên phiên dịch quốc tế'],
        [/logistics|chuỗi cung ứng/, 'Logistics & Quản trị chuỗi cung ứng'],
        [/hàng không|hàng hải/, 'Hàng không & Hàng hải']
      ].find(([re]) => re.test(s));
      matched = guess ? guess[1] : null;
    }
    if (matched) {
      recordTopic('career_quiz_start');
      const prompt = buildCareerQuizPrompt(matched);
      if (prompt) return prompt;
    }
  }

  // 0.1 KHỞI ĐỘNG CHẾ ĐỘ "TRẢI NGHIỆM THỬ 1 NGÀY LÀM NGHỀ" (TÍNH NĂNG MỚI ĐỘT PHÁ)
  if (/trải nghiệm thử|1 ngày làm nghề|tình huống thực tế|thử làm nghề|đóng vai nghề nghiệp|thử việc|roleplay|thử đóng vai|tình huống nghề|thử tình huống khác/.test(s)) {
    recordTopic('career_roleplay');
    return startCareerRoleplay();
  }

  // 0.2 PHÂN TÍCH ĐỘ LỆCH KỲ VỌNG & GIẢI TỎA ÁP LỰC (EXPECTATION GAP INDEX)
  if (/áp lực kỳ vọng quá lớn|áp lực kỳ vọng|lệch kỳ vọng|khoảng cách kỳ vọng|độ lệch kỳ vọng/.test(s)) {
    recordTopic('expectation_gap_relief');
    return `💙 **NS AI luôn ở đây để lắng nghe và đồng hành cùng bạn...**\n\n` +
      `Mình hiểu rằng giai đoạn này bạn đang phải gánh trên vai rất nhiều sự kỳ vọng: kỳ vọng từ bố mẹ, thầy cô, và có lẽ lớn nhất là **kỳ vọng từ chính bản thân bạn**.\n\n` +
      `Khi mục tiêu bạn mong ước dường như đang có khoảng cách so với điểm số hiện tại, cảm giác bất an, lo sợ trượt nguyện vọng hay sợ làm người khác thất vọng là điều hoàn toàn dễ hiểu. Nhưng hãy nhớ rằng:\n\n` +
      `🌱 **3 Điều cốt lõi bạn cần nhớ lúc này:**\n` +
      `1. **Điểm số hiện tại chỉ là "tọa độ tạm thời", không phải "định mệnh":**\n` +
      `   Theo Chương trình GDPT 2018 và các kỳ thi hiện đại, chỉ cần 3 - 6 tháng học có phương pháp trọng tâm (đúng chuyên đề, chữa đề có phản hồi), mức điểm của bạn hoàn toàn có thể bứt phá từ **+1.0 đến +2.5 điểm** (bạn có thể kiểm chứng trực quan ngay tại **Bộ giả lập What-If** ở trang Kết quả).\n\n` +
      `2. **Chiến lược "Hai bến đỗ" (Dual-Track Safe Strategy):**\n` +
      `   Thay vì chỉ đặt cược tất cả vào một nguyện vọng Top đầu duy nhất gây căng thẳng tột độ, hãy xây dựng:\n` +
      `   • **Bến đỗ ước mơ (Dream School):** Giữ ngọn lửa đam mê, phấn đấu hết mình bằng điểm thi THPT hoặc ĐGNL.\n` +
      `   • **Bến đỗ an toàn (Safety Harbor):** Tận dụng xét học bạ sớm vào các trường/ngành có chất lượng tốt cùng khối ngành để bảo đảm tương lai chắc chắn. Khi đã có bến đỗ an toàn, tâm lý phòng thi của bạn sẽ nhẹ nhõm hơn rất nhiều!\n\n` +
      `3. **Giá trị của bạn không đo bằng điểm số đơn thuần:**\n` +
      `   Thành công trong cuộc đời được quyết định bởi tính bền bỉ, sự học hỏi liên tục và thái độ sống, chứ không nằm ở điểm số của một kỳ thi duy nhất.\n\n` +
      `🌿 **Lời khuyên thực hành hôm nay:**\n` +
      `• Hãy hít thở thật sâu (bạn có thể bấm chọn *🧘 Bài tập thở 4-7-8*).\n` +
      `• Đừng tự gặm nhấm nỗi lo một mình: nếu bạn muốn lập thời gian biểu ôn tập cụ thể cho từng môn, hãy nói cho mình biết bạn đang lo lắng nhất ở môn nào nhé! 🫂💚`;
  }

  // 1.00 CHÀO HỎI & LÀM QUEN CÁ NHÂN HÓA
  if (/^(chào|xin chào|hello|hi|helo|alo|hai|chao|xin chao)\b/.test(s.trim())) {
    recordTopic('greeting');
    const uName = (c.studentName && c.studentName !== 'bạn' && c.studentName !== 'Học sinh') ? c.studentName : 'bạn';
    const summaryTraits = [];
    if (c.bestCombo) summaryTraits.push(`Tổ hợp cao nhất **${c.bestCombo.code} (${c.bestCombo.score}đ)**`);
    if (c.hollandCode) summaryTraits.push(`Mã Holland **${c.hollandCode}**`);
    if (c.top) summaryTraits.push(`Ngành thế mạnh **${c.top.name}**`);
    const traitStr = summaryTraits.length > 0 ? ` Hồ sơ của bạn đã kết nối: ${summaryTraits.join(' · ')}.` : '';

    return `Chào **${uName}**! Mình là **NS AI** – mentor hướng nghiệp thực chiến, giúp bạn chọn đúng ngành ngay từ đầu và không chọn sai.${traitStr}\n` +
      `Bạn đang phân vân ngành nào, cứ gõ tên ngành hoặc bấm 🎙️ **Micro** để mình phân tích 5 khối trực quan ngay nhé! 🚀`;
  }

  // 1.0 MẤT ĐỘNG LỰC / HẾT ĐỘNG LỰC / TỤT MOOD / CHÁN HỌC / MÔNG LUNG (TƯ VẤN TÂM LÝ CHUYÊN SÂU)
  if (/mất động lực|hết động lực|thiếu động lực|không có động lực|chẳng có động lực|tụt mood|tụt cảm xúc|down mood|mất hứng|không có hứng|không còn hứng|chán nản|chán học|không muốn học|chán chả muốn học|lười học|muốn buông xuôi|buông xuôi|muốn từ bỏ|từ bỏ|nản quá|nản lòng|mông lung|mất phương hướng|học để làm gì|cố gắng vì điều gì|lấy lại động lực|bảo mất động lực/.test(s)) {
    recordTopic('motivation_recovery');
    return `⚡ **Hồi sinh động lực học tập (Chiến thuật 3 bước cho học sinh THPT):**\n\n` +
      `• **Quy tắc 5 phút:** Đừng ép học 3-4 tiếng; chỉ cam kết mở sách làm đúng **1 câu trắc nghiệm** hoặc đọc **5 phút**. Não sẽ tự tiết Dopamine và cuốn vào bài học.\n` +
      `• **Non-Zero Day (Ngày không-về-không):** Dù mệt mỏi nhất, chỉ cần thuộc **1 từ vựng** hay giải **1 phép tính**. Không phải số 0 là bạn đã tiến bước.\n` +
      `• **Dopamine Reset:** Cất điện thoại xa bàn học ít nhất **45 phút**, dọn sạch góc học tập để não bộ thoát khỏi trạng thái quá tải số.\n\n` +
      `💬 **Hỏi nhanh:** Bạn đang thấy nản nhất ở môn nào, hay điểm thi thử môn nào đang khiến bạn lo lắng?`;
  }

  // 1.0.1 TRÌ HOÃN, LƯỜI BIẾNG & KHÔNG TẬP TRUNG ĐƯỢC
  if (/lười biếng|bớt lười|lười quá|trì hoãn|nước đến chân mới nhảy|hay trì hoãn|không tập trung|mất tập trung|hay xao nhãng|nghiện điện thoại|lướt điện thoại|bị phân tâm/.test(s)) {
    recordTopic('procrastination');
    return `🎯 **Bí quyết cai "trì hoãn" & lấy lại sự tập trung cao độ:**\n\n` +
      `Sự thật tâm lý học: **Trì hoãn không phải vì bạn lười, mà là vì nỗi sợ thất bại hoặc bài vở quá mơ hồ** khiến não bộ trốn tránh bằng cách tìm kiếm sự dễ chịu tức thì trên màn hình điện thoại.\n\n` +
      `💡 **3 mẹo tâm lý trị chứng trì hoãn hiệu quả nhất:**\n` +
      `1. **Chia nhỏ mục tiêu (Micro-Tasks):** Thay vì ghi "Tối nay học môn Toán", hãy ghi cụ thể: "Giải bài tập số 1, 2 trang 45". Khi mục tiêu rõ ràng và nhỏ, não sẽ không còn cảm giác bị đe dọa.\n` +
      `2. **Đồng hồ Pomodoro (25/5):** Bấm giờ 25 phút học tập trung tuyệt đối (úp điện thoại xuống hoặc để xa tầm với), sau đó được nghỉ xả hơi 5 phút. Bạn chỉ cần hoàn thành 3 hiệp là đã giải quyết xong lượng bài tập lớn!\n` +
      `3. **Tự thưởng có điều kiện:** Giao kèo với bản thân: "Làm xong 1 đề này mới được xem 1 video yêu thích". Não bộ sẽ có động lực hoàn thành nhanh hơn gấp đôi!\n\n` +
      `Hôm nay bạn đang có bài tập hoặc môn nào cần giải quyết ngay không? Hãy bắt đầu cùng mình 1 hiệp 25 phút nhé! ⏱️`;
  }

  // 1.0.2 HỌC ĐỂ LÀM GÌ / Ý NGHĨA CỦA VIỆC HỌC / CÓ NÊN HỌC ĐẠI HỌC
  if (/học để làm gì|tại sao phải học|ý nghĩa của việc học|có nên học đại học|học đại học hay học nghề|không học đại học|đại học có phải con đường duy nhất/.test(s)) {
    recordTopic('purpose_of_study');
    return `💡 **Góc nhìn mentor: Học để làm gì & Đại học có phải con đường duy nhất?**\n\n` +
      `• **Học để có quyền lựa chọn:** Điểm số và học thức tốt cho bạn quyền chọn công việc, chọn mức thu nhập và môi trường sống mình muốn.\n` +
      `• **Tập thể dục cho tư duy:** Giải toán hay phân tích văn học rèn luyện tính kiên trì, tư duy phản biện và khả năng xử lý bài toán thực tế.\n` +
      `• **Đại học là bệ phóng an toàn, nhưng không duy nhất:** Học nghề chuyên sâu thực chiến (lập trình, đồ họa, kỹ thuật ô tô...) hay học đại học đều tốt nếu bạn sở hữu tay nghề thực chất.\n\n` +
      `💬 **Hỏi nhanh:** Bạn đang có định hướng xét tuyển đại học hay muốn học nghề thực chiến, và môn thế mạnh của bạn là gì?`;
  }

  // 1.1 CHẶN CHỦ ĐỀ NGOÀI PHẠM VI HƯỚNG NGHIỆP & TUYỂN SINH THPT
  if (/lắng nghe và tư vấn tâm lý|tư vấn tâm lý|bài tập thở|thở 4-7-8|thở 478|tiếp đất|5-4-3-2-1|muốn tâm sự|tâm sự cùng|trợ lý tâm lý|góc tâm lý|giải bài tập|giải hộ bài|làm bài tập|viết code|code hộ|xem bói|kể chuyện cười|tán gẫu/.test(s)) {
    recordTopic('off_topic_redirect');
    return `🎯 Mình là **NS AI — Chuyên gia Tư vấn Hướng nghiệp & Tuyển sinh Đại học** dành riêng cho học sinh THPT, nên mình xin phép không hỗ trợ trị liệu tâm lý, giải bài tập hay các nội dung ngoài lề.\n\n` +
      `💡 Bạn hãy hỏi mình về **chọn ngành học theo tổ hợp môn, đối chiếu điểm chuẩn đại học, mã Holland/MBTI hoặc lộ trình ôn thi cấp 3** để mình tư vấn sát với hồ sơ của bạn nhé!`;
  }

  // 1.1b LỘ TRÌNH CẤP 3: CHỨNG CHỈ NGOẠI NGỮ / NGOẠI KHÓA / NÂNG ĐIỂM TỔ HỢP
  if (/chứng chỉ ngoại ngữ|ielts.*khi nào|sat.*khi nào|hoạt động ngoại khóa|nâng điểm tổ hợp|cách nâng điểm môn/.test(s)) {
    recordTopic('highschool_roadmap');
    const topName = (c.top && c.top.name) ? c.top.name : 'ngành mục tiêu của bạn';
    const bestCombo = (c.top && c.top.bestCombo) ? c.top.bestCombo : 'tổ hợp xét tuyển chính';
    if (/ngoại ngữ|ielts|sat/.test(s)) {
      return `🌐 **Lộ trình thi chứng chỉ ngoại ngữ (IELTS / SAT) cho học sinh THPT:**\n\n` +
        `• **Thời điểm vàng:** Nên thi vào **học kỳ II lớp 11 hoặc đầu học kỳ I lớp 12** để kịp dùng quy đổi điểm Tiếng Anh hoặc xét tuyển kết hợp ĐH mà không bị đè lịch ôn thi Tốt nghiệp THPT.\n` +
        `• **Mục tiêu đề xuất:** Đạt tối thiểu **IELTS 6.0–6.5** (trong nước) hoặc **6.5–7.5 + SAT 1350+** (du học / top trường quốc tế) cho ngành **${topName}**.`;
    }
    if (/ngoại khóa/.test(s)) {
      return `🏆 **Gợi ý hoạt động ngoại khóa chuẩn ngành ${topName}:**\n\n` +
        `• Tham gia **CLB học thuật / cuộc thi KHKT, Tin học trẻ, Hùng biện, Kinh doanh học đường** hoặc dự án cộng đồng gắn trực tiếp với chuyên môn ngành.\n` +
        `• Ưu tiên **1–2 hoạt động có vai trò rõ ràng** (trưởng nhóm, người thực hiện sản phẩm) thay vì tham gia dàn trải.`;
    }
    return `📈 **Chiến lược nâng điểm tổ hợp ${bestCombo} cho ngành ${topName}:**\n\n` +
      `• Chốt chắc **70% câu thông hiểu** trước khi luyện vận dụng cao.\n` +
      `• Luyện đề chuẩn cấu trúc GDPT 2018 bấm giờ 2 lần/tuần và ghi nhật ký lỗi sai theo từng chuyên đề.`;
  }

  // 1.2 HƯỚNG DẪN NÓI CHUYỆN BẰNG GIỌNG NÓI (MICRO / SPEECH-TO-TEXT / TTS)
  if (/giọng nói|nói chuyện bằng giọng nói|micro|lắng nghe bằng giọng nói|đọc câu trả lời|nghe nói|bật giọng nói/.test(s)) {
    recordTopic('voice_feature');
    return `🎙️ **Tính năng Lắng nghe & Đọc bằng giọng nói đã sẵn sàng!**\n\n` +
      `• **Để nói cho mình nghe:** Bạn chỉ cần bấm vào nút **Micro (🎙️)** ở ô nhập tin nhắn. Hãy nói tự nhiên câu hỏi hoặc tâm sự của bạn, mình sẽ tự động lắng nghe và gửi đi.\n` +
      `• **Để mình đọc câu trả lời:**\n` +
      `  - Bấm vào biểu tượng **Loa (🔊)** ở góc khung chat để bật chế độ tự động đọc mọi câu trả lời.\n` +
      `  - Hoặc bấm nút **"🔊 Nghe đọc"** ở ngay góc dưới mỗi tin nhắn của mình để nghe đọc riêng đoạn đó.\n\n` +
      `👉 Bạn hãy bấm nút **Micro 🎙️** và thử nói một câu để mình lắng nghe nhé! ✨`;
  }

  // 1.3 ÁP LỰC GIA ĐÌNH & BỐ MẸ (tránh bắt nhầm câu hỏi ngân sách / học phí gia đình)
  if (/bố mẹ|ba mẹ|cha mẹ|gia đình|kỳ vọng|áp đặt|bắt học|bắt thi|con nhà người ta|bị so sánh|không ủng hộ|cãi nhau với bố mẹ|bố mẹ không hiểu/.test(s) && !/học phí|chi phí|ngân sách|tốn bao nhiêu|\busd\b|học bổng/.test(s)) {
    recordTopic('family_pressure');
    return `👨‍👩‍👧 **Mình rất đồng cảm với bạn về áp lực gia đình và sự kỳ vọng của bố mẹ...**\n\n` +
      `Cảm giác khi đam mê của mình không được gia đình ủng hộ, hoặc liên tục bị đem ra so sánh với "con nhà người ta" thực sự rất ngột ngạt và tủi thân.\n\n` +
      `💡 **Một vài góc nhìn tâm lý giúp bạn gỡ rối:**\n` +
      `• **Hiểu về nỗi lo của bố mẹ:** Phần lớn bố mẹ thúc ép con cái chọn các ngành "truyền thống" (Y Dược, Sư phạm, Ngân hàng, Công an...) là vì họ lớn lên trong thế hệ khó khăn và rất sợ con mình sau này bấp bênh, thất nghiệp. Đằng sau sự áp đặt đó thực chất là một nỗi sợ hãi vụng về.\n` +
      `• **Chiến lược đối thoại 3 bước:**\n` +
      `  1. *Lắng nghe để hiểu nỗi lo:* Hỏi dịu dàng: "Bố mẹ lo con học ngành này sẽ khó xin việc đúng không ạ?". Khi bố mẹ thấy bạn lắng nghe, họ sẽ bớt phòng thủ.\n` +
      `  2. *Thuyết phục bằng kế hoạch thực tế:* Thay vì nói "con thích", hãy chuẩn bị tài liệu: Ngành này ra trường làm vị trí gì, mức lương khởi điểm ra sao, các công ty nào đang tuyển, và kế hoạch học tập của bạn.\n` +
      `  3. *Nhờ người uy tín trợ lực:* Một thầy cô giáo bạn quý, hoặc một anh chị đi trước trong ngành nói một câu sẽ có sức nặng thuyết phục hơn rất nhiều.\n\n` +
      `Bố mẹ bạn đang muốn bạn theo ngành gì, và nguyện vọng thực sự của bạn là gì? Kể cho mình nghe nhé!`;
  }

  // 1.4 BÀI TẬP THỞ THƯ GIÃN 4-7-8 & KỸ THUẬT TIẾP ĐẤT 5-4-3-2-1
  if (/bài tập thở|thở 4-7-8|thở 478|hướng dẫn thở|cách thở|tiếp đất|5-4-3-2-1|hoảng loạn|tim đập nhanh|thư giãn ngay|cắt cơn lo âu|bình tĩnh lại/.test(s)) {
    recordTopic('breathing_exercise');
    return `🧘 **Bài tập thở 4-7-8 giúp xoa dịu căng thẳng & lo âu tức thì:**\n\n` +
      `Kỹ thuật này được phát triển bởi Tiến sĩ Andrew Weil (Đại học Harvard), giúp kích hoạt hệ thần kinh phó giao cảm, làm chậm nhịp tim và đưa não bộ về trạng thái thư giãn chỉ sau 2 phút:\n\n` +
      `1️⃣ **Ngồi thả lỏng hai vai, khép hờ mắt lại.**\n` +
      `2️⃣ **HÍT VÀO** từ từ bằng mũi trong **4 giây** (cảm nhận bụng phồng lên nhẹ nhàng).\n` +
      `3️⃣ **GIỮ HƠI THỞ** trong phổi trong **7 giây** (để oxy lan tỏa khắp cơ thể).\n` +
      `4️⃣ **THỞ RA** thật chậm và êm bằng miệng trong **8 giây** (như đang nhẹ nhàng thổi một ngọn nến).\n\n` +
      `✨ **Hãy lặp lại chu kỳ này 4 lần.** Bạn sẽ thấy lồng ngực mình nhẹ nhõm hơn rất nhiều.\n\n` +
      `🌿 *Mẹo tiếp đất 5-4-3-2-1:* Nếu bạn đang bị "ngợp" trước kỳ thi, hãy nhìn quanh và đếm: 5 đồ vật màu xanh, 4 bề mặt bạn có thể chạm, 3 âm thanh nghe thấy, 2 mùi hương và tự mỉm cười với bản thân 1 cái nhé! Bạn cảm thấy dễ chịu hơn chưa?`;
  }

  // 1.5 TÂM SỰ NỖI BUỒN, CÔ ĐƠN & TỰ TI
  if (/buồn quá|muốn khóc|khóc|cô đơn|thất vọng về bản thân|tự ti|bất an|tủi thân|không ai hiểu|áp lực quá chừng|tôi tệ quá|em tệ quá|chán đời/.test(s)) {
    recordTopic('sadness_counseling');
    return `🫂 **Hãy ôm lấy chính mình một cái thật chặt bạn nhé...**\n\n` +
      `Nếu lúc này bạn muốn khóc, hãy cứ để những giọt nước mắt được rơi. Khóc là cơ chế tự nhiên tuyệt vời nhất để cơ thể giải phóng những dồn nén cảm xúc và hạ nồng độ hormone căng thẳng cortisol, hoàn toàn không phải là sự yếu đuối.\n\n` +
      `🌸 **Mình muốn nhắn gửi đến bạn:**\n` +
      `• **Bạn không hề kém cỏi:** Một bài kiểm tra điểm kém, một ngày học tập không năng suất hay một vài lần thất bại không định nghĩa giá trị con người bạn.\n` +
      `• **Bạn đã rất nỗ lực rồi:** Suốt những năm tháng qua, việc bạn vẫn kiên trì thức khuya dậy sớm đến lớp mỗi ngày đã là một sự dũng cảm rất đáng tự hào.\n` +
      `• **Cảm xúc tồi tệ này chỉ là tạm thời:** Mọi cơn mưa dù lớn đến đâu rồi cũng sẽ tạnh. Bạn không phải vượt qua mọi thứ một mình.\n\n` +
      `Mình luôn ở đây lắng nghe bạn. Bạn có muốn tâm sự thêm về chuyện vừa xảy ra không?`;
  }

  // 1.6 NỖI SỢ TRƯỢT ĐẠI HỌC & ĐIỂM THẤP
  if (/sợ trượt|sợ rớt|thi trượt|thi hỏng|điểm thấp quá|điểm kém quá|sợ thi|không đỗ|không kịp nữa|lo trượt/.test(s)) {
    recordTopic('exam_fear');
    return `🎯 **Về nỗi sợ trượt và áp lực điểm số thi cử:**\n\n` +
      `Việc bạn cảm thấy sợ hãi thực ra là bằng chứng cho thấy bạn là một người rất có trách nhiệm và thực sự quan tâm đến tương lai của mình. Đó là một phẩm chất tốt, đừng tự dằn vặt mình nhé!\n\n` +
      `💡 **Cách chuyển hóa nỗi sợ thành hành động hiệu quả:**\n` +
      `1. **Điểm thi thử không phải là điểm thi thật:** Bài thi thử ra đời với mục đích duy nhất là chỉ ra bạn đang "hổng" ở câu nào, chương nào để bạn kịp vá lại trước kỳ thi chính thức. Mỗi lỗi sai hôm nay là một câu bạn sẽ làm đúng trong tương lai!\n` +
      `2. **Không nhìn cả đỉnh núi:** Đừng ngồi nghĩ về khối lượng kiến thức khổng lồ rồi hoảng loạn. Hãy chia nhỏ: Hôm nay mình chỉ cần làm chắc 5 câu bài tập môn Toán, thuộc 1 dạng bài môn Lý là đã thành công.\n` +
      `3. **Đại học không chỉ có một cánh cửa duy nhất:** Hiện nay có rất nhiều phương thức xét tuyển (Xét học bạ, ĐGNL, ĐGTD, xét tuyển kết hợp chứng chỉ...). Luôn có những trường đại học chất lượng phù hợp với điểm số thực tế của bạn.\n\n` +
      `Bạn đang lo lắng nhất ở môn thi nào? Hãy nói cho mình biết điểm hiện tại của bạn để chúng mình cùng lên chiến lược nhé!`;
  }

  // 1.7 KIỆT SỨC HỌC ĐƯỜNG (ACADEMIC BURNOUT)
  if (/burnout|kiệt sức|mệt mỏi quá|quá tải|đuối quá|kiệt quệ|không thở nổi|học nhiều quá/.test(s)) {
    recordTopic('burnout');
    return `🔋 **Có vẻ như bạn đang rơi vào trạng thái kiệt sức học đường (Academic Burnout) rồi...**\n\n` +
      `Khi não bộ phải hoạt động với cường độ cao liên tục trong thời gian dài mà không được nạp năng lượng, nó sẽ tự động bật chế độ "đình công". Đó không phải là do bạn lười biếng, mà là cơ thể đang gửi tín hiệu cầu cứu đấy!\n\n` +
      `💡 **Phương thuốc hồi sinh năng lượng cho bạn:**\n` +
      `• **Cho phép bản thân "nghỉ ngơi chủ động":** Hôm nay, hãy gập sách vở lại sớm. Đi tắm nước ấm, ăn món bạn thích, đi dạo hít thở khí trời và đi ngủ trước 11h đêm mà **không ôm cảm giác tội lỗi**.\n` +
      `• **Không ép não bộ làm việc khi cạn kiệt:** Ngồi học 4 tiếng trong trạng thái kiệt sức chỉ mang lại sự mệt mỏi mà không vào đầu chữ nào. Một giấc ngủ sâu sẽ giúp bạn học 1 tiếng ngày mai hiệu quả bằng cả ngày hôm nay.\n` +
      `• **Tìm lại ngọn lửa nhỏ:** Bạn từng mơ ước bước chân vào cánh cổng trường đại học nào? Tưởng tượng cảm giác ngày bạn nhận giấy báo trúng tuyển để tiếp thêm động lực bước tiếp nhé!`;
  }

  // 1.8 ÁP LỰC ĐỒNG TRANG LỨA (PEER PRESSURE)
  if (/peer pressure|đồng trang lứa|bạn bè|thua kém|con nhà người ta|ai cũng giỏi|tự ti về bản thân|thua bạn kém bè/.test(s)) {
    recordTopic('peer_pressure');
    return `👥 **Về áp lực đồng trang lứa (Peer Pressure):**\n\n` +
      `Nhìn thấy bạn bè xung quanh đạt giải nọ giải kia, điểm số cao chót vót hay có chứng chỉ ngoại ngữ xịn sò rất dễ khiến chúng ta cảm thấy mình như người đi tụt lại phía sau.\n\n` +
      `✨ **Nhưng bạn hãy nhớ câu nói này:**\n` +
      `*"Đừng so sánh hậu trường của bạn với sân khấu hào nhoáng của người khác."*\n\n` +
      `• Mỗi người có một xuất phát điểm, hoàn cảnh gia đình và nhịp độ phát triển riêng biệt. Người khác đi nhanh hơn ở môn này không có nghĩa là bạn kém cỏi, mà chỉ là điểm bùng nổ của bạn sẽ nằm ở một lĩnh vực khác.\n` +
      `• Theo thuyết đa trí thông minh của Howard Gardner: Có người thông minh về logic/toán học, có người thông minh về ngôn ngữ, giao tiếp, nghệ thuật hay sự bền bỉ nội tâm.\n` +
      `• Đối thủ duy nhất bạn cần chiến thắng chính là **bản thân bạn của ngày hôm qua**! Bạn chỉ cần tiến bộ 1% mỗi ngày là đã là một phiên bản xuất sắc rồi!`;
  }

  // 2. TÀI LIỆU HỌC TẬP / ĐỀ THI / BÀI TẬP / SÁCH ÔN THI
  if (/tài liệu|tai lieu|tài liều|tlh|đề thi|de thi|bài tập|bai tap|sách giáo khoa|sgk|sách tham khảo|đề minh họa|nguồn học|luyện đề|xin đề|học ở đâu|kênh học|web học|ngân hàng đề/.test(s)) {
    recordTopic('study_materials');

    // Nhánh theo từng môn học cụ thể
    if (/toán/.test(s)) {
      return `📚 **Nguồn tài liệu & Đề thi ôn tập môn TOÁN chất lượng cao:**\n\n` +
        `• **Kênh YouTube tự học hay nhất:** Thầy Đỗ Văn Đức (Tư duy toán học thực chiến), Thầy Chí Toán, Thầy Phạm Tuấn Anh, Thầy Thuận.\n` +
        `• **Website tải đề thi có giải chi tiết:**\n` +
        `  - **ToanMath.com:** Kho đề thi thử THPT Quốc gia, đề giữa kỳ/cuối kỳ của các trường chuyên cả nước kèm ma trận giải chi tiết (100% miễn phí).\n` +
        `  - **VietJack / VnDoc:** Tóm tắt toàn bộ công thức 12 chương trình GDPT 2018 và giải bài tập SGK chuẩn.\n` +
        `• **Mẹo học:** Hãy làm chắc các câu 1-38 (phần nhận biết, thông hiểu) trước khi luyện dạng vận dụng cao nhé!`;
    }

    if (/văn|ngữ văn/.test(s)) {
      return `📚 **Nguồn tài liệu & Mẹo học tốt môn NGỮ VĂN:**\n\n` +
        `• **Kênh học & Nghe podcast:** Văn Học Tuổi Trẻ, Thưởng Thức Sách, Kênh Cô Sương Mai.\n` +
        `• **Tài liệu & Mở bài mẫu:** Trang web *Loigiaihay.com* và *VnDoc* có kho mở bài gián tiếp, kết bài sáng tạo và sơ đồ tư duy tóm tắt luận điểm từng tác phẩm.\n` +
        `• **Bí kíp đạt điểm 8+:** Đọc thêm dẫn chứng thực tế đời sống để đưa vào bài Nghị luận xã hội; nắm chắc cấu trúc đoạn văn 200 chữ!`;
    }

    if (/tiếng anh|tieng anh|anh văn/.test(s)) {
      return `📚 **Nguồn tài liệu & Kênh luyện thi môn TIẾNG ANH:**\n\n` +
        `• **Kênh học & Giáo viên uy tín:** Cô Trang Anh (sách 25 chuyên đề ngữ pháp, cày đề THPT), Cô Mai Phương, IELTS Fighter.\n` +
        `• **Nguồn luyện đề chuẩn form mới:** Đề thi tham khảo Bộ GD&ĐT, trang *Tienganh247* và *Hocmai*.\n` +
        `• **App học từ vựng hiệu quả:** Anki hoặc Quizlet (học theo phương pháp ngắt quãng Spaced Repetition).`;
    }

    if (/lý|vật lý|vật lí|hóa|hóa học|sinh|sinh học/.test(s)) {
      return `📚 **Nguồn tài liệu môn KHOA HỌC TỰ NHIÊN (Lý - Hóa - Sinh):**\n\n` +
        `• **Môn Vật lý:** Kênh Thầy Vũ Ngọc Anh (VNA), Thầy Chu Văn Biên, web *Thuvienvatly.com*.\n` +
        `• **Môn Hóa học:** Kênh Thầy Phạm Thắng (Mappi), Thầy Lê Đăng Khương, fanpage Tôi Yêu Hóa Học.\n` +
        `• **Môn Sinh học:** Kênh Thầy Phan Khắc Nghệ (chuyên luyện thi THPT QG khối B).\n` +
        `• Đề thi thử các trường chuyên: Tải miễn phí tại *Tuyensinh247* hoặc *VietJack*.`;
    }

    return `📚 **Nguồn tài liệu & Đề thi THPT chuẩn GDPT 2018:**\n\n` +
      `• **VietJack & VnDoc:** Lời giải SGK, tóm tắt công thức 12 và đề thi học kỳ có đáp án.\n` +
      `• **ToanMath & Tuyensinh247:** Kho đề thi thử THPT Quốc gia các trường chuyên có ma trận giải chi tiết.\n` +
      `• **Cổng HSA / VNU:** Đề thi mẫu Đánh giá năng lực chuẩn của ĐHQG Hà Nội & TP.HCM.\n` +
      `• **Kênh YouTube trọng điểm:** Thầy Đỗ Văn Đức (Toán), Cô Trang Anh (Tiếng Anh), Thầy Vũ Ngọc Anh (Lý), Thầy Phạm Thắng (Hóa).\n\n` +
      `💬 **Hỏi nhanh:** Bạn đang cần tài liệu ôn thi hoặc đề thi thử của môn cụ thể nào (Toán, Lý, Hóa, Văn, Anh, Sinh...)?`;
  }

  // 3. PHƯƠNG PHÁP HỌC / LẤY LẠI GỐC / HỌC GIỎI
  if (/mất gốc|học dốt|kém|làm sao để giỏi|cách học|học nhanh thuộc|bí quyết|kéo điểm|cải thiện|học bài/.test(s)) {
    recordTopic('study_method');
    return `🎯 **Phương pháp lấy lại gốc & bứt phá điểm số (Chiến thuật 80/20):**\n\n` +
      `• **Chắc phần cơ bản (Câu 1–38):** Đừng vội làm đề khó; tổng hợp toàn bộ công thức SGK từng chương để nắm chắc 6.0 – 7.5 điểm.\n` +
      `• **Sổ tay bẫy & lỗi sai:** Mỗi lần giải sai câu nào, chép lại và ghi rõ nguyên nhân để không bao giờ mất điểm oan.\n` +
      `• **Pomodoro 25/5:** Học tập trung cao độ 25 phút (không điện thoại), nghỉ 5 phút giúp não duy trì độ tập trung tối đa.\n\n` +
      `💬 **Hỏi nhanh:** Điểm kiểm tra hiện tại của môn bạn đang muốn cải thiện khoảng mấy phẩy để mình hướng dẫn cụ thể?`;
  }

  // 3.4. TƯ VẤN BÀI LUẬN, NGOẠI KHÓA & DU HỌC / TRƯỜNG QUỐC TẾ
  if (/bài luận|personal statement|essay|\bsop\b|ngoại khóa|extracurricular|portfolio|thư giới thiệu/.test(s)) {
    recordTopic('study_abroad_essay');
    return buildStudyAbroadEssayAndActivitiesResponse(c, s);
  }

  const hasExplicitSchoolOrCertIntent = /tìm trường|chọn trường|trường quốc tế|học bổng|săn học bổng|chuẩn ielts|chuẩn sat|ielts|\bsat\b|\bgpa\b|chương trình quốc tế|\brmit\b|\bvinuni\b|\bbuv\b|\bfulbright\b|\busth\b|\bvgu\b|hồ sơ du học|điều kiện/.test(s);
  const isPureTopicOutsideAdvice = /(lương|thu nhập|việc làm|dễ xin việc|thất nghiệp|ngành nào phù hợp|ngành hợp|cái giá phải trả|mặt trái|áp lực ngành|học phí|chi phí|tốn bao nhiêu|sinh hoạt phí)/.test(s) && !hasExplicitSchoolOrCertIntent;

  if (!isPureTopicOutsideAdvice && /du học|trường quốc tế|học bổng nước ngoài|săn học bổng|chương trình quốc tế tại vn|\brmit\b|\bvinuni\b|\bbuv\b|\bfulbright\b|\busth\b|\bvgu\b|chuẩn ielts|chuẩn sat|(ielts|sat).*(du học|quốc tế|nước ngoài|chuẩn)/i.test(s)) {
    recordTopic('study_abroad');
    return buildStudyAbroadAdviceResponse(c, s);
  }

  // 3.4b. LỘ TRÌNH CẢI THIỆN MÔN YẾU & SO SÁNH 2 NGÀNH TOP ĐẦU (QUICK REPLIES)
  if (/lộ trình cải thiện môn yếu|cải thiện môn yếu|khắc phục điểm yếu/.test(s)) {
    recordTopic('weak_subject_roadmap');
    const scores = (c.p && c.p.scores) ? c.p.scores : {};
    const validSubs = Object.entries(scores)
      .filter(([, v]) => v !== '' && v != null && !isNaN(Number(v)))
      .map(([name, v]) => ({ name, val: Number(v) }))
      .sort((a, b) => a.val - b.val);
    const topName = (c.top && c.top.name) ? c.top.name : 'ngành mục tiêu Top 1';
    const bestCombo = (c.top && c.top.bestCombo) ? c.top.bestCombo : 'tổ hợp xét tuyển chính';
    if (!validSubs.length) {
      return `📈 **Lộ trình cải thiện môn yếu cho ${topName}:**\n\nBạn chưa nhập điểm chi tiết ở trang **Điểm số**. Hãy hoàn thiện bảng điểm để mình định vị chính xác môn cần bù đắp và lập kế hoạch 1 – 3 – 6 tháng nhé!`;
    }
    const weakest = validSubs[0];
    const targetVal = Math.min(9.5, Math.max(8.0, Number((weakest.val + 1.5).toFixed(1))));
    return `📈 **Lộ trình cải thiện môn yếu — Hướng tới ${topName} (${bestCombo}):**\n\n` +
      `• **Môn cần ưu tiên số 1:** **${weakest.name}** (hiện **${weakest.val.toFixed(1)}đ** → mục tiêu **${targetVal.toFixed(1)}đ**, cần tăng **+${(targetVal - weakest.val).toFixed(1)}đ**).\n` +
      `• **Ngắn hạn (1 tháng):** Hệ thống lại kiến thức nền SGK GDPT 2018 môn ${weakest.name}, dành 30 phút/ngày luyện câu thông hiểu và ghi nhật ký lỗi sai.\n` +
      `• **Trung hạn (3 tháng):** Giải đề tổ hợp ${bestCombo} bấm giờ 2 buổi/tuần để tăng tốc độ phản xạ.\n` +
      `• **Dài hạn (6 tháng):** Hoàn thiện tối thiểu 10 đề thi thử chuẩn cấu trúc để chốt vững mức điểm mục tiêu.`;
  }

  if (/so sánh 2 ngành top|so sánh hai ngành|so sánh top 2/.test(s)) {
    recordTopic('compare_top2');
    const resList = Array.isArray(c.results) ? c.results : [];
    if (resList.length >= 2) {
      const n1 = resList[0];
      const n2 = resList[1];
      return `⚖️ **So sánh 2 ngành Top đầu phù hợp nhất với bạn:**\n\n` +
        `1️⃣ **${n1.name}** — **${n1.score}%** (Cosine: **${n1.cosinePercent != null ? n1.cosinePercent : n1.score}%**)\n` +
        `• **Tổ hợp chính:** ${n1.bestCombo || 'Đa tổ hợp'}\n` +
        `• **Điểm mạnh XAI:** ${(n1.xaiReasons && n1.xaiReasons[0]) || n1.advice || ''}\n\n` +
        `2️⃣ **${n2.name}** — **${n2.score}%** (Cosine: **${n2.cosinePercent != null ? n2.cosinePercent : n2.score}%**)\n` +
        `• **Tổ hợp chính:** ${n2.bestCombo || 'Đa tổ hợp'}\n` +
        `• **Điểm mạnh XAI:** ${(n2.xaiReasons && n2.xaiReasons[0]) || n2.advice || ''}\n\n` +
        `💡 **Gợi ý:** ${n1.name} đang nhỉnh hơn **${Math.max(0, n1.score - n2.score)}%** về độ khớp tổng thể, nhưng bạn có thể chọn cả hai làm **NV1 (mục tiêu)** và **NV2 (an toàn)** nếu chung tổ hợp môn!`;
    }
  }

  // 3.5. TRA CỨU LOCAL RAG (schools_vn.json & schools_global_top1000.json)
  if (isSchoolLookupQuery(raw, s)) {
    recordTopic('local_rag_school');
    const ragMatches = searchLocalSchoolsRAG(raw, 5);
    return formatLocalRagCardsReply(ragMatches, raw, c);
  }

  // 3.5b. ĐIỂM CHUẨN / BAO NHIÊU ĐIỂM THÌ ĐỖ (fallback chung)
  if (/điểm chuẩn|diem chuan|bao nhiêu điểm|bao nhieu diem|điểm đầu vào|ngưỡng điểm|đỗ không|đậu không|cần bao nhiêu điểm|mức điểm an toàn/.test(s)) {
    recordTopic('benchmark');
    if (c.studyPath === 'du-hoc' && !/bách khoa|kinh tế quốc dân|ngoại thương|y hà nội|sư phạm|hà nội|tphcm/.test(s)) {
      return buildStudyAbroadAdviceResponse(c, s);
    }
    const userScore = c.effectiveComboScore;
    const allSchools = (c.schools || []).filter(sch => sch && ((sch.benchmarks && Array.isArray(sch.benchmarks.comboBenchmarks) && sch.benchmarks.comboBenchmarks.length) || sch.score_range));
    const namedMatched = allSchools.filter(sch => {
      const nLow = String(sch.name || '').toLowerCase();
      return s.includes(nLow) || nLow.split(/\s+/).filter(w => w.length > 3).some(w => s.includes(w));
    });
    const pickSchools = (namedMatched.length > 0 ? namedMatched : allSchools).slice(0, 5);
    let list = pickSchools.map(sch => {
      const items = (sch.benchmarks && Array.isArray(sch.benchmarks.comboBenchmarks) && sch.benchmarks.comboBenchmarks.length)
        ? sch.benchmarks.comboBenchmarks.map(b => `${b.combo} ${b.score}đ`).join(' · ')
        : `${sch.score_range}đ`;
      const fit = evaluateSchoolFitStatus(sch, userScore);
      return `• **${sch.name}:** ${items}${fit ? ` → ${fit.label}` : ''}`;
    }).filter(Boolean).join('\n');

    if (!list) {
      const focusCareer = matchCareerFromQuery(s) || (c.top && c.top.name) || (c.injected && c.injected.goals && c.injected.goals.dreamMajor) || 'Công nghệ thông tin & Lập trình phần mềm';
      const rInfo = CAREER_BENCHMARK_RANGES[focusCareer];
      if (rInfo) {
        const tiers = [
          { name: `Top đầu (${rInfo.topNames})`, score: rInfo.top },
          { name: `Vừa sức (${rInfo.midNames})`, score: rInfo.mid },
          { name: `An toàn (${rInfo.safeNames})`, score: rInfo.safe }
        ];
        list = tiers.map(t => {
          const fit = formatScoreFitLabel(t.score, userScore);
          return `• **${t.name}:** ~**${t.score}đ**${fit ? ` → ${fit.label}` : ''}`;
        }).join('\n');
      }
    }

    const profileHdr = userScore != null
      ? `📌 **Điểm tổ hợp hồ sơ của bạn:** **${userScore}đ**${c.gpaThpt != null ? ` · Học bạ **${c.gpaThpt}/10**` : ''}.\n\n`
      : '';

    const fallbackList = list || `• Nhập điểm tổ hợp dự kiến để mình đối chiếu chi tiết với từng trường bạn quan tâm.`;

    return `📏 **Điểm chuẩn tham khảo & Đối chiếu hồ sơ:**\n\n` +
      profileHdr +
      `${fallbackList}\n\n` +
      `• 📌 **Lưu ý:** Tra cứu kỹ **Đề án tuyển sinh** từng trường để cập nhật chỉ tiêu mới nhất.\n\n` +
      `💬 Bạn muốn mình đối chiếu điểm **${userScore != null ? `${userScore}đ` : 'hiện tại'}** với trường đại học cụ thể nào?`;
  }

  // 4. MỨC LƯƠNG / CƠ HỘI VIỆC LÀM / XIN VIỆC / XU HƯỚNG NGHỀ NGHIỆP
  if (/lương|thu nhập|việc làm|dễ xin việc|thất nghiệp|ngành nào hot|xu hướng|ra trường làm gì|kiếm nhiều tiền|kiếm tiền/.test(s)) {
    recordTopic('salary_jobs');
    const matched = matchCareerFromQuery(s);
    if (matched) {
      chatState.lastConsultedCareer = matched;
      return generateCareerConsultation5Blocks(matched);
    }
    if (c.studyPath === 'du-hoc' || /du học|quốc tế|nước ngoài/.test(s)) {
      return `📈 **Mức thu nhập quốc tế tham khảo theo nhóm ngành:**\n\n` +
        `• **Công nghệ thông tin & AI:** Mới ra trường **$60k – $85k/năm**; sau 5 năm đạt **$115k+/năm**.\n` +
        `• **Tài chính & Quản trị:** Mới ra trường **$55k – $75k/năm**; cấp quản lý đạt **$100k+/năm**.\n` +
        `• **Kỹ thuật & Chuỗi cung ứng:** Mới ra trường **$50k – $70k/năm**; sau 5 năm đạt **$95k+/năm**.\n` +
        `• 📌 *Số liệu USD/năm chỉ để tham khảo, cần trừ **chi phí sinh hoạt** ($12k–$22k/năm) và thuế thu nhập tại từng quốc gia.*\n\n` +
        `💬 **Hỏi nhanh:** Bạn muốn xem lộ trình và trường quốc tế cụ thể cho ngành nào?`;
    }
    return `📈 **Bức tranh thị trường việc làm & Mức thu nhập thực tế:**\n\n` +
      `• **Công nghệ thông tin & AI:** Khởi điểm **10 – 18 triệu/tháng**; 3–5 năm kinh nghiệm đạt **30 – 60+ triệu/tháng**.\n` +
      `• **Logistics & Chuỗi cung ứng:** Khởi điểm **8 – 14 triệu/tháng**; quản lý chuỗi đạt **30 – 50 triệu/tháng**.\n` +
      `• **Kinh tế số & Digital Marketing:** Khởi điểm **8 – 13 triệu/tháng**; tăng nhanh theo doanh số và năng lực.\n` +
      `• **Khối ngành Y Dược & Sức khỏe:** Khởi điểm **7 – 12 triệu/tháng**; ổn định bền vững, sau 5 năm bứt phá mạnh.\n` +
      `• 💡 **Quy tắc vàng:** Ngoại ngữ và kỹ năng số giúp nhân **×1.5 – ×2 lần** thu nhập ở mọi ngành nghề.\n\n` +
      `💬 **Hỏi nhanh:** Bạn muốn mổ xẻ chi tiết mức lương của ngành nào, hoặc điểm môn thế mạnh của bạn là gì?`;
  }

  // 4.1 CÁI GIÁ PHẢI TRẢ & 3 ÁP LỰC LỚN NHẤT CỦA NGÀNH
  if (/cái giá phải trả|mặt trái|áp lực ngành|khó khăn ngành|có cực không|có vất vả không|góc khuất/.test(s)) {
    recordTopic('career_tradeoffs');
    const targetCareer = matchCareerFromQuery(s) || chatState.lastConsultedCareer || (c.top && c.top.name);
    if (targetCareer) {
      chatState.lastConsultedCareer = targetCareer;
      return generateCareerConsultation5Blocks(targetCareer);
    }
  }

  // 5. HỌC PHÍ ĐẠI HỌC / CHI PHÍ / NGÂN SÁCH / HỌC BỔNG
  if (/học phí|chi phí|ngân sách|đắt không|tốn bao nhiêu|học bổng|sinh hoạt phí|tốn tiền/.test(s)) {
    recordTopic('tuition');
    if (c.studyPath === 'du-hoc' || /ngân sách|usd|quốc tế/.test(s)) {
      const { list, pool } = selectIntlSchoolsForProfile(c, s);
      const budgetStr = c.budgetLabel || (c.budgetUsdPerYear != null ? formatUsdYear(c.budgetUsdPerYear) : 'chưa đặt giới hạn');
      const items = (list.slice(0, 4)).map(sch => {
        const evalRes = evaluateStudyAbroadCandidate(sch, c);
        const flag = evalRes.overBudget ? ' · 💸 **Vượt ngân sách**' : (c.budgetUsdPerYear != null ? ' · ✅ **Vừa ngân sách**' : '');
        return `• **${sch.name} (${sch.country}):** ${sch.tuition}${flag} (*${sch.scholarship}*).`;
      }).join('\n');
      const lowCostCount = pool.filter(x => c.budgetUsdPerYear != null && x.tuitionUsd != null && x.tuitionUsd <= c.budgetUsdPerYear).length;
      const tipLine = c.budgetUsdPerYear != null
        ? `• 📌 Có **${lowCostCount} trường quốc tế** (kể cả Đức miễn học phí & Chương trình quốc tế tại VN) vừa mức **${budgetStr}**; lưu ý dự trù thêm **chi phí sinh hoạt** ($10k–$20k/năm nếu ra nước ngoài).`
        : `• 📌 Học phí quốc tế dao động **$0–$3k/năm** (Đức), **$2.4k–$35k/năm** (QT tại VN), **$15k–$65k/năm** (Mỹ/Úc/Anh), chưa gồm **chi phí sinh hoạt**.`;
      return `💵 **So sánh Học phí Quốc tế & Ngân sách (${budgetStr}):**\n\n` +
        `${items}\n${tipLine}\n\n` +
        `💬 Bạn muốn lọc thêm các trường **trong ngân sách** hoặc **học bổng 50–100%** ở khu vực nào?`;
    }
    return `💰 **Mặt bằng học phí đại học tham khảo theo nhóm trường:**\n\n` +
      `• **Công lập truyền thống:** Khoảng **15 – 25 triệu/năm**.\n` +
      `• **Công lập tự chủ (Bách Khoa, NEU, FTU, UEH...):** Khoảng **28 – 55 triệu/năm**.\n` +
      `• **Khối Sư phạm:** **Miễn 100% học phí** + hỗ trợ sinh hoạt phí **3.63 triệu/tháng** (Nghị định 116).\n` +
      `• **Y Dược công lập:** Khoảng **35 – 55 triệu/năm**.\n` +
      `• **Tư thục & Quốc tế:** Từ **50 – 120+ triệu/năm** (nhiều học bổng 50–100% cho điểm cao).\n\n` +
      `💬 **Hỏi nhanh:** Gia đình bạn dự kiến mức ngân sách học phí khoảng bao nhiêu triệu/năm để mình lọc trường vừa sức tài chính?`;
  }

  // 6. GIỚI TÍNH VÀ NGHỀ NGHIỆP (CON GÁI / CON TRAI NÊN HỌC GÌ)
  if (/con gái|con trai|nữ nên học|nam nên học|phái nữ|phái nam|con gái học it|con gái học kỹ thuật/.test(s)) {
    recordTopic('gender');
    return `Hiện đại ngày nay không còn rào cản hay định kiến về giới tính trong nghề nghiệp nữa bạn nhé! Bất kỳ ngành nào bạn có đam mê và nỗ lực thì đều có thể gặt hái thành công lớn:\n\n` +
      `👩 **Đối với các bạn nữ:**\n` +
      `• Có lợi thế tự nhiên về sự tỉ mỉ, đồng cảm, khả năng ngôn từ và thẩm mỹ tinh tế.\n` +
      `• Rất thành công trong: Marketing, Nhân sự, Truyền thông số, Thiết kế đồ họa, Y Dược, Ngoại giao, Sư phạm, và cả Quản lý dự án công nghệ (Business Analyst, UI/UX Designer).\n\n` +
      `👨 **Đối với các bạn nam:**\n` +
      `• Thường thích thử thách với máy móc, logic hệ thống, công trình hoặc các môi trường kinh doanh mang tính mạo hiểm.\n` +
      `• Phát huy tốt trong: Kỹ thuật, Lập trình AI, Kiến trúc, Tài chính đầu tư, Logistics, Quản trị kinh doanh.\n\n` +
      `👉 Quan trọng nhất vẫn là **sở thích và năng lực cá nhân** của chính bạn chứ không phụ thuộc vào giới tính!`;
  }

  // 7. KHÔNG GIỎI TOÁN / SỢ TOÁN THÌ HỌC NGÀNH GÌ
  if (/không giỏi toán|dốt toán|sợ toán|kém toán|không thích toán|học dốt toán/.test(s)) {
    recordTopic('weak_math');
    return `Đừng lo bạn nhé! Rất nhiều ngành nghề hấp dẫn, cơ hội việc làm rộng mở và thu nhập cao mà **hoàn toàn không yêu cầu giỏi Toán**:\n\n` +
      `✨ **Các nhóm ngành lý tưởng cho người không thích Toán:**\n` +
      `• **Truyền thông & Báo chí (Khối D01, C00):** Viết lách, sáng tạo nội dung số, quan hệ công chúng (PR), biên tập viên.\n` +
      `• **Ngôn ngữ học (Tiếng Anh, Trung, Hàn, Nhật...):** Biên - phiên dịch, ngoại giao, làm việc tại các tập đoàn đa quốc gia.\n` +
      `• **Luật & Pháp chế:** Đòi hỏi tư duy lập luận logic xã hội, phản biện và sự am hiểu pháp luật.\n` +
      `• **Thiết kế đồ họa & Mỹ thuật số:** Nơi bạn thỏa sức bay bổng với màu sắc, hình ảnh và khiếu thẩm mỹ.\n` +
      `• **Tâm lý học & Xã hội học:** Nghiên cứu hành vi con người và tư vấn tâm lý học đường/doanh nghiệp.\n\n` +
      `Bạn có thích viết lách, giao tiếp hay đam mê nghệ thuật/sáng tạo hơn không?`;
  }

  // 8. ĐÁNH GIÁ NĂNG LỰC / XÉT HỌC BẠ / CHỨNG CHỈ IELTS / SAT
  if (/đánh giá năng lực|đgnl|đgtd|hsa|ielts|\bsat\b|quy đổi|xét học bạ|học bạ|xét tuyển sớm/.test(s)) {
    recordTopic('admission_methods');
    if (c.studyPath === 'du-hoc' || /\bsat\b/.test(s)) {
      return buildStudyAbroadAdviceResponse(c, s);
    }
    return `🎯 **Các phương thức xét tuyển Đại học Trong nước trọng điểm:**\n\n` +
      `• **1. Kỳ thi Đánh giá năng lực (HSA / V-ACT / TSA):** Tổ chức từ tháng 3–6 giúp tối ưu cơ hội vào các trường Top đầu.\n` +
      `• **2. Xét tuyển Học bạ THPT:** Nhiều trường dành 30–50% chỉ tiêu; hồ sơ bạn hiện ${c.gpaHocBa != null ? `có GPA học bạ **${c.gpaHocBa}/10**` : 'chưa nhập GPA học bạ'}.\n` +
      `• **3. Quy đổi IELTS (5.5 – 6.5+):** Thường quy đổi thành **9.0 – 10 điểm** Tiếng Anh hoặc cộng điểm ưu tiên theo Đề án từng trường.\n\n` +
      `💬 Bạn muốn đối chiếu phương thức **học bạ**, **ĐGNL** hay **quy đổi IELTS** cho trường nào?`;
  }

  // 9. CHÀO HỎI / GIAO TIẾP TỰ NHIÊN
  if (/^(chào|xin chào|hello|hi|hey|alo|bạn ơi|có ai không|bot ơi|ad ơi|chào bot)\b/.test(s) || /^(chào|hello|hi)$/.test(s)) {
    const count = recordTopic('greeting');
    const greetings = [
      `Chào bạn! Mình là **NS AI** – mentor hướng nghiệp thực chiến. Bạn đang phân vân ngành nào, muốn tra điểm chuẩn trường nào hay cần tháo gỡ áp lực môn học? Cứ nói mình nghe nhé! 🚀`,
      `Chào bạn! Mình ở đây để giúp bạn chọn đúng ngành và không chọn sai. Bạn muốn phân tích ngành nào hay cần kiểm tra tổ hợp môn thế mạnh hôm nay?`,
      `Chào bạn! Cứ thoải mái chia sẻ ngành bạn thích hoặc điểm số các môn hiện tại, mình sẽ mổ xẻ 5 khối thực chiến giúp bạn ngay! ✨`
    ];
    return greetings[(count - 1) % greetings.length];
  }

  // 10. CẢM ƠN / KHEN NGỢI
  if (/cảm ơn|cam on|thanks|thank you|tks|tks bot|tuyệt vời|hay quá|ok bot|cảm ơn bạn|bot xịn|thông minh thế/.test(s)) {
    const count = recordTopic('thanks');
    const thanksReplies = [
      'Rất vui vì đã hỗ trợ được bạn! Bạn còn băn khoăn về ngành nào, điểm chuẩn trường nào hay môn học nào nữa không, cứ nhắn mình nhé! 🚀',
      'Không có gì bạn nhé! Hãy tập trung tối ưu tổ hợp môn thế mạnh. Khi nào cần đối chiếu trường vừa sức, cứ quay lại hỏi mình! ✨',
      'Cố gắng lên nhé! Chọn đúng ngành ngay từ đầu là bước đi quan trọng nhất. Cần thêm phân tích nào, mình luôn ở đây hỗ trợ bạn! 🌟'
    ];
    return thanksReplies[(count - 1) % thanksReplies.length];
  }

  // 11. TẠM BIỆT
  if (/tạm biệt|tam biet|bye|goodbye|hẹn gặp lại|ngủ đây|đi ngủ|mình bận rồi/.test(s)) {
    return 'Tạm biệt bạn nhé! Chúc bạn có một ngày học tập thật hiệu quả và luôn ngập tràn năng lượng tích cực. Khi nào cần người gỡ rối cứ quay lại trò chuyện với NS AI nhé! 👋';
  }

  // 12. TÁN GẪU / ĐỐ VUI / HỎI VỀ BOT
  if (/bạn là ai|tên gì|who are you|giới thiệu về bạn|bạn thông minh không|bạn mấy tuổi|người yêu|kể chuyện cười|ai tạo ra bạn/.test(s)) {
    recordTopic('casual');
    if (/người yêu|yêu đương/.test(s)) {
      return 'Mình là một AI hướng nghiệp nên "người yêu" lớn nhất của mình chính là niềm vui khi thấy các bạn học sinh tìm được đúng ước mơ và ngành học phù hợp đó! Còn bạn thì sao nè? 😊';
    }
    if (/kể chuyện cười|vui vẻ/.test(s)) {
      return 'Tặng bạn một câu chuyện vui học đường nè:\nThầy giáo hỏi Tèo: "Em hãy cho thầy biết công thức của nước là gì?"\nTèo đáp: "Dạ thưa thầy là H-I-J-K-L-M-N-O ạ!"\nThầy ngạc nhiên: "Ai dạy em thế?"\nTèo tự tin: "Dạ hôm qua thầy vừa bảo nước là H to O (H to O -> H đến O) mà thầy!" 😂\nChúc bạn luôn giữ được tinh thần vui vẻ khi học tập nhé!';
    }
    return 'Mình là **NS Career AI Assistant** – một người bạn đồng hành ảo thông minh của học sinh THPT! Mình ở đây để giúp bạn khám phá năng lực bản thân, giải đáp thắc mắc về các ngành nghề, trường đại học và đồng hành cùng bạn trên con đường học tập. Bạn muốn hỏi mình điều gì cũng được nhé!';
  }

  // 13. HỒ SƠ HỌC SINH (chỉ trả lời tóm tắt hồ sơ khi không hỏi chọn ngành / chọn trường / lương / học bổng)
  if (/tôi là ai|thông tin của em|hồ sơ|profile|bạn biết gì về em|xem lại thông tin/.test(s) && !/(ngành nào|chọn ngành|tư vấn ngành|tìm trường|chọn trường|trường nào|lương|học bổng)/.test(s)) {
    recordTopic('profile');
    let scoreText = '';
    if (c.studyPath === 'du-hoc') {
      const pStats = [];
      if (c.gpaThpt != null) pStats.push(`GPA **${c.gpaThpt}/10**`);
      if (c.ielts != null) pStats.push(`IELTS **${c.ielts}**`);
      if (c.sat != null) pStats.push(`SAT **${c.sat}**`);
      scoreText = pStats.length ? pStats.join(' · ') : 'chưa nhập GPA/IELTS/SAT';
    } else {
      const comboCodeStr = c.admissionCombo ? ` (${c.admissionCombo})` : '';
      scoreText = c.expectedComboScore != null
        ? `Tổ hợp dự kiến${comboCodeStr} **${c.expectedComboScore}đ**${c.gpaHocBa != null ? ` · Học bạ **${c.gpaHocBa}/10**` : ''}`
        : (c.bestCombo
          ? `Tổ hợp cao nhất **${c.bestCombo.code} - ${c.bestCombo.score}đ**${c.gpaHocBa != null ? ` · Học bạ **${c.gpaHocBa}/10**` : ''}`
          : (c.gpaHocBa != null ? `Học bạ THPT **${c.gpaHocBa}/10**` : 'chưa nhập điểm'));
    }
    const mbtiLine = c.mbti4
      ? `• **Nhóm tính cách MBTI:** **${c.mbti4}**${c.mbtiTitle ? ` – ${c.mbtiTitle}` : ''}${c.mbtiAxesText ? ` (${c.mbtiAxesText})` : ''}\n` +
      (c.mbtiBoredomEnv ? `• **Lưu ý môi trường làm việc:** Tránh *${c.mbtiBoredomEnv}*\n` : '')
      : '';
    const hollandLine = c.hollandCode
      ? `• **Mã Holland (RIASEC):** **${c.hollandCode}**${c.hollandTitle ? ` (${c.hollandTitle})` : ''}\n`
      : `• **Xu hướng tính cách:** ${c.p.personality || 'đang cập nhật'}\n`;
    const certParts = [];
    if (c.ielts != null) certParts.push(`IELTS **${c.ielts}**`);
    if (c.sat != null) certParts.push(`SAT **${c.sat}**`);
    if (c.langCertNote && certParts.length === 0) certParts.push(c.langCertNote);
    const certLine = certParts.length ? `• **Chứng chỉ ngoại ngữ:** ${certParts.join(' · ')}\n` : '';
    const pathLine = c.studyPath === 'du-hoc'
      ? `• **Lộ trình mục tiêu:** ✈️ **Đi du học**${c.studyAbroadCountry ? ` · ${c.studyAbroadCountry}` : ''}${c.budgetLabel ? ` · Ngân sách **${c.budgetLabel}**` : ''}\n`
      : `• **Lộ trình mục tiêu:** 🏠 **Học trong nước** (${c.goal})\n`;

    const followUp = c.studyPath === 'du-hoc'
      ? `💬 Bạn muốn mình đối chiếu hồ sơ này vào **trường quốc tế & học bổng**, **ngân sách** hay **ngành phù hợp**?`
      : `💬 Bạn muốn mình đối chiếu hồ sơ này vào **chọn trường trong nước**, **tổ hợp môn** hay phân tích **ngành phù hợp**?`;

    return `📋 **Tóm tắt hồ sơ của bạn đang được NS AI ghi nhớ:**\n\n` +
      `• **Học sinh:** **${(c.studentName && c.studentName !== 'bạn') ? c.studentName : 'Bạn'}** (${c.grade}, ${c.province})\n` +
      `• **Năng lực học tập:** ${scoreText}\n` +
      mbtiLine +
      hollandLine +
      certLine +
      pathLine +
      `• **Sở thích:** ${c.hobbies}${c.custom}\n\n` +
      followUp;
  }

  // 13.1 DẤU ẤN CÁ NHÂN & PHẢN XẠ TỰ LUẬN ĐÁP ÁN E
  if (/dấu ấn cá nhân|câu trả lời tự nhập|phản xạ riêng|tự luận|câu e|đáp án e|chia sẻ riêng|hybrid assessment/.test(s)) {
    recordTopic('custom_imprint');
    if (!c.customAnswers || !c.customAnswers.length) {
      return `✨ **Về dấu ấn cá nhân của bạn:**\n\n` +
        `Hiện tại trong bài trắc nghiệm tính cách (tinhcach.html), bạn chưa chọn đáp án **"E. ✍️ Khác"** để tự nhập suy nghĩ riêng. ` +
        `Bạn có thể quay lại bước 4 để chia sẻ cách tư duy độc lập của mình, NS AI sẽ phân tích NLP và giải thích cặn kẽ cho bạn nhé!`;
    }

    let res = `✨ **Phân tích Dấu ấn Cá nhân độc bản của bạn:**\n\n` +
      `NS AI đã ghi nhận **${c.customAnswers.length} phản xạ tự luận độc lập** do chính bạn tự nhập trong bài trắc nghiệm lai:\n\n`;

    c.customAnswers.forEach((ca, idx) => {
      res += `${idx + 1}. **${ca.contextLabel || `Tình huống ${ca.questionNumber}`}:**\n` +
        `   • *Bạn chia sẻ:* "${ca.userAnswer}"\n` +
        `   • *Phân tích NLP:* Khớp với **${ca.matchedGroup}**.\n\n`;
    });

    res += `💡 **Ý nghĩa hướng nghiệp:** Những câu trả lời này cho thấy bạn không bị bó buộc vào các phương án có sẵn mà luôn có tư duy độc lập, sáng tạo và thấu hiểu chính mình. Điều này giúp dự đoán nghề nghiệp chính xác và sát thực tế hơn rất nhiều! 🌟`;
    return res;
  }

  // 14. ÁP LỰC THI CỬ & CĂNG THẲNG HỌC TẬP CHUNG
  if (/áp lực thi cử|căng thẳng thi cử|lo thi|áp lực học tập|stress|căng thẳng|lo âu/.test(s)) {
    recordTopic('stress');
    return `Mình rất thấu hiểu cảm giác này của bạn. Áp lực thi cử và chọn trường ở lứa tuổi học sinh THPT thực sự không hề dễ dàng.\n\n` +
      `💡 **Một vài điều mình muốn nhắn gửi đến bạn:**\n` +
      `1. **Bạn không cần phải hoàn hảo:** Không ai có thể giỏi tất cả các môn. Hãy tập trung phát huy thế mạnh của mình thay vì dằn vặt vì những môn mình chưa tốt.\n` +
      `2. **Nghỉ ngơi cũng là một phần của việc học:** Nếu hôm nay quá mệt, hãy cho phép bản thân nghe một bản nhạc yêu thích, đi dạo hoặc đi ngủ sớm để nạp lại năng lượng.\n` +
      `3. **Tâm sự cùng người thân:** Đừng chịu đựng áp lực một mình. Nói ra với bạn thân, bố mẹ hoặc thầy cô sẽ giúp lòng bạn nhẹ nhõm hơn rất nhiều.\n\n` +
      `Bạn đang lo lắng nhiều nhất về bài thi sắp tới hay về việc chọn ngành? Kể cho mình nghe nhé!`;
  }

  // 15. TỔ HỢP MÔN / KHỐI THI NÊN THEO
  if (/tổ hợp|khối thi|thi khối gì|xét tuyển khối nào|theo tổ hợp gì|tổ hợp nào|khối nào|học khối gì/.test(s)) {
    recordTopic('combination');
    let targetCareer = matchCareerFromQuery(s) || chatState.lastConsultedCareer;
    if (!targetCareer && c.results && c.results.length) {
      const found = c.results.find(r => s.includes(r.name.toLowerCase()) || r.name.toLowerCase().split(/[\/ ]+/).some(w => w.length > 3 && s.includes(w)));
      if (found) targetCareer = found.name;
    }
    if (!targetCareer && c.top) targetCareer = c.top.name;

    if (targetCareer) {
      chatState.lastConsultedCareer = targetCareer;
      return generateCareerConsultation5Blocks(targetCareer);
    }

    if (c.studyPath === 'du-hoc') {
      return buildStudyAbroadAdviceResponse(c, s);
    }

    return `📚 **Các khối xét tuyển đại học trọng điểm:**\n\n` +
      `• **Khối A00 (Toán - Lý - Hóa):** CNTT, Kỹ thuật cơ điện tử, Xây dựng, Khoa học dữ liệu.\n` +
      `• **Khối A01 (Toán - Lý - Anh):** CNTT, Logistics, Kinh tế quốc tế, Quản trị kinh doanh.\n` +
      `• **Khối D01 (Toán - Văn - Anh):** Kinh tế, Marketing, Truyền thông, Ngôn ngữ, Luật.\n` +
      `• **Khối B00 (Toán - Hóa - Sinh):** Y đa khoa, Dược học, Công nghệ sinh học, Thực phẩm.\n` +
      `• **Khối C00 (Văn - Sử - Địa):** Báo chí, Luật pháp lý, Xã hội học, Sư phạm Văn.\n\n` +
      `💬 **Hỏi nhanh:** Điểm trung bình các môn tự nhiên hay xã hội của bạn đang tốt hơn để mình gợi ý tổ hợp tối ưu?`;
  }

  // 16. CHỌN NGÀNH PHÙ HỢP / GỢI Ý NGÀNH NGHỀ
  if (/ngành khác|còn ngành nào|ngành tiếp theo|top ngành|danh sách ngành|các ngành phù hợp|xem thêm ngành|ngành thứ 2|ngành thứ hai/.test(s)) {
    recordTopic('career');
    if (!c.results || c.results.length === 0) {
      return 'Bạn hãy hoàn thành mục Điểm số, Sở thích và Mục tiêu trước để mình có đủ dữ liệu phân tích nhé!';
    }

    const otherCareers = c.results.slice(1, 4);
    if (otherCareers.length === 0) {
      return `Hiện tại ngành bạn phù hợp nhất theo phân tích hồ sơ là **${c.top.name}** (${c.top.fitLevel || '🌟 Phù hợp nhất'}). Bạn có thể thử cập nhật thêm điểm các môn khác hoặc sở thích để mở rộng thêm gợi ý!`;
    }

    let list = otherCareers.map((item, i) => {
      const mNote = c.mbti4 ? evaluateMbtiCareerMatch(c.mbti4, item.name, c.mbtiAxes) : null;
      const mbtiBullet = mNote
        ? `\n• *Góc nhìn MBTI (${mNote.fitLabel}):* ${mNote.fitReason} ${mNote.cautionReason}`
        : '';
      return `**Top ${i + 2}: ${item.name}** (${item.fitLevel || '✨ Mức độ phù hợp cao'})\n` +
        `• *Tổ hợp môn nên theo:* ${(item.combinations || []).slice(0, 3).join(', ')}\n` +
        `• *Lý do:* ${item.reason}${mbtiBullet}`;
    }).join('\n\n');

    return `🎯 **Các ngành tiềm năng tiếp theo trong hồ sơ của bạn:**\n\n${list}\n\n` +
      `💬 **Hỏi nhanh:** Trong các ngành trên, bạn quan tâm ngành nào nhất để mình mổ xẻ 5 khối và đối chiếu điểm chuẩn cho bạn?`;
  }

  if (/chọn ngành|ngành gì|nghề gì|nghề|định hướng|ngành nào phù hợp|ngành hợp với em|tư vấn ngành|tư vấn chọn ngành/.test(s) && !matchCareerFromQuery(s)) {
    recordTopic('career');
    if (!c.top) {
      return 'Bạn hãy hoàn thành các bước Điểm số, Sở thích và Tính cách để mình có đủ dữ liệu gợi ý chuẩn xác nhất. Hoặc bạn cứ gõ thẳng tên ngành đang băn khoăn (ví dụ: **CNTT, Kinh tế, Y khoa...**), mình sẽ phân tích 5 khối trực quan ngay!';
    }

    const topCareerName = c.top.name;
    chatState.lastConsultedCareer = topCareerName;
    return generateCareerConsultation5Blocks(topCareerName);
  }

  // 17. GỢI Ý TRƯỜNG ĐẠI HỌC THEO KẾT QUẢ, MỤC TIÊU VÀ LỘ TRÌNH (TRONG NƯỚC / DU HỌC)
  const provinceMatch = s.match(/ở\s+(hà nội|tp\.?\s*hồ chí minh|hồ chí minh|tphcm|sài gòn|đà nẵng|huế|cần thơ)|trường\s+ở\s+([a-z\sà-ỹ]+)/);
  if (provinceMatch || /gợi ý.*trường|trường.*phù hợp|tìm trường|học trường nào|đại học nào|trường nào.*ngành|chọn trường|danh sách trường|vùng miền.*trường|trường.*vùng miền/.test(s)) {
    recordTopic('school');

    // Nếu studyPath === 'du-hoc' (trừ khi hỏi đích danh ĐH nội địa), đi thẳng nhánh trường quốc tế & học bổng
    if (c.studyPath === 'du-hoc' && !provinceMatch && !/bách khoa|kinh tế quốc dân|ngoại thương|y hà nội|sư phạm|trong nước/.test(s)) {
      return buildStudyAbroadAdviceResponse(c, s);
    }

    // 1. Xác định khu vực / tỉnh thành mục tiêu
    let targetProvince = '';
    let targetRegionName = '';
    let targetHubs = [];

    if (s.includes('hà nội') || s.includes('miền bắc')) {
      targetProvince = s.includes('hà nội') ? 'Hà Nội' : '';
      targetRegionName = 'Miền Bắc';
      targetHubs = ['Hà Nội'];
    } else if (s.includes('đà nẵng') || s.includes('huế') || s.includes('miền trung')) {
      targetProvince = s.includes('huế') ? 'Huế' : (s.includes('đà nẵng') ? 'Đà Nẵng' : '');
      targetRegionName = 'Miền Trung & Tây Nguyên';
      targetHubs = ['Huế', 'Đà Nẵng'];
    } else if (s.includes('hồ chí minh') || s.includes('tphcm') || s.includes('sài gòn') || s.includes('cần thơ') || s.includes('miền nam')) {
      targetProvince = s.includes('cần thơ') ? 'Cần Thơ' : (s.includes('hồ chí minh') || s.includes('tphcm') ? 'TP. Hồ Chí Minh' : '');
      targetRegionName = 'Miền Nam';
      targetHubs = ['TP. Hồ Chí Minh', 'Cần Thơ'];
    } else if (c.province && c.province !== 'chưa chọn tỉnh/thành') {
      targetProvince = c.province;
      // Nhận diện vùng từ c.province
      const cpLower = c.province.toLowerCase();
      const central = ['huế', 'thừa thiên huế', 'đà nẵng', 'quảng nam', 'quảng ngãi', 'bình định', 'phú yên', 'khánh hòa', 'ninh thuận', 'bình thuận', 'quảng trị', 'quảng bình', 'hà tĩnh', 'nghệ an', 'thanh hóa', 'kon tum', 'gia lai', 'đắk lắk', 'đắk nông', 'lâm đồng'];
      const south = ['tp. hồ chí minh', 'hồ chí minh', 'tphcm', 'sài gòn', 'bình dương', 'đồng nai', 'bà rịa - vũng tàu', 'long an', 'tiền giang', 'bến tre', 'trà vinh', 'vĩnh long', 'đồng tháp', 'an giang', 'kiên giang', 'cần thơ', 'hậu giang', 'sóc trăng', 'bạc liêu', 'cà mau', 'tây ninh', 'bình phước'];
      const north = ['hà nội', 'hải phòng', 'quảng ninh', 'bắc ninh', 'thái nguyên', 'nam định', 'phú thọ', 'hải dương', 'vĩnh phúc', 'hưng yên', 'hà nam', 'ninh bình', 'thái bình', 'bắc giang', 'lào cai', 'yên bái', 'điện biên', 'hòa bình', 'lai châu', 'sơn la', 'hà giang', 'cao bằng', 'bắc kạn', 'lạng sơn', 'tuyên quang'];

      if (central.some(x => cpLower.includes(x))) {
        targetRegionName = 'Miền Trung & Tây Nguyên';
        targetHubs = ['Huế', 'Đà Nẵng'];
      } else if (south.some(x => cpLower.includes(x))) {
        targetRegionName = 'Miền Nam';
        targetHubs = ['TP. Hồ Chí Minh', 'Cần Thơ'];
      } else if (north.some(x => cpLower.includes(x))) {
        targetRegionName = 'Miền Bắc';
        targetHubs = ['Hà Nội'];
      } else {
        targetRegionName = 'Toàn quốc';
        targetHubs = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Huế'];
      }
    } else {
      targetRegionName = 'Toàn quốc';
      targetHubs = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Huế'];
    }

    // 2. Xác định ngành mục tiêu / kết quả đánh giá nổi bật
    const queriedCareer = matchCareerFromQuery(s);
    const targetMajorName = queriedCareer || (c.top && c.top.name) || (c.injected && c.injected.goals && c.injected.goals.dreamMajor) || 'Công nghệ thông tin & Lập trình phần mềm';

    // 3. Lọc nghiêm ngặt 3 bước: Ngành thực tế -> Tổ hợp -> Điểm chuẩn (KHÔNG ghép bừa trường khác ngành)
    const userScore = c.effectiveComboScore;
    const strictRes = (typeof window !== 'undefined' && typeof window.filterSchoolsForCareerStrict === 'function')
      ? window.filterSchoolsForCareerStrict({
        careerName: targetMajorName,
        comboCode: c.admissionCombo || '',
        userScore: userScore,
        province: targetProvince,
        schools: c.schools || []
      })
      : { schools: [], emptyReason: '' };

    if (!strictRes.schools || strictRes.schools.length === 0) {
      return `⚠️ **${strictRes.emptyReason || `Chưa có trường đào tạo ngành ${targetMajorName} khớp với tổ hợp/khu vực bạn chọn.`}**\n\n` +
        `💡 *Hệ thống chỉ gợi ý các trường thực sự có đào tạo ngành này để tránh sai lệch nguyện vọng. Bạn có thể kiểm tra lại tổ hợp môn xét tuyển hoặc mở rộng phạm vi toàn quốc nhé!*`;
    }

    const topSchools = strictRes.schools.slice(0, 3).map(sch => ({
      ...sch,
      matchedMajor: getChatbotMajorName((sch.matchedMajors && sch.matchedMajors[0]) || (sch.majors && sch.majors[0])) || targetMajorName
    }));

    // Nhánh 'in-nuoc' TUYỆT ĐỐI không tự lan sang du học
    const abroadSection = (c.studyPath === 'du-hoc')
      ? (() => {
        const { list } = selectIntlSchoolsForProfile(c, s);
        const gTarget = list && list[0];
        if (!gTarget) return '';
        const gEval = evaluateStudyAbroadCandidate(gTarget, c);
        return `\n\n✈️ **Gợi ý Quốc tế (${gTarget.country}):** **${gTarget.name}** (${gTarget.tuition}) → ${gEval.statusBadge}.`;
      })()
      : '';

    const comboTag = c.admissionCombo ? ` (${c.admissionCombo})` : '';
    const scoreHdr = userScore != null
      ? `• 📊 **Hồ sơ đang đối chiếu:** Tổ hợp${comboTag} **${userScore}đ**${c.gpaHocBa != null ? ` · Học bạ **${c.gpaHocBa}/10**` : ''}${c.mbti4 ? ` · MBTI **${c.mbti4}**` : ''}\n`
      : (c.gpaHocBa != null ? `• 📊 **Học bạ / GPA:** **${c.gpaHocBa}/10**${c.mbti4 ? ` · MBTI **${c.mbti4}**` : ''}\n` : '');

    if (topSchools.length > 0) {
      let list = topSchools.map((sch, i) => {
        const fit = evaluateSchoolFitStatus(sch, userScore);
        const fitBadge = fit ? ` — ${fit.label}` : '';
        return `**${i + 1}. ${sch.name}**${fitBadge}\n` +
          `• 📍 ${sch.province || 'Toàn quốc'} · 🎓 Thế mạnh: **${sch.matchedMajor}**\n` +
          `${benchLine(sch)} · 💵 ${sch.tuitionRange || sch.tuitionNote || 'Theo đề án'}`;
      }).join('\n\n');

      return `🏫 **Gợi ý & Đối chiếu trường phù hợp (${targetMajorName}):**\n` +
        `• 📍 **Khu vực ưu tiên:** **${targetProvince || targetRegionName || 'Toàn quốc'}**\n` +
        scoreHdr + `\n` +
        `${list}` +
        abroadSection + `\n\n` +
        `💬 Bạn ưu tiên chọn trường nhóm **Vừa sức** hay muốn đặt mục tiêu nhóm **Mơ ước**?`;
    }

    const tierInfo = getCareerSchoolTiers(targetMajorName);
    const rangeInfo = CAREER_BENCHMARK_RANGES[targetMajorName];
    let tierAssessment = '';
    if (userScore != null && rangeInfo) {
      if (userScore >= rangeInfo.top) tierAssessment = `🛡️ Điểm **${userScore}đ** của bạn **Vừa sức Top đầu** & **An toàn** nhóm vừa.`;
      else if (userScore >= rangeInfo.mid - 0.5) tierAssessment = `✅ Điểm **${userScore}đ** của bạn **Vừa sức** nhóm ${rangeInfo.midNames}; Top đầu cần cố thêm **+${Math.max(0.5, Number((rangeInfo.top - userScore).toFixed(1)))}đ**.`;
      else tierAssessment = `🔥 Với **${userScore}đ**, bạn **An toàn** nhóm ${rangeInfo.safeNames}; để vào ${rangeInfo.midNames} cần cố thêm **+${Number((rangeInfo.mid - userScore).toFixed(1))}đ**.`;
    }

    return `🏫 **Phân tầng chọn trường ngành ${targetMajorName}:**\n` +
      scoreHdr +
      (tierAssessment ? `• ${tierAssessment}\n` : '') +
      `• 🌟 **Mơ ước / Top đầu:** ${tierInfo.top}\n` +
      `• ✅ **Vừa sức:** ${tierInfo.mid}\n` +
      `• 🛡️ **An toàn:** ${tierInfo.safe}` +
      abroadSection + `\n\n` +
      `💬 Bạn muốn xem chi tiết điểm chuẩn của trường cụ thể nào trong danh sách trên?`;
  }

  // 17.2. Tên trường cụ thể
  if (/bách khoa|kinh tế quốc dân|ngoại thương|y hà nội|sư phạm hà nội|kinh tế tp|đại học quốc gia|y dược|đà nẵng|đại học huế|cần thơ/.test(s)) {
    recordTopic('school');
    const matched = (c.schools || []).find(sch => {
      const nameStr = String(sch.name || '');
      return s.includes(nameStr.toLowerCase()) ||
        (s.includes('bách khoa') && nameStr.includes('Bách khoa')) ||
        (s.includes('kinh tế quốc dân') && nameStr.includes('Kinh tế Quốc dân')) ||
        (s.includes('ngoại thương') && nameStr.includes('Ngoại thương')) ||
        (s.includes('y hà nội') && nameStr.includes('Y Hà Nội')) ||
        (s.includes('cần thơ') && nameStr.includes('Cần Thơ')) ||
        (s.includes('huế') && nameStr.includes('Huế'));
    });

    if (matched) {
      const mMajors = Array.isArray(matched.majors) ? matched.majors.map(getChatbotMajorName).filter(Boolean) : [];
      const fit = evaluateSchoolFitStatus(matched, c.effectiveComboScore);
      const fitStr = fit ? ` · Đối chiếu (${c.effectiveComboScore}đ): ${fit.label}` : '';
      return `🏫 **Thông tin về ${matched.name}:**\n\n` +
        `• **Địa điểm:** ${matched.province || matched.city || 'Việt Nam'}${fitStr}\n` +
        `• **Ngành thế mạnh:** ${mMajors.length ? mMajors.join(', ') : 'Đa ngành theo đề án'}\n` +
        `• **Học phí:** ${matched.tuitionRange || matched.tuitionNote || 'Theo đề án tuyển sinh'}\n` +
        benchLine(matched) + `\n` +
        `• **Website:** ${matched.website || 'Đang cập nhật'}\n\n` +
        `💬 Điểm tổ hợp dự kiến của bạn hiện đạt bao nhiêu để mình chốt phương án xét tuyển an toàn?`;
    }
  }

  // 18. HỎI VỀ TỪNG NGÀNH CỤ THỂ HOẶC TƯ VẤN CHUYÊN SÂU 5 KHỐI TRỰC QUAN
  const matchedCareer = matchCareerFromQuery(s);
  if (matchedCareer) {
    recordTopic('career');
    chatState.lastConsultedCareer = matchedCareer;
    return generateCareerConsultation5Blocks(matchedCareer);
  }

  // 19. ĐIỂM SỐ & MÔN HỌC
  const subjectQuery = s.match(/(môn|điểm)?\s*(toán|vật lý|vật lí|lý|lí|hóa học|hóa|sinh học|sinh|tin học|tin|ngữ văn|văn|tiếng anh|anh|lịch sử|sử|địa lý|địa|gdkt&pl|công nghệ công nghiệp|công nghệ nông nghiệp|công nghiệp|nông nghiệp|công nghệ)/);
  if (subjectQuery && (/điểm|sao|thế nào|ổn không|học gì/.test(s) || s.length < 35)) {
    recordTopic('subject');
    const subNameMap = {
      'công nghệ công nghiệp': 'Công nghệ công nghiệp',
      'công nghệ nông nghiệp': 'Công nghệ nông nghiệp',
      'công nghiệp': 'Công nghệ công nghiệp',
      'nông nghiệp': 'Công nghệ nông nghiệp',
      'công nghệ': 'Công nghệ công nghiệp',
      'toán': 'Toán', 'vật lý': 'Vật lý', 'vật lí': 'Vật lý', 'lý': 'Vật lý', 'lí': 'Vật lý',
      'hóa học': 'Hóa học', 'hóa': 'Hóa học', 'sinh học': 'Sinh học', 'sinh': 'Sinh học',
      'tin học': 'Tin học', 'tin': 'Tin học', 'ngữ văn': 'Ngữ văn', 'văn': 'Ngữ văn',
      'tiếng anh': 'Tiếng Anh', 'anh': 'Tiếng Anh', 'lịch sử': 'Lịch sử', 'sử': 'Lịch sử',
      'địa lý': 'Địa lý', 'địa': 'Địa lý', 'gdkt&pl': 'GDKT&PL', 'giáo dục công dân': 'GDKT&PL', 'gdcd': 'GDKT&PL'
    };
    const foundKey = Object.keys(subNameMap).find(k => s.includes(k));
    if (foundKey) {
      const realName = subNameMap[foundKey];
      const val = c.scores[realName];
      if (val != null) {
        let assessment = val >= 8.0 ? 'rất tốt, là thế mạnh vượt trội của bạn' : (val >= 6.5 ? 'ở mức khá, có nhiều tiềm năng bứt phá' : 'cần dành thêm thời gian luyện tập');
        return `📊 **Môn ${realName} của bạn hiện tại là ${val}/10 điểm:**\n` +
          `• Nhận xét: Mức điểm này ${assessment}.\n` +
          `• Môn ${realName} là môn trụ cột trong rất nhiều tổ hợp xét tuyển đại học. Bạn hãy tiếp tục duy trì và nâng cao môn này nhé!`;
      } else {
        return `Bạn chưa nhập điểm cho môn **${realName}** trong mục Điểm số. Hãy bổ sung để mình phân tích chuẩn xác hơn nhé!`;
      }
    }
  }

  if (/điểm|học bạ|kết quả học tập|thế mạnh|môn nào giỏi/.test(s)) {
    recordTopic('score');
    if (c.avg == null) {
      return 'Bạn chưa nhập điểm môn nào. Hãy vào mục **Điểm số** trên thanh menu và nhập các môn bạn đang học để mình đưa ra phân tích chính xác nhất nhé!';
    }
    let bestStr = c.bestSubjects.length
      ? c.bestSubjects.map(([sub, score]) => `**${sub}** (${score}đ)`).join(', ')
      : 'chưa xác định';

    return `📊 **Phân tích kết quả học tập:**\n\n` +
      `• Số môn đã nhập: **${c.p.scoreCount} môn**\n` +
      `• Điểm trung bình: **${c.avg}/10**\n` +
      `• Môn thế mạnh nổi bật: ${bestStr}\n\n` +
      `Với phổ điểm này, bạn đang có lợi thế ở các tổ hợp xét tuyển có môn ${c.bestSubjects[0] ? c.bestSubjects[0][0] : 'chính'}. Bạn có muốn mình tư vấn tổ hợp khối thi đại học phù hợp nhất không?`;
  }

  // 20. TÍNH CÁCH / MBTI (GIẢI MÃ 2 ĐIỂM MẠNH, % 4 TRỤC & MÔI TRƯỜNG DỄ CHÁN NẢN)
  if (/tính cách|mbti|nhóm tính cách|xu hướng tính cách|con người em|bản thân em/.test(s)) {
    recordTopic('personality');
    if (c.mbti4) {
      const focusCareer = matchCareerFromQuery(s) || (c.top && c.top.name) || (c.injected && c.injected.goals && c.injected.goals.dreamMajor) || '';
      const mMatch = evaluateMbtiCareerMatch(c.mbti4, focusCareer, c.mbtiAxes);
      const hollandStr = c.hollandCode ? ` · Holland: **${c.hollandCode}**` : '';
      const axesLine = mMatch && mMatch.axesSummary
        ? `• **Thiên hướng 4 trục (12 câu):** **${mMatch.axesSummary}**\n`
        : `• **Thiên hướng 4 trục:** *Chọn trực tiếp 16 mã (làm 12 câu tại Bước 4 để đo % từng trục)*\n`;
      const strengthsBullets = (mMatch && mMatch.strengths && mMatch.strengths.length > 0)
        ? mMatch.strengths.map((st, idx) => `• **Điểm mạnh ${idx + 1}:** ${st}`).join('\n')
        : `• **Điểm mạnh cốt lõi:** ${c.mbtiDesc || 'Tư duy linh hoạt'}`;
      const boredomLine = mMatch && mMatch.boredomEnv
        ? `\n• ⚠️ **Môi trường dễ gây chán nản:** ${mMatch.boredomEnv}`
        : '';
      const careerAlignLine = focusCareer && mMatch
        ? `\n• 🎯 **Đối chiếu ngành ${focusCareer}:** ${mMatch.fitLabel} — ${mMatch.fitReason} ${mMatch.cautionReason}`
        : '';

      return `🧠 **Giải mã MBTI: ${c.mbti4}${c.mbtiTitle ? ` – ${c.mbtiTitle}` : ''}**${hollandStr}\n` +
        axesLine +
        strengthsBullets +
        boredomLine +
        careerAlignLine + `\n\n` +
        `💬 Bạn muốn mình đối chiếu nhóm **${c.mbti4}** với ngành nào cụ thể để kiểm tra điểm hợp & rủi ro chán nghề?`;
    }

    const mbti = (typeof computeMBTI === 'function') ? computeMBTI(c.p.answers || []) : null;
    if (mbti && MBTI4_REGEX.test(mbti.type)) {
      const details = getMbtiDetails(mbti.type);
      const strengthsStr = (details && details.strengths && details.strengths.length)
        ? `\n• **2 điểm mạnh nổi bật:** ${details.strengths.join(' · ')}` : '';
      const boredomStr = (details && details.boredomEnv)
        ? `\n• ⚠️ **Môi trường dễ gây chán nản:** ${details.boredomEnv}` : '';
      return `🧠 **Kết quả trắc nghiệm tính cách [MBTI] của bạn:**\n` +
        `• **Nhóm tính cách:** **${mbti.type} – ${mbti.title}**\n` +
        `• **Đặc điểm nổi bật:** ${mbti.desc}${strengthsStr}${boredomStr}\n\n` +
        `💬 Bạn muốn mình gợi ý ngành học khớp nhất với nhóm **${mbti.type}** không?`;
    }

    return `🧠 **Xu hướng tính cách của bạn${c.hollandCode ? ` (Holland: ${c.hollandCode})` : ''}:**\n` +
      `• Bạn có xu hướng **${c.p.personality || 'đang hoàn thiện'}**, phù hợp môi trường phát huy thế mạnh ${c.hobbies}.\n\n` +
      `💬 Hãy vào **Bước 4: Tính cách** làm bộ 12 câu tình huống hoặc chọn mã MBTI 4 chữ cái để mình giải mã 2 điểm mạnh & điểm cần tránh nhé!`;
  }

  // 21. SỞ THÍCH
  if (/sở thích|thích gì|đam mê|yêu thích/.test(s)) {
    recordTopic('hobbies');
    return `❤️ **Sở thích hiện tại trong hồ sơ của bạn:**\n\n` +
      `• Lĩnh vực quan tâm: **${c.hobbies}**${c.custom}\n\n` +
      `Sở thích là kim chỉ nam quan trọng nhất giúp bạn không bị chán nản trong 4 năm đại học. Bạn có muốn mình so sánh sở thích này với ngành bạn đang nhắm tới không?`;
  }

  // 22. CÂU TRẢ LỜI LINH HOẠT - TỰ NHIÊN NHƯ AI BÌNH THƯỜNG (KHÔNG DÙNG TEMPLATE RẬP KHUÔN)
  chatState.fallbackIndex++;

  // Nếu câu hỏi có từ khóa liên quan đến "tại sao", "như thế nào", "có nên", "làm gì"
  if (/tại sao|vi sao|như thế nào|thế nào|có nên|phải làm gì|làm sao/.test(s)) {
    return `💡 **Góc nhìn mentor hướng nghiệp thực chiến:**\n\n` +
      `Khi đứng trước quyết định chọn ngành hay chọn trường, nguyên tắc cốt lõi là cân bằng thế kiềng 3 chân:\n` +
      `• **Năng lực học tập:** Điểm các môn xét tuyển có đủ cạnh tranh vào trường mục tiêu không.\n` +
      `• **Sở thích & Kỷ luật:** Có chịu được áp lực đào tạo 4 năm và yêu cầu nghề nghiệp thực tế không.\n` +
      `• **Thị trường lao động:** Cơ hội việc làm và tiềm năng bứt phá thu nhập sau 3–5 năm.\n\n` +
      `💬 **Hỏi nhanh:** Bạn đang phân vân giữa ngành nào với ngành nào, hoặc điểm môn thế mạnh của bạn là gì?`;
  }

  if (s.length < 15) {
    return `Mình đã nghe rõ bạn nói. Bạn đang quan tâm ngành học nào, hay cần đối chiếu điểm chuẩn trường nào? Gõ tên ngành để mình phân tích 5 khối thực chiến ngay nhé! 🚀`;
  }

  const naturalReplies = c.studyPath === 'du-hoc'
    ? [
      `✈️ **Mentor NS AI (Lộ trình Du học) sẵn sàng đồng hành:**\n\n` +
      `• **Tư vấn ngành 5 khối (chuẩn Quốc tế):** Gõ tên bất kỳ ngành nào (*CNTT, AI, Kinh tế, Thiết kế...*).\n` +
      `• **Chọn trường quốc tế & Săn học bổng:** Đối chiếu GPA, IELTS, SAT và ngân sách **USD/năm**.\n` +
      `• **Bài luận & Ngoại khóa:** Gợi ý chiến lược Personal Statement theo từng quốc gia.\n\n` +
      `💬 **Hỏi nhanh:** Bạn đang nhắm quốc gia nào và ngân sách dự kiến khoảng bao nhiêu USD/năm?`,
      `Mình đã ghi nhận câu hỏi theo hồ sơ Du học của bạn. Bạn muốn mình đối chiếu **trường quốc tế**, **chuẩn IELTS/SAT** hay **ngành học 5 khối**? 🚀`
    ]
    : [
      `🎯 **Mentor NS AI luôn sẵn sàng đồng hành cùng bạn:**\n\n` +
      `• **Tư vấn ngành học chuẩn 5 khối:** Gõ tên bất kỳ ngành nào (ví dụ: *CNTT, Kinh tế, Y khoa, Thiết kế đồ họa...*).\n` +
      `• **Đối chiếu điểm chuẩn & Chọn trường:** Gõ tên trường hoặc khu vực bạn muốn học.\n` +
      `• **Tháo gỡ áp lực thi cử:** Chia sẻ về môn bạn đang lo lắng nhất.\n\n` +
      `💬 **Hỏi nhanh:** Điểm thi thử hoặc tổng kết môn thế mạnh của bạn hiện khoảng bao nhiêu để mình gợi ý hướng đi phù hợp nhất?`,
      `Mình đã ghi nhận câu hỏi của bạn. Để mình phân tích sát thực tế nhất, bạn hãy cho mình biết bạn đang nhắm tới ngành học nào, hoặc điểm tổ hợp 3 môn của bạn hiện khoảng mấy phẩy? 🚀`,
      `Mỗi băn khoăn của bạn đều là cơ hội để xác định đúng đường đi. Bạn muốn mình mổ xẻ về cơ hội việc làm, khối xét tuyển, hay gợi ý trường đại học vừa sức điểm số hiện tại?`
    ];

  return naturalReplies[(chatState.fallbackIndex - 1) % naturalReplies.length];
}

// =================== QUẢN LÝ LỊCH SỬ ĐOẠN CHAT (SIDEBAR) ===================

const STORAGE_KEY_SESSIONS = 'ns_chat_sessions';
const STORAGE_KEY_CURRENT = 'ns_current_chat_id';

const DEFAULT_CHAT_SESSIONS = [];

function sanitizeChatSessions(sessions) {
  if (!Array.isArray(sessions)) return [];
  // Lọc sạch toàn bộ các tiêu đề mẫu ví dụ không phải của người dùng thực tế
  const mockKeywords = ['minh mạng', 'lời chào thân thiện', 'thống kê số lượng từ', 'nhớ đồng', 'sinh học 11', 'rút gọn văn bản'];
  return sessions.filter(s => {
    if (!s || !s.title) return false;
    const lower = s.title.toLowerCase();
    return !mockKeywords.some(kw => lower.includes(kw));
  });
}

function getChatSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSIONS);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    const valid = Array.isArray(arr) ? arr : [];
    const cleaned = sanitizeChatSessions(valid);
    if (cleaned.length !== valid.length) {
      saveChatSessions(cleaned);
    }
    return cleaned;
  } catch (e) {
    console.error('Error reading chat sessions:', e);
    return [];
  }
}

function saveChatSessions(sessions) {
  try {
    const cleaned = sanitizeChatSessions(sessions);
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(cleaned));
    if (typeof syncCurrentProfileToAccount === 'function' && typeof getCurrentUser === 'function' && getCurrentUser()) {
      syncCurrentProfileToAccount();
    }
  } catch (e) {
    console.error('Error saving chat sessions:', e);
  }
}

function getCurrentChatId() {
  return localStorage.getItem(STORAGE_KEY_CURRENT) || '';
}

function setCurrentChatId(id) {
  if (id) {
    localStorage.setItem(STORAGE_KEY_CURRENT, id);
  } else {
    localStorage.removeItem(STORAGE_KEY_CURRENT);
  }
  if (typeof syncCurrentProfileToAccount === 'function' && typeof getCurrentUser === 'function' && getCurrentUser()) {
    syncCurrentProfileToAccount();
  }
}

function getStudentGreetingName() {
  let name = '';
  try {
    if (chatState.injectedProfile && chatState.injectedProfile.name) {
      name = chatState.injectedProfile.name;
    }
    if (!name) {
      const rawStudent = localStorage.getItem('ns_student_info');
      if (rawStudent) {
        try {
          const parsed = JSON.parse(rawStudent);
          if (parsed && (parsed.name || parsed.studentName)) name = (parsed.name || parsed.studentName).trim();
        } catch (e) {
          if (typeof rawStudent === 'string' && rawStudent.trim()) name = rawStudent.trim();
        }
      }
    }
    if (!name) {
      const rawProfile = localStorage.getItem('ns_profile');
      if (rawProfile) {
        try {
          const parsed = JSON.parse(rawProfile);
          if (parsed && (parsed.name || parsed.studentName)) name = (parsed.name || parsed.studentName).trim();
        } catch (e) { }
      }
    }
    if (!name) {
      const info = typeof read === 'function' ? read('info') : null;
      if (info && info.name && info.name.trim()) {
        name = info.name.trim();
      }
    }
    if (!name) {
      const rawInfo = localStorage.getItem('ns_info') || localStorage.getItem('info');
      if (rawInfo) {
        const parsed = JSON.parse(rawInfo);
        if (parsed && parsed.name && parsed.name.trim()) name = parsed.name.trim();
      }
    }
    if (!name) {
      const curUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
      if (curUser && typeof curUser === 'string' && curUser.trim()) {
        name = curUser.trim();
      } else if (typeof getCurrentUser !== 'function') {
        const rawUser = localStorage.getItem('ns_current_user');
        if (rawUser) {
          try {
            const parsedUser = JSON.parse(rawUser);
            const candidateName = (parsedUser && typeof parsedUser === 'object')
              ? String(parsedUser.username || '').trim()
              : (typeof parsedUser === 'string' ? parsedUser.trim() : '');
            if (candidateName && candidateName !== 'Khách') {
              name = candidateName;
            }
          } catch (e) {
            if (typeof rawUser === 'string' && rawUser.trim() && rawUser.trim() !== 'Khách') name = rawUser.trim();
          }
        }
      }
    }
  } catch (e) { }
  const cleanName = name ? name.trim() : '';
  return (cleanName && cleanName !== 'bạn' && cleanName !== 'Học sinh' && !/^Học sinh\s+\d+$/i.test(cleanName)) ? cleanName : 'bạn';
}

function getInitialGreetingMessage() {
  const profile = loadInjectedUserProfile();
  chatState.injectedProfile = profile;

  if (!profile || !profile.hasProfile) {
    const sName = getStudentGreetingName();
    const salutation = (sName && sName !== 'bạn' && sName !== 'Học sinh') ? `Chào ${sName}!` : 'Chào bạn!';
    return `${salutation} Mình là **NS AI** — mentor hướng nghiệp.\nGõ tên ngành hoặc bấm 🎙️ **Micro** để xem 5 khối!`;
  }

  const name = (profile.name && profile.name !== 'bạn' && profile.name !== 'Học sinh')
    ? profile.name
    : getStudentGreetingName();
  const salutation = (name && name !== 'bạn' && name !== 'Học sinh') ? `Chào **${name}**!` : 'Chào bạn!';

  const path = (profile.goalMode || profile.studyPath) === 'du-hoc' ? 'du-hoc' : 'in-nuoc';
  let summary = '';
  if (path === 'du-hoc') {
    const ctry = (profile.abroadCountry || (profile.goals && (profile.goals.abroadCountry || profile.goals.studyAbroadCountry))) || '';
    const ctryText = ctry ? ` · ${ctry}` : '';
    const metrics = [];
    if (profile.gpaThpt != null) metrics.push(`GPA **${profile.gpaThpt}**`);
    if (profile.ielts != null) metrics.push(`IELTS **${profile.ielts}**`);
    if (profile.sat != null) metrics.push(`SAT **${profile.sat}**`);
    if (profile.goals && profile.goals.budgetLabel) metrics.push(`Ngân sách **${profile.goals.budgetLabel}**`);
    summary = `\n✈️ **Đi du học${ctryText}**${metrics.length ? ` · ${metrics.join(' · ')}` : ''}.`;
  } else {
    const scoreVal = profile.expectedComboScore != null
      ? profile.expectedComboScore
      : (profile.bestCombo ? profile.bestCombo.score : null);
    const comboCode = profile.targetCombo || profile.admissionCombo || (profile.bestCombo ? profile.bestCombo.code : '');
    const metricBits = [];
    if (comboCode && scoreVal != null) metricBits.push(`Khối **${comboCode}** (**${scoreVal}đ**)`);
    else if (comboCode) metricBits.push(`Khối **${comboCode}**`);
    else if (scoreVal != null) metricBits.push(`Tổ hợp: **${scoreVal}đ**`);
    if (profile.gpaHocBa != null) metricBits.push(`GPA **${profile.gpaHocBa}/10**`);
    if (profile.topCareer) {
      const shortCareer = String(profile.topCareer).split(/[&\/]/)[0].trim();
      metricBits.unshift(`Hợp nhất **${shortCareer}**`);
    }
    summary = `\n🏠 **Học trong nước**${metricBits.length ? ` · ${metricBits.join(' · ')}` : ''}.`;
  }

  return `${salutation} Mình là **NS AI** — mentor hướng nghiệp.${summary}\nGõ tên ngành hoặc bấm 🎙️ **Micro** để xem 5 khối!`;
}

function initChatHistory() {
  // Dọn sạch hoàn toàn các dữ liệu mẫu ví dụ cũ trong trình duyệt
  if (!localStorage.getItem('ns_chat_empty_init_v6')) {
    let oldSessions = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SESSIONS);
      if (raw) oldSessions = JSON.parse(raw);
    } catch (e) { }
    const cleaned = sanitizeChatSessions(oldSessions);
    saveChatSessions(cleaned);
    localStorage.setItem('ns_chat_empty_init_v6', 'true');
  }

  let sessions = getChatSessions();
  let currentId = getCurrentChatId();
  let currentSession = sessions.find(s => s.id === currentId);

  renderSidebarUserProfile();
  renderSidebarConversations();

  if (currentSession) {
    loadSessionMessages(currentSession);
  } else {
    const badge = document.getElementById('activeChatBadge');
    if (badge) {
      badge.textContent = 'Đoạn chat mới';
      badge.title = 'Đoạn chat mới';
    }
    const box = document.getElementById('messages');
    if (box) {
      box.innerHTML = `<div class="msg bot">${formatMsg(getInitialGreetingMessage())}<div class="msg-tools"><button type="button" class="btn-read-msg" title="Đọc bằng giọng nói" onclick="speakMessage(this)">🔊 Nghe đọc</button></div></div>`;
    }
  }
}

function loadSessionMessages(session) {
  if (!session) return;
  const box = document.getElementById('messages');
  if (!box) return;

  box.innerHTML = '';
  const msgs = session.messages || [];

  if (msgs.length === 0) {
    addMsg(getInitialGreetingMessage(), 'bot');
  } else if (msgs.length === 1 && msgs[0].who === 'bot' && (msgs[0].text.includes('Chào bạn!') || msgs[0].text.includes('Mình là **NS AI**') || msgs[0].text.includes('Mình là NS AI'))) {
    // Nếu phiên chat chỉ có duy nhất 1 câu chào ban đầu, cập nhật theo hồ sơ người dùng mới nhất!
    const proactiveGreeting = getInitialGreetingMessage();
    msgs[0].text = proactiveGreeting;
    addMsg(proactiveGreeting, 'bot');
  } else {
    msgs.forEach((m) => {
      addMsg(m.text, m.who);
    });
  }

  const badge = document.getElementById('activeChatBadge');
  if (badge) {
    badge.textContent = session.title || 'Đoạn chat';
    badge.title = session.title || 'Đoạn chat';
  }

  if (typeof updateChatStartedState === 'function') {
    updateChatStartedState();
  }
}

function renameChatSession(id, currentTitle) {
  const newTitle = prompt('Nhập tên mới cho cuộc trò chuyện:', currentTitle || '');
  if (newTitle === null) return;
  const trimmed = newTitle.trim();
  if (!trimmed) return;

  let sessions = getChatSessions();
  const session = sessions.find(s => s.id === id);
  if (session) {
    session.title = trimmed.length > 32 ? trimmed.slice(0, 32) + '...' : trimmed;
    session.updatedAt = new Date().toISOString();
    saveChatSessions(sessions);
    renderSidebarConversations();

    const currentId = getCurrentChatId();
    if (currentId === id) {
      const badge = document.getElementById('activeChatBadge');
      if (badge) {
        badge.textContent = session.title;
        badge.title = session.title;
      }
    }
  }
}

function renderSidebarConversations(filterText = '') {
  const container = document.getElementById('conversationList');
  if (!container) return;

  const sessions = getChatSessions();
  const currentId = getCurrentChatId();
  const filter = (filterText || '').trim().toLowerCase();

  const filtered = filter
    ? sessions.filter(s => (s.title || '').toLowerCase().includes(filter))
    : sessions;

  if (filtered.length === 0) {
    if (filter) {
      container.innerHTML = '<div class="conversation-empty" style="padding: 24px 10px; text-align: center; color: #64748b; font-size: 14.5px; font-family: \'Times New Roman\', Times, serif;">Không tìm thấy đoạn chat nào.</div>';
    } else {
      container.innerHTML = '<div class="conversation-empty" style="padding: 28px 12px; text-align: center; color: #64748b; font-size: 14.5px; line-height: 1.55; font-family: \'Times New Roman\', Times, serif;">Chưa có đoạn chat nào.<br><span style="font-size: 13.5px; color: #475569;">Gửi câu hỏi để bắt đầu lưu lịch sử!</span></div>';
    }
    return;
  }

  container.innerHTML = '';
  filtered.forEach(session => {
    const item = document.createElement('div');
    item.className = 'conversation-item' + (session.id === currentId ? ' active' : '');
    item.title = session.title + ' (Bấm để mở, nhấp đúp để đổi tên)';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'conversation-title-text';
    titleSpan.textContent = session.title;
    titleSpan.ondblclick = (e) => {
      e.stopPropagation();
      renameChatSession(session.id, session.title);
    };

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'conversation-actions';
    actionsDiv.style.display = 'flex';
    actionsDiv.style.alignItems = 'center';
    actionsDiv.style.gap = '2px';

    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'btn-rename-conv';
    renameBtn.title = 'Đổi tên đoạn chat';
    renameBtn.innerHTML = '✏️';
    renameBtn.onclick = (e) => {
      e.stopPropagation();
      renameChatSession(session.id, session.title);
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-delete-conv';
    delBtn.title = 'Xóa cuộc trò chuyện';
    delBtn.innerHTML = '🗑️';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      deleteChatSession(session.id);
    };

    actionsDiv.appendChild(renameBtn);
    actionsDiv.appendChild(delBtn);

    item.appendChild(titleSpan);
    item.appendChild(actionsDiv);

    item.onclick = () => {
      switchChatSession(session.id);
    };

    container.appendChild(item);
  });
}

function switchChatSession(id) {
  const sessions = getChatSessions();
  const target = sessions.find(s => s.id === id);
  if (!target) return;

  setCurrentChatId(id);
  renderSidebarConversations();
  loadSessionMessages(target);
  toggleSidebarMobile(false);
}

function createNewChatSession() {
  const sessions = getChatSessions();
  const newId = 'conv_' + Date.now();
  const newSession = {
    id: newId,
    title: 'Đoạn chat mới',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [
      {
        who: 'bot',
        text: getInitialGreetingMessage()
      }
    ]
  };

  sessions.unshift(newSession);
  saveChatSessions(sessions);
  setCurrentChatId(newId);

  renderSidebarConversations();
  loadSessionMessages(newSession);
  if (typeof updateChatStartedState === 'function') {
    updateChatStartedState();
  }
  if (typeof toggleQuickPrompts === 'function') {
    toggleQuickPrompts(false);
  }

  const inputEl = document.getElementById('input');
  if (inputEl) {
    inputEl.focus();
  }

  toggleSidebarMobile(false);
}

function deleteChatSession(id) {
  let sessions = getChatSessions();
  const target = sessions.find(s => s.id === id);
  const targetTitle = target ? target.title : 'cuộc trò chuyện này';

  if (!confirm(`Bạn có chắc chắn muốn xóa "${targetTitle}" khỏi danh sách lưu?`)) {
    return;
  }

  sessions = sessions.filter(s => s.id !== id);
  saveChatSessions(sessions);

  const currentId = getCurrentChatId();
  if (currentId === id) {
    if (sessions.length > 0) {
      setCurrentChatId(sessions[0].id);
      loadSessionMessages(sessions[0]);
    } else {
      setCurrentChatId('');
      const badge = document.getElementById('activeChatBadge');
      if (badge) {
        badge.textContent = 'Đoạn chat mới';
        badge.title = 'Đoạn chat mới';
      }
      const box = document.getElementById('messages');
      if (box) {
        box.innerHTML = `<div class="msg bot">${formatMsg(getInitialGreetingMessage())}<div class="msg-tools"><button type="button" class="btn-read-msg" title="Đọc bằng giọng nói" onclick="speakMessage(this)">🔊 Nghe đọc</button></div></div>`;
      }
    }
  }

  renderSidebarConversations();
  if (typeof updateChatStartedState === 'function') {
    updateChatStartedState();
  }
}

function renderSidebarUserProfile() {
  const avatarEl = document.getElementById('sidebarUserAvatar');
  const nameEl = document.getElementById('sidebarUserName');
  const subtextEl = document.getElementById('sidebarUserSubtext');
  const authEl = document.getElementById('sidebarFooterAuth');
  const gearEl = document.getElementById('sidebarGearBtn') || document.querySelector('.sidebar-gear-btn');

  const loggedUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
  const isLogged = Boolean(loggedUser && typeof loggedUser === 'string' && loggedUser.trim());

  if (isLogged) {
    const cleanUser = loggedUser.trim();
    if (nameEl) nameEl.textContent = cleanUser;
    if (avatarEl) avatarEl.textContent = cleanUser.charAt(0).toUpperCase() || '👤';
    if (subtextEl) {
      subtextEl.textContent = 'Đã đăng nhập';
      subtextEl.title = 'Tài khoản đã đăng nhập';
    }
    if (gearEl) gearEl.title = 'Cài đặt & Quản lý tài khoản';
    if (authEl) {
      authEl.innerHTML =
        `<a href="dangnhap.html" class="sidebar-auth-btn account" title="Quản lý tài khoản">👤 Tài khoản</a>` +
        `<button type="button" class="sidebar-auth-btn logout" onclick="if(typeof logoutUser==='function') logoutUser();" title="Đăng xuất tài khoản">🚪 Đăng xuất</button>`;
    }
  } else {
    if (nameEl) nameEl.textContent = 'Chưa đăng nhập';
    if (avatarEl) avatarEl.textContent = '👤';
    if (subtextEl) {
      subtextEl.textContent = 'Yêu cầu đăng nhập';
      subtextEl.title = 'Yêu cầu đăng nhập';
    }
    if (gearEl) gearEl.title = 'Đăng nhập / Đăng ký tài khoản';
    if (authEl) {
      authEl.innerHTML =
        `<a href="dangnhap.html?tab=login" class="sidebar-auth-btn login" title="Đăng nhập tài khoản">🔑 Đăng nhập</a>` +
        `<a href="dangnhap.html?tab=register" class="sidebar-auth-btn register" title="Đăng ký tài khoản mới">✨ Đăng ký</a>`;
    }
  }
}

if (typeof window !== 'undefined') {
  window.renderSidebarUserProfile = renderSidebarUserProfile;
}

function toggleSidebarFilter() {
  const searchBox = document.getElementById('sidebarSearchBox');
  const filterBtn = document.getElementById('sidebarFilterBtn');
  const searchInput = document.getElementById('sidebarSearchInput');
  if (!searchBox) return;

  const isHidden = searchBox.style.display === 'none';
  searchBox.style.display = isHidden ? 'block' : 'none';
  if (filterBtn) {
    filterBtn.classList.toggle('active', isHidden);
  }

  if (isHidden && searchInput) {
    searchInput.focus();
  } else if (!isHidden && searchInput) {
    searchInput.value = '';
    renderSidebarConversations('');
  }
}

function handleSearchConversations(val) {
  renderSidebarConversations(val);
}

const SIDEBAR_COLLAPSED_KEY = 'ns_chat_sidebar_collapsed';

function toggleSidebar(forceState) {
  const sidebar = document.getElementById('chatSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const layoutWrapper = document.querySelector('.chat-layout-wrapper');
  if (!sidebar) return;

  const isMobile = window.innerWidth <= 900;

  if (isMobile) {
    // 1. Mobile / Tablet (<= 900px): Trượt từ cạnh trái với backdrop
    const shouldOpen = (typeof forceState === 'boolean')
      ? forceState
      : !sidebar.classList.contains('open');

    sidebar.classList.toggle('open', shouldOpen);
    if (backdrop) {
      backdrop.classList.toggle('active', shouldOpen);
    }
  } else {
    // 2. Desktop (> 900px): Thu gọn / Mở rộng thanh bên về width 0
    let shouldCollapse;
    if (typeof forceState === 'boolean') {
      shouldCollapse = forceState;
    } else {
      shouldCollapse = !sidebar.classList.contains('collapsed');
    }

    sidebar.classList.toggle('collapsed', shouldCollapse);
    if (layoutWrapper) {
      layoutWrapper.classList.toggle('sidebar-collapsed', shouldCollapse);
    }

    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, shouldCollapse ? 'true' : 'false');
    } catch (e) { }

    const toggleBtns = document.querySelectorAll('.btn-toggle-sidebar');
    toggleBtns.forEach(btn => {
      btn.title = shouldCollapse ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên';
    });
  }
}

// Giữ hàm alias tương thích ngược 100%
function toggleSidebarMobile(forceState) {
  if (window.innerWidth <= 900) {
    toggleSidebar(forceState);
  }
}
window.toggleSidebarMobile = toggleSidebarMobile;
window.toggleSidebar = toggleSidebar;

function initSidebarState() {
  if (window.innerWidth > 900) {
    try {
      const isCollapsed = localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
      if (isCollapsed) {
        const sidebar = document.getElementById('chatSidebar');
        const layoutWrapper = document.querySelector('.chat-layout-wrapper');
        if (sidebar) sidebar.classList.add('collapsed');
        if (layoutWrapper) layoutWrapper.classList.add('sidebar-collapsed');

        const toggleBtns = document.querySelectorAll('.btn-toggle-sidebar');
        toggleBtns.forEach(btn => {
          btn.title = 'Mở rộng thanh bên';
        });
      }
    } catch (e) { }
  }
}

function saveMessageToCurrentSession(who, text) {
  let sessions = getChatSessions();
  let currentId = getCurrentChatId();
  let session = sessions.find(s => s.id === currentId);

  // Nếu chưa có phiên chat nào trong lịch sử, tự động tạo mới khi người dùng gửi tin
  if (!session) {
    currentId = 'conv_' + Date.now();
    setCurrentChatId(currentId);
    session = {
      id: currentId,
      title: 'Đoạn chat mới',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: []
    };
    sessions.unshift(session);
  }

  if (!session.messages) session.messages = [];
  session.messages.push({
    who: who,
    text: text,
    time: new Date().toISOString()
  });

  // Tự động đặt tiêu đề theo câu hỏi đầu tiên của người dùng nếu là đoạn chat mới
  if (who === 'user' && (!session.title || session.title === 'Đoạn chat mới')) {
    const cleanTitle = text.replace(/[\r\n]+/g, ' ').trim();
    session.title = cleanTitle.length > 28 ? cleanTitle.slice(0, 28) + '...' : cleanTitle;
    const badge = document.getElementById('activeChatBadge');
    if (badge) {
      badge.textContent = session.title;
      badge.title = session.title;
    }
  }

  session.updatedAt = new Date().toISOString();
  saveChatSessions(sessions);
  renderSidebarConversations();
}

// =================== HIỆU ỨNG SUY NGHĨ & XỬ LÝ GỬI TIN NHẮN ===================

function showThinkingIndicator() {
  removeThinkingIndicator();
  const box = document.getElementById('messages');
  if (!box) return;

  const d = document.createElement('div');
  d.className = 'msg bot msg-thinking';
  d.id = 'thinkingIndicator';
  d.innerHTML = `
    <div class="thinking-dots">
      <span></span><span></span><span></span>
    </div>
    <span style="font-size: 14.5px; color: #a78bfa; margin-left: 8px; font-weight: 500; font-family: 'Times New Roman', Times, serif;">
      NS AI đang suy nghĩ...
    </span>
  `;
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
  if (typeof updateChatStartedState === 'function') {
    updateChatStartedState();
  }
}

// =========================================================================
// UI HELPERS: CHAT STARTED STATE & CONTEXT PROFILE BADGE
// =========================================================================

function getCurrentChatSession() {
  const sessions = getChatSessions();
  const currentId = getCurrentChatId();
  return sessions.find(s => s.id === currentId) || null;
}

// =========================================================================
// QUICK PROMPTS TAB NAVIGATION & COLLAPSIBLE CONTROLS
// =========================================================================

function switchQuickPromptTab(tabIndex) {
  const container = document.getElementById('quickGroups') || document.querySelector('.quick-groups');
  if (!container) return;

  const tabs = container.querySelectorAll('.quick-tab-btn');
  const panels = container.querySelectorAll('.quick-tab-panel');

  const idx = parseInt(tabIndex, 10);
  if (isNaN(idx)) return;

  tabs.forEach((tab, i) => {
    const isActive = i === idx;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  panels.forEach((panel, i) => {
    const isActive = i === idx;
    panel.classList.toggle('active', isActive);
    if (isActive) {
      panel.scrollLeft = 0;
    }
  });

  // Nếu đang thu gọn mà người dùng click chọn tab, mở rộng thanh gợi ý ra
  if (container.classList.contains('collapsed')) {
    toggleQuickPrompts(false);
  }
}

function toggleQuickPrompts(forceCollapse) {
  const container = document.getElementById('quickGroups') || document.querySelector('.quick-groups');
  if (!container) return;

  const shouldCollapse = (typeof forceCollapse === 'boolean')
    ? forceCollapse
    : !container.classList.contains('collapsed');

  container.classList.toggle('collapsed', shouldCollapse);

  const iconEl = document.getElementById('quickToggleIcon');
  const toggleBtn = document.getElementById('btnToggleQuick');
  const toggleText = container.querySelector('.quick-toggle-text');

  if (iconEl) {
    iconEl.textContent = shouldCollapse ? '▴' : '▾';
  }

  if (toggleBtn) {
    toggleBtn.title = shouldCollapse ? 'Mở gợi ý nhanh' : 'Thu gọn gợi ý nhanh';
  }

  if (toggleText) {
    toggleText.textContent = shouldCollapse ? '💡 Gợi ý nhanh' : 'Gợi ý nhanh';
  }
}

window.switchQuickPromptTab = switchQuickPromptTab;
window.toggleQuickPrompts = toggleQuickPrompts;

function updateChatStartedState() {
  const panel = document.querySelector('.chat-main-panel');
  const pageWrapper = document.querySelector('.chat-page-wrapper');
  const box = document.getElementById('messages');
  if (!box) return;

  const hasUserMsg = box.querySelectorAll('.msg.user').length > 0;

  if (panel) {
    panel.classList.toggle('chat-started', hasUserMsg);
  }
  if (pageWrapper) {
    pageWrapper.classList.toggle('chat-started', hasUserMsg);
  }

  // Tự động thu gọn thanh gợi ý nhanh khi đã có tin nhắn trao đổi
  if (typeof toggleQuickPrompts === 'function') {
    toggleQuickPrompts(hasUserMsg);
  }
}

const QUICK_PANEL2_BY_PATH = {
  'in-nuoc': {
    tabHtml: '<i data-lucide="landmark"></i> Tuyển sinh &amp; Điểm chuẩn',
    items: [
      { label: 'Điểm chuẩn ĐH ở Huế', query: 'Tra cứu điểm chuẩn đại học ở Huế' },
      { label: 'Tìm trường ĐH phù hợp', query: 'Tìm trường phù hợp với em.' },
      { label: 'Tổ hợp môn GDPT 2018', query: 'Ngành này nên theo tổ hợp gì?' },
      { label: 'Học bạ & ĐGNL', query: 'Tư vấn xét học bạ, ĐGNL và quy đổi IELTS trong nước' },
      { label: 'Tài liệu & Đề thi', query: 'Bạn có tài liệu học tập và đề thi có giải chi tiết không?' }
    ]
  },
  'du-hoc': {
    tabHtml: '<i data-lucide="globe"></i> Tuyển sinh Quốc tế',
    items: [
      { label: 'Ngành hợp để du học', query: 'Ngành nào phù hợp để đi du học với hồ sơ của em?' },
      { label: 'Tìm trường & Học bổng', query: 'Tìm trường quốc tế và cơ hội săn học bổng phù hợp với hồ sơ của em' },
      { label: 'Chuẩn IELTS / SAT', query: 'Chuẩn IELTS, SAT và GPA du học cần đạt bao nhiêu?' },
      { label: 'Ngân sách & Học phí', query: 'So sánh học phí quốc tế theo ngân sách năm của gia đình em' },
      { label: 'Chương trình QT tại VN', query: 'Tư vấn các chương trình quốc tế tại Việt Nam như RMIT, VinUni, BUV, Fulbright' }
    ]
  }
};

function updateQuickPromptsByStudyPath(studyPath) {
  const path = studyPath === 'du-hoc' ? 'du-hoc' : 'in-nuoc';
  const cfg = QUICK_PANEL2_BY_PATH[path];
  if (!cfg) return;

  const tabBtn2 = document.querySelector('#quickTabsNav .quick-tab-btn[data-tab="2"]');
  if (tabBtn2) {
    tabBtn2.innerHTML = cfg.tabHtml;
  }

  const panel2 = document.getElementById('quickPanel2');
  if (!panel2) return;
  panel2.innerHTML = '';
  cfg.items.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = item.label;
    btn.onclick = () => quick(item.query);
    panel2.appendChild(btn);
  });
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function updatePersonalProfileUI() {
  const profileEl = document.getElementById('personalProfile');
  const injected = (typeof loadInjectedUserProfile === 'function') ? loadInjectedUserProfile() : null;
  const p = (typeof getProfile === 'function') ? getProfile() : null;
  const analysis = (typeof analyzeCareer === 'function') ? analyzeCareer() : null;
  const topItem = (analysis && analysis.results && analysis.results.length) ? analysis.results[0] : null;

  const studyPath = (injected && (injected.goalMode || injected.studyPath)) ||
    ((typeof window !== 'undefined' && typeof window.getStudyPath === 'function') ? window.getStudyPath(p) : 'in-nuoc');
  updateQuickPromptsByStudyPath(studyPath);

  if (!profileEl) return;

  const hasInjectedData = Boolean(injected && injected.hasProfile);
  const rawPersonality = (p && typeof p.personality === 'string') ? p.personality.trim().toLowerCase() : '';
  const hasRealPersonality = Boolean(rawPersonality && !/(chưa xác định|đang được xác định|chưa rõ)/.test(rawPersonality));
  const hasRawProfileData = Boolean(p && (
    (p.info && ((p.info.name && p.info.name !== 'Học sinh') || p.info.province || p.info.grade)) ||
    (p.scores && Object.keys(p.scores).length > 0) ||
    (p.scoreCount && p.scoreCount > 0) ||
    (p.mbti4 && MBTI4_REGEX.test(p.mbti4)) ||
    hasRealPersonality ||
    (p.goals && (p.goals.dreamMajor || p.goals.gpaThpt || p.goals.expectedComboScore || p.goals.targetCombo || p.goals.admissionCombo))
  ));

  if (!hasInjectedData && !hasRawProfileData) {
    profileEl.style.display = 'none';
    profileEl.innerHTML = '';
    return;
  }

  const parts = [];
  if (studyPath === 'du-hoc') {
    const ctryVal = (injected && (injected.abroadCountry || (injected.goals && (injected.goals.abroadCountry || injected.goals.studyAbroadCountry)))) || '';
    const countrySuffix = ctryVal ? ` · ${escapeProfileHtml(ctryVal)}` : '';
    parts.push(`<span class="profile-path-tag du-hoc"><i data-lucide="plane"></i> Đi du học${countrySuffix}</span>`);
  } else {
    parts.push(`<span class="profile-path-tag in-nuoc"><i data-lucide="home"></i> Học trong nước</span>`);
  }

  const srcName = (injected && injected.name) || (p && p.info && p.info.name) || '';
  if (srcName && srcName !== 'bạn' && srcName !== 'Học sinh') {
    parts.push(`<strong>${escapeProfileHtml(srcName)}</strong>`);
  }

  const mbtiCode = (injected && injected.mbti4) || (p && p.mbti4 && MBTI4_REGEX.test(p.mbti4) ? p.mbti4.toUpperCase() : '');
  if (mbtiCode) {
    parts.push(`MBTI: <strong>${escapeProfileHtml(mbtiCode)}</strong>`);
  }
  if (injected && injected.hollandCode) {
    parts.push(`Holland: <strong>${escapeProfileHtml(injected.hollandCode)}</strong>`);
  }

  if (studyPath === 'du-hoc') {
    if (injected && injected.gpaThpt != null) {
      parts.push(`GPA: <strong>${injected.gpaThpt}</strong>`);
    }
    if (injected && injected.ielts != null) {
      parts.push(`IELTS: <strong>${injected.ielts}</strong>`);
    }
    if (injected && injected.sat != null) {
      parts.push(`SAT: <strong>${injected.sat}</strong>`);
    }
    if (injected && injected.goals && injected.goals.budgetLabel) {
      parts.push(`Ngân sách: <strong>${escapeProfileHtml(injected.goals.budgetLabel)}</strong>`);
    }
  } else {
    const comboScoreVal = (injected && injected.expectedComboScore != null)
      ? injected.expectedComboScore
      : (injected && injected.bestCombo ? injected.bestCombo.score : null);
    const comboCode = (injected && (injected.maToHop || injected.targetCombo || injected.admissionCombo)) || (injected && injected.bestCombo ? injected.bestCombo.code : '');
    const comboDetails = (comboCode && typeof window !== 'undefined' && typeof window.getCombinationDetails === 'function')
      ? window.getCombinationDetails(comboCode)
      : null;
    const comboTooltip = (comboDetails && Array.isArray(comboDetails.subjects) && comboDetails.subjects.length)
      ? comboDetails.subjects.join(', ')
      : '';
    const titleAttr = comboTooltip ? ` title="${escapeProfileHtml(comboTooltip)}"` : '';
    if (comboCode && comboScoreVal != null) {
      parts.push(`<span${titleAttr}>Khối <strong>${escapeProfileHtml(comboCode)}</strong> (<strong>${comboScoreVal}đ</strong>)</span>`);
    } else if (comboCode) {
      parts.push(`<span${titleAttr}>Khối <strong>${escapeProfileHtml(comboCode)}</strong></span>`);
    } else if (comboScoreVal != null) {
      parts.push(`Tổ hợp: <strong>${comboScoreVal}đ</strong>`);
    } else if (injected && injected.scoreCount) {
      parts.push(`${injected.scoreCount} môn`);
    }

    const hocBaVal = (injected && injected.gpaHocBa != null) ? injected.gpaHocBa : (injected ? injected.gpaThpt : null);
    if (hocBaVal != null) {
      parts.push(`GPA: <strong>${hocBaVal}/10</strong>`);
    }
    if (injected && injected.ielts != null) {
      parts.push(`IELTS: <strong>${injected.ielts}</strong>`);
    } else if (injected && injected.langCertNote) {
      parts.push(`Ngoại ngữ: <strong>${escapeProfileHtml(injected.langCertNote)}</strong>`);
    }
  }

  if (topItem) {
    const shortTop = String(topItem.name).split(/[&\/]/)[0].trim();
    parts.push(`Top: <strong>${escapeProfileHtml(shortTop)}</strong>`);
  }

  if (parts.length === 0) {
    profileEl.style.display = 'none';
    profileEl.innerHTML = '';
    return;
  }

  profileEl.style.display = 'flex';
  profileEl.innerHTML = `<span style="font-weight:600;color:#c4b5fd;display:inline-flex;align-items:center;gap:4px;"><i data-lucide="map-pin"></i> Hồ sơ:</span> ` + parts.join(' <span style="opacity:0.45;">·</span> ');
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

// =========================================================================
// GOOGLE GEMINI AI INTEGRATION
// =========================================================================

const GEMINI_CONFIG_KEY = 'ns_gemini_api_key';
const GEMINI_ENABLED_KEY = 'ns_gemini_enabled';
const GEMINI_MODEL_KEY = 'ns_gemini_model';

function getGeminiApiKey() {
  try {
    return localStorage.getItem(GEMINI_CONFIG_KEY) || '';
  } catch (e) {
    return '';
  }
}

function isGeminiEnabled() {
  try {
    return localStorage.getItem(GEMINI_ENABLED_KEY) === 'true' && !!getGeminiApiKey();
  } catch (e) {
    return false;
  }
}

function getGeminiModel() {
  try {
    return localStorage.getItem(GEMINI_MODEL_KEY) || 'gemini-1.5-flash';
  } catch (e) {
    return 'gemini-1.5-flash';
  }
}

function setGeminiConfig(apiKey, enabled, model) {
  try {
    if (apiKey !== undefined) localStorage.setItem(GEMINI_CONFIG_KEY, (apiKey || '').trim());
    if (enabled !== undefined) localStorage.setItem(GEMINI_ENABLED_KEY, enabled ? 'true' : 'false');
    if (model !== undefined) localStorage.setItem(GEMINI_MODEL_KEY, model || 'gemini-1.5-flash');
    updateGeminiButtonUI();
  } catch (e) {
    console.error('Error saving Gemini config:', e);
  }
}

function updateGeminiButtonUI() {
  const btn = document.getElementById('btnGeminiConfig');
  const badge = document.getElementById('geminiStatusBadge');
  const enabled = isGeminiEnabled();

  if (btn) {
    btn.classList.toggle('active-gemini', enabled);
    btn.title = enabled
      ? 'Đang dùng Google Gemini AI (' + getGeminiModel() + '). Bấm để đổi cài đặt'
      : 'Đang dùng AI Cố vấn Cục bộ (Offline). Bấm để kết nối Google Gemini API';
  }
  if (badge) {
    badge.textContent = enabled ? 'Gemini AI' : 'Local AI';
    badge.style.color = enabled ? '#a7f3d0' : '#c084fc';
  }
}

function openGeminiModal() {
  initGeminiModalDOM();
  const backdrop = document.getElementById('geminiModalBackdrop');
  const keyInput = document.getElementById('geminiApiKeyInput');
  const enableToggle = document.getElementById('geminiEnableToggle');
  const modelSelect = document.getElementById('geminiModelSelect');

  if (keyInput) keyInput.value = getGeminiApiKey();
  if (enableToggle) enableToggle.checked = localStorage.getItem(GEMINI_ENABLED_KEY) === 'true';
  if (modelSelect) modelSelect.value = getGeminiModel();

  if (backdrop) {
    backdrop.classList.add('open');
    backdrop.style.display = 'flex';
  }
}

function closeGeminiModal() {
  const backdrop = document.getElementById('geminiModalBackdrop');
  if (backdrop) {
    backdrop.classList.remove('open');
    backdrop.style.display = 'none';
  }
}

function saveGeminiModalSettings() {
  const keyInput = document.getElementById('geminiApiKeyInput');
  const enableToggle = document.getElementById('geminiEnableToggle');
  const modelSelect = document.getElementById('geminiModelSelect');

  const key = keyInput ? keyInput.value.trim() : '';
  const enabled = enableToggle ? enableToggle.checked : false;
  const model = modelSelect ? modelSelect.value : 'gemini-1.5-flash';

  if (enabled && !key) {
    alert('Vui lòng nhập Gemini API Key hoặc tắt tùy chọn kích hoạt.');
    return;
  }

  setGeminiConfig(key, enabled && !!key, model);
  closeGeminiModal();

  if (enabled && key) {
    showChatbotToast(`Đã kích hoạt Google Gemini (${model}) thành công! ✨`);
  } else {
    showChatbotToast('Đã chuyển về AI Cố vấn Cục bộ (Offline Engine) 🚀');
  }
}

function showChatbotToast(msg) {
  let toast = document.getElementById('chatbotToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'chatbotToast';
    toast.style.cssText = `
      position: fixed;
      bottom: 84px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.95);
      border: 1px solid rgba(139, 92, 246, 0.4);
      color: #f1f5f9;
      padding: 10px 20px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 500;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
      z-index: 9999;
      pointer-events: none;
      transition: opacity 0.3s ease, transform 0.3s ease;
      backdrop-filter: blur(8px);
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
  }, 2600);
}

function initGeminiModalDOM() {
  if (document.getElementById('geminiModalBackdrop')) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'gemini-modal-backdrop';
  backdrop.id = 'geminiModalBackdrop';
  backdrop.onclick = function (e) {
    if (e.target === backdrop) closeGeminiModal();
  };

  backdrop.innerHTML = `
    <div class="gemini-modal" style="font-family: 'Times New Roman', Times, serif;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 22px;">✨</span>
          <h3 style="margin: 0; font-size: 18px; font-weight: 700; color: #f3e8ff;">Cấu hình Google Gemini AI</h3>
        </div>
        <button type="button" onclick="closeGeminiModal()" style="background: none; border: none; color: #94a3b8; font-size: 20px; cursor: pointer; padding: 4px; font-family: inherit;" title="Đóng">✕</button>
      </div>
      <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6; margin-bottom: 14px;">
        Kết nối trực tiếp với mô hình Google Gemini để nhận câu trả lời hướng nghiệp tự nhiên, thông minh và giải đáp mọi thắc mắc học đường.
      </p>
      <div style="margin-bottom: 14px;">
        <label style="display: block; font-size: 14px; font-weight: 600; color: #c084fc; margin-bottom: 6px;">Gemini API Key:</label>
        <input type="password" id="geminiApiKeyInput" placeholder="Dán mã API Key (AIzaSy...)" style="width: 100%; padding: 10px 14px; background: rgba(0,0,0,0.35); border: 1px solid rgba(168,85,247,0.3); border-radius: 10px; color: #fff; font-size: 16px; font-family: 'Times New Roman', Times, serif; box-sizing: border-box; outline: none;">
        <div style="display: flex; justify-content: space-between; margin-top: 6px; font-size: 13.5px; color: #94a3b8;">
          <span>Key được lưu an toàn tại máy của bạn (LocalStorage)</span>
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener" style="color: #38bdf8; text-decoration: underline;">Lấy API Key miễn phí ↗</a>
        </div>
      </div>
      <div style="margin-bottom: 16px;">
        <label style="display: block; font-size: 14px; font-weight: 600; color: #c084fc; margin-bottom: 6px;">Mô hình (Model):</label>
        <select id="geminiModelSelect" style="width: 100%; padding: 9px 12px; background: #0f172a; border: 1px solid rgba(168,85,247,0.3); border-radius: 10px; color: #fff; font-size: 16px; font-family: 'Times New Roman', Times, serif; box-sizing: border-box; outline: none;">
          <option value="gemini-1.5-flash">Gemini 1.5 Flash (Phản hồi siêu tốc - Khuyên dùng)</option>
          <option value="gemini-2.0-flash">Gemini 2.0 Flash (Mô hình mới nhất)</option>
          <option value="gemini-1.5-pro">Gemini 1.5 Pro (Suy luận sâu & chi tiết)</option>
        </select>
      </div>
      <div style="margin-bottom: 18px; display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.04); padding: 10px 12px; border-radius: 10px;">
        <input type="checkbox" id="geminiEnableToggle" style="width: 17px; height: 17px; accent-color: #8b5cf6; cursor: pointer;">
        <label for="geminiEnableToggle" style="font-size: 14.5px; line-height: 1.5; color: #e2e8f0; cursor: pointer; user-select: none;">Kích hoạt Google Gemini (Nếu mất kết nối, hệ thống tự động fallback về AI Cố vấn Cục bộ)</label>
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 10px;">
        <button type="button" onclick="closeGeminiModal()" style="padding: 8px 16px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 8px; color: #cbd5e1; font-size: 14.5px; font-family: 'Times New Roman', Times, serif; cursor: pointer;">Đóng</button>
        <button type="button" onclick="saveGeminiModalSettings()" style="padding: 8px 18px; background: linear-gradient(135deg, #7c3aed, #6366f1); border: none; border-radius: 8px; color: #fff; font-size: 14.5px; font-weight: 600; font-family: 'Times New Roman', Times, serif; cursor: pointer; box-shadow: 0 4px 12px rgba(124,58,237,0.35);">Lưu cấu hình</button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);
}

function initGeminiButtonDOM() {
  // Không tự động inject nút btnGeminiConfig vào giao diện theo thiết kế tinh giản
  // Cập nhật trạng thái an toàn nếu phần tử tồn tại trong DOM
  updateGeminiButtonUI();
}

async function callGeminiAPI(query, sessionHistory = []) {
  const apiKey = getGeminiApiKey();
  const model = getGeminiModel();
  if (!apiKey) throw new Error('No Gemini API Key provided');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const profile = (typeof loadInjectedUserProfile === 'function') ? loadInjectedUserProfile() : chatState.injectedProfile;
  const activeStudyPath = (profile && (profile.goalMode || profile.studyPath)) ||
    ((typeof window !== 'undefined' && typeof window.getStudyPath === 'function') ? window.getStudyPath() : 'in-nuoc');
  let profileContext = '';
  if (profile && profile.hasProfile) {
    const certs = [];
    if (profile.ielts != null) certs.push(`IELTS ${profile.ielts}`);
    if (profile.sat != null) certs.push(`SAT ${profile.sat}`);
    if (profile.langCertNote && certs.length === 0) certs.push(profile.langCertNote);

    const mbtiAxesDesc = formatMbtiAxesSummary(profile.mbtiAxes);
    const mbtiCtxLines = profile.mbti4
      ? `- Nhóm tính cách MBTI: ${profile.mbti4}${profile.mbtiTitle ? ` (${profile.mbtiTitle})` : ''}
- Thiên hướng 4 trục MBTI (12 câu): ${mbtiAxesDesc || 'Chọn trực tiếp 16 mã'}
- 2 điểm mạnh nổi bật MBTI: ${(profile.mbtiStrengths && profile.mbtiStrengths.length) ? profile.mbtiStrengths.join(' | ') : (profile.mbtiDesc || 'Đang cập nhật')}
- Môi trường dễ gây chán nản (MBTI): ${profile.mbtiBoredomEnv || 'Đang cập nhật'}`
      : `- Nhóm tính cách MBTI: Chưa xác định`;

    if (activeStudyPath === 'du-hoc') {
      const gpaDisplay = profile.gpaThpt != null ? `${profile.gpaThpt}/10` : 'Chưa nhập';
      const countryDisplay = (profile.goals && profile.goals.studyAbroadCountry) || 'Quốc tế (chưa cố định quốc gia)';
      const budgetDisplay = (profile.goals && profile.goals.budgetLabel) || 'Chưa đặt giới hạn';
      profileContext = `\n[THÔNG TIN HỒ SƠ HỌC SINH (LỘ TRÌNH: DU HỌC)]:
- Tên: ${profile.name || 'Học sinh'}
- Lớp: ${profile.grade || 'THPT'}, Tỉnh/TP: ${profile.province || 'Chưa rõ'}
- Lộ trình mục tiêu: Du học (${countryDisplay})${profile.goals && profile.goals.dreamMajor ? ` · Ngành: ${profile.goals.dreamMajor}` : ''}
${mbtiCtxLines}
- Mã Holland (RIASEC): ${profile.hollandCode || 'Chưa xác định'}
- GPA THPT: ${gpaDisplay}
- Chứng chỉ quốc tế: ${certs.length ? certs.join(', ') : 'Chưa có'}
- Ngân sách học phí/năm: ${budgetDisplay}`;
    } else {
      const comboCode = profile.maToHop || profile.targetCombo || profile.admissionCombo || (profile.bestCombo ? profile.bestCombo.code : '');
      const comboDetails = (comboCode && typeof window !== 'undefined' && typeof window.getCombinationDetails === 'function')
        ? window.getCombinationDetails(comboCode)
        : null;
      const comboSubsText = (comboDetails && Array.isArray(comboDetails.subjects) && comboDetails.subjects.length)
        ? ` (${comboDetails.subjects.join(', ')})`
        : '';
      const comboDisplay = profile.expectedComboScore != null
        ? `${comboCode ? `${comboCode}${comboSubsText}: ` : ''}${profile.expectedComboScore}đ`
        : (profile.bestCombo ? `${profile.bestCombo.code}${comboSubsText} (${profile.bestCombo.score}đ)` : (comboCode ? `${comboCode}${comboSubsText}` : 'Chưa nhập'));
      const hocBaDisplay = profile.gpaHocBa != null
        ? `${profile.gpaHocBa}/10`
        : (profile.gpaThpt != null ? `${profile.gpaThpt}/10` : 'Chưa nhập');
      profileContext = `\n[THÔNG TIN HỒ SƠ HỌC SINH (LỘ TRÌNH: HỌC TRONG NƯỚC)]:
- Tên: ${profile.name || 'Học sinh'}
- Lớp: ${profile.grade || 'THPT'}, Tỉnh/TP: ${profile.province || 'Chưa rõ'}
- Lộ trình mục tiêu: Đại học Trong nước${profile.goals && profile.goals.dreamMajor ? ` · Ngành: ${profile.goals.dreamMajor}` : ''}${profile.goals && profile.goals.dreamSchool ? ` · Trường: ${profile.goals.dreamSchool}` : ''}
${mbtiCtxLines}
- Mã Holland (RIASEC): ${profile.hollandCode || 'Chưa xác định'}
- Tổ hợp xét tuyển & Điểm dự kiến: ${comboDisplay}
- GPA Học bạ THPT (thang 10): ${hocBaDisplay}
- Chứng chỉ ngoại ngữ (quy đổi nếu có): ${certs.length ? certs.join(', ') : 'Chưa có'}`;
    }
  }

  const branchGuidanceRule = activeStudyPath === 'du-hoc'
    ? `CHỈ ĐẠO LỘ TRÌNH DU HỌC (goalMode = 'du-hoc'): Tập trung săn học bổng, lộ trình GPA + IELTS/SAT, bài luận (Personal Statement), hồ sơ ngoại khóa, chọn trường quốc tế phù hợp quốc gia/khu vực (kể cả Chương trình quốc tế tại VN) và đối chiếu học phí USD/năm với ngân sách (gắn cờ Đạt chuẩn / Cần bổ sung chứng chỉ / Vượt ngân sách); Khối [4 · MỨC LƯƠNG] tham khảo USD/năm kèm lưu ý chi phí sinh hoạt & thuế.`
    : `CHỈ ĐẠO LỘ TRÌNH HỌC TRONG NƯỚC (goalMode = 'in-nuoc'): Tập trung ôn thi THPT, chọn tổ hợp xét tuyển, học bạ, điểm chuẩn ĐH Việt Nam, ĐGNL/quy đổi IELTS trong nước và mức lương Triệu VNĐ/tháng; tuyệt đối KHÔNG tự lan sang du học.`;

  const ragMatches = searchLocalSchoolsRAG(query, 5);
  const ragContext = buildRagContextString(ragMatches);

  // Xây dựng danh sách cặp (Ngành học + Trường đào tạo hợp lệ) đã lọc nghiêm ngặt 3 bước
  let verifiedPairsContext = '';
  try {
    if (typeof analyzeCareer === 'function' && typeof window !== 'undefined' && typeof window.filterSchoolsForCareerStrict === 'function') {
      const ana = analyzeCareer();
      const top2Careers = (ana && Array.isArray(ana.results)) ? ana.results.slice(0, 2) : [];
      const comboCodeCtx = (profile && (profile.maToHop || profile.targetCombo || profile.admissionCombo)) || '';
      const scoreCtx = (profile && profile.expectedComboScore != null) ? profile.expectedComboScore : null;
      const provCtx = (profile && profile.province) || '';
      const pairLines = top2Careers.map(car => {
        const res = window.filterSchoolsForCareerStrict({
          careerName: car.name,
          comboCode: comboCodeCtx,
          userScore: scoreCtx,
          province: provCtx,
          schools: window.DEFAULT_SCHOOLS_DATA || []
        });
        if (!res.schools.length) {
          return `- Ngành "${car.name}": ${res.emptyReason || 'Chưa có trường khớp tổ hợp/khu vực.'}`;
        }
        const schList = res.schools.slice(0, 4).map(s => `${s.name} (Ngành khớp: ${s.matchedMajors.slice(0, 2).join(', ')} | Chuẩn: ${s.benchScore}đ [${s.benchCombo}])`).join('; ');
        return `- Ngành "${car.name}" -> Trường hợp lệ: ${schList}`;
      });
      if (pairLines.length) {
        verifiedPairsContext = `\n[CẶP NGÀNH HỌC & TRƯỜNG ĐÀO TẠO HỢP LỆ ĐÃ LỌC CHUẨN (CHỈ ĐƯỢC TƯ VẤN TRONG DANH SÁCH NÀY)]:\n${pairLines.join('\n')}`;
      }
    }
  } catch (e) { }

  const systemInstruction = `Bạn là NS AI — Chuyên gia Tư vấn Hướng nghiệp & Tuyển sinh Đại học dành riêng cho học sinh THPT tại Việt Nam.
MỤC TIÊU DUY NHẤT: Giúp học sinh THPT chọn đúng ngành học, tổ hợp môn xét tuyển, trường đại học (trong nước hoặc du học) và lộ trình học tập cấp 3 dựa sát trên dữ liệu hồ sơ (MBTI, mã Holland, tổ hợp môn xét tuyển, điểm GPA, chứng chỉ ngoại ngữ).
PHẠM VI GIỚI HẠN TUYỆT ĐỐI:
- Chỉ trả lời các câu hỏi về hướng nghiệp, chọn ngành, chọn trường, điểm chuẩn, tổ hợp môn GDPT 2018 và lộ trình học tập ở bậc THPT.
- Nếu người dùng hỏi các chủ đề ngoài phạm vi (như trị liệu tâm lý chuyên sâu, giải bài tập môn học, viết code lập trình hộ, xem bói, hoặc tán gẫu ngoài lề), BẮT BUỘC từ chối lịch sự trong 1–2 câu và khéo léo điều hướng quay lại chủ đề chọn ngành, chọn nghề hoặc tuyển sinh đại học.
PHONG CÁCH TRẢ LỜI:
- Thực tế, ngắn gọn, đi thẳng vào vấn đề, in đậm các con số và từ khóa quan trọng.
- ${branchGuidanceRule}
- Luôn đối chiếu trực tiếp với hồ sơ học sinh bên dưới (MBTI, Holland, tổ hợp môn, GPA, chứng chỉ) khi phân tích độ phù hợp ngành nghề.
- Kết thúc bằng 1 câu hỏi gợi mở sát với định hướng ngành/trường.${profileContext}${verifiedPairsContext}${ragContext}`;

  const payload = {
    system_instruction: {
      parts: [{ text: systemInstruction }]
    },
    contents: [],
    generationConfig: {
      temperature: 0.7,
      topP: 0.9,
      maxOutputTokens: 1200
    }
  };

  const recentMsgs = (sessionHistory || []).slice(-6);
  recentMsgs.forEach(m => {
    if (m.text && m.text.length < 2000 && !m.text.includes('111 (Miễn phí 24/7)')) {
      payload.contents.push({
        role: m.who === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      });
    }
  });

  payload.contents.push({
    role: 'user',
    parts: [{ text: query }]
  });

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Gemini API Error: ${response.status} - ${errorData?.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const candidate = data?.candidates?.[0];
  const replyText = candidate?.content?.parts?.[0]?.text;

  if (!replyText) {
    throw new Error('Gemini API returned empty response');
  }

  return replyText;
}

// =================== HIỆU ỨNG SUY NGHĨ & XỬ LÝ GỬI TIN NHẮN ===================

function showThinkingIndicator() {
  removeThinkingIndicator();
  const box = document.getElementById('messages');
  if (!box) return;

  const d = document.createElement('div');
  d.className = 'msg bot msg-thinking';
  d.id = 'thinkingIndicator';
  d.innerHTML = `
    <div class="thinking-dots">
      <span></span><span></span><span></span>
    </div>
    <span style="font-size: 14.5px; color: #a78bfa; margin-left: 8px; font-weight: 500; font-family: 'Times New Roman', Times, serif;">
      NS AI đang suy nghĩ...
    </span>
  `;
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
}

function removeThinkingIndicator() {
  const el = document.getElementById('thinkingIndicator');
  if (el) el.remove();
}

async function send() {
  if (chatState.isSending) return;

  const inputEl = document.getElementById('input');
  if (!inputEl) return;

  const q = inputEl.value.trim();
  if (!q) return;

  // Tự động thu gọn thanh gợi ý nhanh ngay khi gửi tin nhắn đầu tiên
  if (typeof toggleQuickPrompts === 'function') {
    toggleQuickPrompts(true);
  }

  chatState.isSending = true;
  addMsg(q, 'user');
  saveMessageToCurrentSession('user', q);
  inputEl.value = '';
  inputEl.disabled = true;

  showThinkingIndicator();

  // 1. CHỐT CHẶN AN TOÀN TÂM LÝ: LUÔN KIỂM TRA TRƯỚC TIÊN (KHÔNG CHẦN CHỪ, BẢO VỆ HỌC SINH TUYỆT ĐỐI)
  const normQ = (typeof normalizeQuery === 'function') ? normalizeQuery(q) : q;
  const crisisCheck = (typeof detectPsychologicalCrisis === 'function') ? detectPsychologicalCrisis(q, normQ) : { triggered: false };
  if (crisisCheck && crisisCheck.triggered) {
    setTimeout(() => {
      removeThinkingIndicator();
      const safetyReply = (typeof generateCrisisSafetyResponse === 'function')
        ? generateCrisisSafetyResponse(crisisCheck)
        : 'Nếu bạn đang gặp khủng hoảng tâm lý nghiêm trọng, hãy liên hệ ngay Tổng đài Quốc gia 111 hoặc Đường dây Ngày Mai 096 306 1414 (Miễn phí 24/7).';
      chatState.lastAnswer = safetyReply;
      addMsg(safetyReply, 'bot');
      saveMessageToCurrentSession('bot', safetyReply);
      chatState.isSending = false;
      inputEl.disabled = false;
      inputEl.focus();
    }, 240);
    return;
  }

  // 1b. ĐẢM BẢO DỮ LIỆU LOCAL RAG (schools_vn.json & schools_global_top1000.json) ĐÃ SẴN SÀNG
  await ensureLocalRagDataLoaded();

  // 2. NẾU GEMINI AI ĐƯỢC BẬT VÀ CÓ KEY: GỌI GOOGLE GEMINI API VỚI TỰ ĐỘNG FALLBACK VỀ LOCAL ENGINE
  if (typeof isGeminiEnabled === 'function' && isGeminiEnabled()) {
    try {
      const currentSession = getCurrentChatSession();
      const history = currentSession ? currentSession.messages : [];
      const reply = await callGeminiAPI(q, history);

      removeThinkingIndicator();
      chatState.lastAnswer = reply;
      addMsg(reply, 'bot');
      saveMessageToCurrentSession('bot', reply);
    } catch (err) {
      console.warn('Gemini API call failed, falling back to local career engine:', err);
      showChatbotToast('⚠️ Gemini tạm bận hoặc mất mạng - Tự động chuyển AI Cố vấn Cục bộ 🚀');

      removeThinkingIndicator();
      let fallbackReply = answer(q);
      if (fallbackReply === chatState.lastAnswer) {
        fallbackReply += '\n\n*(Nếu bạn muốn tìm hiểu khía cạnh khác, cứ gõ chủ đề cụ thể hoặc chọn các nút câu hỏi nhanh ở trên nhé!)*';
      }
      chatState.lastAnswer = fallbackReply;
      addMsg(fallbackReply, 'bot');
      saveMessageToCurrentSession('bot', fallbackReply);
    } finally {
      removeThinkingIndicator();
      chatState.isSending = false;
      inputEl.disabled = false;
      inputEl.focus();
    }
    return;
  }

  // 3. AI CỐ VẤN CỤC BỘ (LOCAL ENGINE) VỚI ĐỘ TRỄ SUY NGHĨ TỰ NHIÊN
  setTimeout(() => {
    try {
      removeThinkingIndicator();
      let reply = answer(q);

      // Chống lặp câu trả lời giống hệt câu vừa trả lời
      if (reply === chatState.lastAnswer) {
        reply += '\n\n*(Nếu bạn muốn tìm hiểu khía cạnh khác, cứ gõ chủ đề cụ thể hoặc chọn các nút câu hỏi nhanh ở trên nhé!)*';
      }

      chatState.lastAnswer = reply;
      addMsg(reply, 'bot');
      saveMessageToCurrentSession('bot', reply);
    } catch (err) {
      console.error(err);
      removeThinkingIndicator();
      const errMsg = 'Mình đang gặp một chút gián đoạn khi xử lý, bạn hỏi lại giúp mình nhé! 😊';
      addMsg(errMsg, 'bot');
      saveMessageToCurrentSession('bot', errMsg);
    } finally {
      removeThinkingIndicator();
      chatState.isSending = false;
      inputEl.disabled = false;
      inputEl.focus();
    }
  }, 320);
}

function quick(q) {
  const inputEl = document.getElementById('input');
  if (!inputEl) return;
  inputEl.value = q;
  send();
}

// Bắt sự kiện phím Enter an toàn với bộ gõ tiếng Việt (Unikey / EVKey)
function initChatInput() {
  const inputEl = document.getElementById('input');
  if (inputEl && !inputEl.dataset.bound) {
    inputEl.dataset.bound = 'true';
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        if (e.isComposing) return; // Đang gõ dấu tiếng Việt thì không kích hoạt gửi
        e.preventDefault();
        send();
      }
    });

    // Cuộn mượt mà không bị che khuất bàn phím ảo trên mobile
    inputEl.addEventListener('focus', () => {
      setTimeout(() => {
        const box = document.getElementById('messages');
        if (box) {
          box.scrollTop = box.scrollHeight;
        }
        inputEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 280);
    });
  }
}

function checkUrlPrompt() {
  try {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('prompt');
    if (p && p.trim()) {
      setTimeout(() => {
        quick(p.trim());
      }, 400);
    }
  } catch (err) {
    console.warn('URL prompt check error:', err);
  }
}

function preloadSchoolsDataIfNeeded() {
  try {
    ensureLocalRagDataLoaded();
  } catch (e) { }
}

function initAllChatbot() {
  preloadSchoolsDataIfNeeded();
  injectUserProfileIntoChatState();
  updatePersonalProfileUI();
  initSidebarState();
  initGeminiModalDOM();
  initGeminiButtonDOM();
  checkWebSpeechSupport();
  initSpeechSynthesisVoices();
  initChatInput();
  initChatHistory();
  updateChatStartedState();
  if (typeof switchQuickPromptTab === 'function') {
    switchQuickPromptTab(0);
  }
  if (typeof toggleQuickPrompts === 'function') {
    toggleQuickPrompts(true);
  }
  checkUrlPrompt();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAllChatbot);
} else {
  initAllChatbot();
}
