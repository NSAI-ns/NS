
/**
 * Khử lỗi số an toàn: ngăn chặn triệt để NaN, undefined, null, chuỗi rỗng
 */
function safeNumber(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const num = Number(val);
  return isNaN(num) ? fallback : num;
}

/**
 * Khử lỗi chuỗi an toàn: ngăn chặn undefined, null, object lỗi
 */
function safeString(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val.trim();
  try {
    return String(val).trim();
  } catch (e) {
    return fallback;
  }
}

if (typeof window !== 'undefined') {
  window.safeNumber = safeNumber;
  window.safeString = safeString;
}

const NS_PREFIX = 'ns_';
const UNIFIED_PROFILE_KEY = 'ns_ai_user_profile';
const ALT_PROFILE_KEY = 'ns_test_user_profile';
const ACADEMIC_PROFILE_SNAKE_KEY = 'ns_academic_profile';
const PROFILE_KEYS = ['info', 'scores', 'hobbies', 'personalityAnswers', 'personalityCustomAnswers', 'customPersonalityAnswers', 'personalitySelfReflect', 'mbtiType', 'mbti4', 'mbtiAxes', 'mbtiData', 'riasecScores', 'riasecTopCode', 'techOrientation', 'choicePressure', 'goals', 'academicProfile'];

const MBTI_INFO = {
  'INTJ': {
    title: 'Nhà chiến lược',
    desc: 'Tư duy hệ thống sắc bén, độc lập, tầm nhìn dài hạn và quyết đoán.',
    strengths: [
      'Phân tích vấn đề phức tạp và vạch kế hoạch dài hạn chuẩn xác.',
      'Tự học nhanh, làm việc độc lập và giữ tiêu chuẩn chuyên môn cao.'
    ],
    boredomEnv: 'Công việc lặp đi lặp lại hành chính, thiếu mục tiêu chiến lược rõ ràng.'
  },
  'INTP': {
    title: 'Nhà phân tích',
    desc: 'Ham tìm tòi quy luật logic, khách quan và giải mã bài toán khó.',
    strengths: [
      'Đào sâu bản chất, tư duy phản biện sắc bén và giải quyết bài toán logic.',
      'Cởi mở với ý tưởng mới và giỏi tự nghiên cứu chuyên sâu.'
    ],
    boredomEnv: 'Môi trường gò bó theo khuôn mẫu cứng nhắc, nặng thủ tục giấy tờ.'
  },
  'ENTJ': {
    title: 'Nhà chỉ huy',
    desc: 'Quyết đoán, có tầm nhìn tổ chức và dẫn dắt tập thể đạt mục tiêu lớn.',
    strengths: [
      'Tổ chức nguồn lực khoa học, ra quyết định nhanh và dứt khoát.',
      'Truyền động lực hiệu suất, giữ tiến độ đội nhóm đi đúng quỹ đạo.'
    ],
    boredomEnv: 'Tổ chức trì trệ, thiếu quyết đoán hoặc công việc vụn vặt không có quyền chủ động.'
  },
  'ENTP': {
    title: 'Người kiến tạo',
    desc: 'Nhạy bén ý tưởng đột phá, thích tranh luận đa chiều và thử thách mới.',
    strengths: [
      'Sáng tạo nhiều giải pháp độc đáo, ứng biến linh hoạt trước tình huống khó.',
      'Thuyết trình, phản biện sắc sảo và kết nối các góc nhìn mới mẻ.'
    ],
    boredomEnv: 'Quy trình rập khuôn kéo dài, phải chăm chút chi tiết nhỏ liên tục không được đổi mới.'
  },
  'INFJ': {
    title: 'Người cố vấn thấu cảm',
    desc: 'Trực giác sâu sắc, giàu lòng trắc ẩn và kiên định với giá trị nhân văn.',
    strengths: [
      'Thấu hiểu tâm lý người khác, lắng nghe tinh tế và định hướng sâu sắc.',
      'Kết hợp hài hòa giữa tầm nhìn dài hạn và sự tận tâm với cộng đồng.'
    ],
    boredomEnv: 'Môi trường cạnh tranh gay gắt, thiếu ý nghĩa nhân văn hoặc quá ồn ào xô bồ.'
  },
  'INFP': {
    title: 'Người hòa giải lý tưởng',
    desc: 'Giàu trí tưởng tượng, sống chân thành và luôn bảo vệ giá trị nội tâm.',
    strengths: [
      'Sáng tạo nội dung giàu cảm xúc, đồng cảm sâu với câu chuyện con người.',
      'Kiên trì theo đuổi công việc có ý nghĩa và tôn trọng bản sắc riêng.'
    ],
    boredomEnv: 'Môi trường khô khan nặng ép doanh số, mâu thuẫn gay gắt hoặc thiếu không gian sáng tạo.'
  },
  'ENFJ': {
    title: 'Người truyền cảm hứng',
    desc: 'Nhiệt huyết, tinh tế trong giao tiếp và giỏi phát triển tiềm năng mọi người.',
    strengths: [
      'Kết nối đội nhóm ăn ý, truyền cảm hứng và điều phối xung đột khéo léo.',
      'Nhạy bén nhu cầu tập thể, lập kế hoạch gắn kết con người hiệu quả.'
    ],
    boredomEnv: 'Làm việc cô lập một mình với dữ liệu khô cứng, ít cơ hội tương tác con người.'
  },
  'ENFP': {
    title: 'Người khám phá tự do',
    desc: 'Năng động, giàu nhiệt huyết, giàu ý tưởng và kết nối mọi người tự nhiên.',
    strengths: [
      'Khơi gợi ý tưởng sáng tạo, giao tiếp cuốn hút và dễ hòa nhập môi trường mới.',
      'Lan tỏa năng lượng tích cực, linh hoạt xoay xở đa nhiệm tốt.'
    ],
    boredomEnv: 'Bàn giấy cố định đơn điệu, kiểm soát từng bước nhỏ và thiếu không gian thử nghiệm.'
  },
  'ISTJ': {
    title: 'Người trách nhiệm',
    desc: 'Cẩn trọng, thực tế, tôn trọng chuẩn mực và luôn giữ đúng cam kết.',
    strengths: [
      'Làm việc ngăn nắp, chính xác cao với số liệu, quy trình và deadline.',
      'Đáng tin cậy, kiên nhẫn hoàn thành nhiệm vụ từ đầu đến cuối.'
    ],
    boredomEnv: 'Môi trường thay đổi kế hoạch liên tục, thiếu quy tắc rõ ràng và làm việc cảm tính.'
  },
  'ISFJ': {
    title: 'Người bảo vệ chu đáo',
    desc: 'Tận tụy, ấm áp, tỉ mỉ và luôn âm thầm chăm lo sự ổn định chung.',
    strengths: [
      'Quan sát tinh tế chi tiết thực tế, hỗ trợ đồng đội và học viên chu toàn.',
      'Kiên trì, tận tâm và duy trì nề nếp công việc bền vững.'
    ],
    boredomEnv: 'Môi trường biến động bất ngờ liên tục hoặc tranh đấu cá nhân gay gắt.'
  },
  'ESTJ': {
    title: 'Nhà điều hành thực tế',
    desc: 'Kỷ luật, rõ ràng, coi trọng hiệu quả thực tế và khả năng tổ chức.',
    strengths: [
      'Quản lý tiến độ chặt chẽ, phân công rành mạch và tối ưu vận hành.',
      'Giải quyết vấn đề dứt điểm dựa trên quy chuẩn và kinh nghiệm thực tế.'
    ],
    boredomEnv: 'Thảo luận lý thuyết dài dòng thiếu hành động cụ thể, đội nhóm thiếu kỷ luật.'
  },
  'ESFJ': {
    title: 'Người kết nối tận tâm',
    desc: 'Hòa đồng, chu đáo, thực tế và luôn tạo bầu không khí gắn kết tập thể.',
    strengths: [
      'Chăm sóc, điều phối tập thể khéo léo và thấu hiểu nhu cầu xung quanh.',
      'Tổ chức sự kiện, hoạt động nhóm chu toàn và giữ tinh thần hợp tác.'
    ],
    boredomEnv: 'Làm việc tách biệt hoàn toàn với mọi người hoặc môi trường lạnh lùng thiếu ghi nhận.'
  },
  'ISTP': {
    title: 'Nhà kỹ thuật điêu luyện',
    desc: 'Bình tĩnh, quan sát nhạy bén và giải quyết sự cố thực tế cực nhanh.',
    strengths: [
      'Thực hành nhanh với máy móc, công cụ, code và xử lý lỗi thực tế hiệu quả.',
      'Giữ cái đầu lạnh dưới áp lực, tối giản bước làm để đạt kết quả ngay.'
    ],
    boredomEnv: 'Họp hành lý thuyết dài dòng, quy tắc gò bó không được trực tiếp bắt tay thực hành.'
  },
  'ISFP': {
    title: 'Nghệ sĩ phóng khoáng',
    desc: 'Tinh tế thẩm mỹ, linh hoạt, yêu tự do trải nghiệm và nhạy cảm cái đẹp.',
    strengths: [
      'Gu thẩm mỹ tự nhiên, tinh tế màu sắc, hình ảnh và cảm nhận thực tế.',
      'Thích nghi nhẹ nhàng, làm việc hiệu quả khi được tự do sáng tạo sản phẩm.'
    ],
    boredomEnv: 'Môi trường kỷ luật sắt, áp đặt chặt chẽ và thiếu tính nghệ thuật hay trải nghiệm mới.'
  },
  'ESTP': {
    title: 'Người khởi xướng thực tế',
    desc: 'Táo bạo, nhanh nhạy cơ hội, thích hành động trực diện và thử thách thực tế.',
    strengths: [
      'Phản xạ nhanh trước biến động, đàm phán thực tế và chốt việc dứt khoát.',
      'Năng lượng dồi dào, học nhanh qua trải nghiệm trực tiếp tại hiện trường.'
    ],
    boredomEnv: 'Nghiên cứu lý thuyết trừu tượng kéo dài hoặc ngồi bàn giấy một chỗ suốt ngày.'
  },
  'ESFP': {
    title: 'Người trình diễn hoạt náo',
    desc: 'Vui vẻ, hào phóng, tự nhiên trước đám đông và giàu năng lượng kết nối.',
    strengths: [
      'Tạo không khí sôi nổi, truyền năng lượng tích cực và giao tiếp tự nhiên.',
      'Nhạy bén thị hiếu con người, linh hoạt ứng xử trong tình huống trực tiếp.'
    ],
    boredomEnv: 'Công việc một mình với bảng tính khô khan, gò bó và ít tương tác trực tiếp.'
  }
};
if (typeof window !== 'undefined') window.MBTI_INFO = MBTI_INFO;

const HOLLAND_DESCRIPTIONS = {
  R: { name: 'Kỹ thuật - Thực tế (Realistic)', short: 'Kỹ thuật', desc: 'Thích làm việc với công cụ, máy móc, kỹ thuật, công nghệ thực tế và hành động cụ thể.' },
  I: { name: 'Nghiên cứu - Logic (Investigative)', short: 'Nghiên cứu', desc: 'Thích phân tích, đào sâu bản chất, tư duy logic khoa học và giải quyết các bài toán phức tạp.' },
  A: { name: 'Nghệ thuật - Sáng tạo (Artistic)', short: 'Nghệ thuật', desc: 'Giàu trí tưởng tượng, yêu thích sự tự do, đổi mới, thẩm mỹ và biểu đạt cảm xúc độc đáo.' },
  S: { name: 'Xã hội - Giao tiếp (Social)', short: 'Xã hội', desc: 'Hướng đến con người, thấu cảm, thích chia sẻ, truyền cảm hứng, giảng dạy và giúp đỡ cộng đồng.' },
  E: { name: 'Quản lý - Kinh doanh (Enterprising)', short: 'Quản lý', desc: 'Năng động, có tố chất lãnh đạo, thích thuyết phục, đàm phán, nắm bắt cơ hội và dẫn dắt tập thể.' },
  C: { name: 'Nghiệp vụ - Chi tiết (Conventional)', short: 'Nghiệp vụ', desc: 'Ngăn nắp, cẩn trọng, tôn trọng quy trình chuẩn, có trách nhiệm cao và làm việc có kế hoạch.' }
};

function normalizeMbti4(code) {
  if (typeof code !== 'string') return null;
  const clean = code.trim().toUpperCase();
  return /^[EI][SN][TF][JP]$/.test(clean) ? clean : null;
}

function normalizeMbtiAxes(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const specs = [
    { key: 'EI', left: 'E', right: 'I' },
    { key: 'SN', left: 'S', right: 'N' },
    { key: 'TF', left: 'T', right: 'F' },
    { key: 'JP', left: 'J', right: 'P' }
  ];
  const out = {};
  let validCount = 0;
  specs.forEach(sp => {
    const item = raw[sp.key];
    if (!item || typeof item !== 'object') return;
    const letter = typeof item.letter === 'string' ? item.letter.trim().toUpperCase() : '';
    if (letter !== sp.left && letter !== sp.right) return;
    const totalNum = safeNumber(item.total, 3) > 0 ? Math.round(safeNumber(item.total, 3)) : 3;
    const countNum = safeNumber(item.count, 0);
    const clampedCount = Math.max(0, Math.min(totalNum, Math.round(countNum)));
    let pct = safeNumber(item.pct, NaN);
    if (isNaN(pct) || pct <= 0) {
      pct = clampedCount > 0 ? Math.round((clampedCount / totalNum) * 100) : 0;
    }
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    if (pct > 0) {
      out[sp.key] = {
        letter,
        pct,
        count: clampedCount || (pct >= 100 ? totalNum : Math.round((pct / 100) * totalNum)),
        total: totalNum
      };
      validCount++;
    }
  });
  return validCount === 4 ? out : null;
}
if (typeof window !== 'undefined') window.normalizeMbtiAxes = normalizeMbtiAxes;

function normalizeNullableNumber(val) {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return isNaN(num) ? null : num;
}

function normalizeStudyPathValue(val) {
  if (val === 'du-hoc' || val === 'duhoc' || val === 'Có' || val === true) return 'du-hoc';
  if (val === 'in-nuoc' || val === 'innuoc' || val === 'Không' || val === false) return 'in-nuoc';
  return null;
}

function resolveStudyPath(goalsObj = null, academicObj = null, rootObj = null) {
  const g = (goalsObj && typeof goalsObj === 'object') ? goalsObj : {};
  const ac = (academicObj && typeof academicObj === 'object') ? academicObj : {};
  const r = (rootObj && typeof rootObj === 'object') ? rootObj : {};

  const explicit =
    normalizeStudyPathValue(r.goalMode) ||
    normalizeStudyPathValue(r.studyPath) ||
    normalizeStudyPathValue(g.goalMode) ||
    normalizeStudyPathValue(g.studyPath) ||
    normalizeStudyPathValue(ac.goalMode) ||
    normalizeStudyPathValue(ac.studyPath);
  if (explicit) return explicit;

  if (
    g.studyAbroad === 'Có' ||
    ac.studyAbroad === 'Có' ||
    r.studyAbroad === 'Có' ||
    Boolean(g.studyAbroadDetail && g.studyAbroadDetail.enabled) ||
    Boolean(r.studyAbroadDetail && r.studyAbroadDetail.enabled) ||
    (Array.isArray(g.admissionMethods) && g.admissionMethods.includes('duhoc'))
  ) {
    return 'du-hoc';
  }
  return 'in-nuoc';
}

function getStudyPath(overrideProfile = null) {
  try {
    if (overrideProfile && typeof overrideProfile === 'object') {
      return resolveStudyPath(overrideProfile.goals, overrideProfile.academicProfile, overrideProfile);
    }

    // Hỗ trợ chế độ xem hồ sơ chia sẻ (?share=) ở ketqua.html
    if (typeof window !== 'undefined') {
      const hasShareParam = window.location && ((window.location.search || '').includes('share=') || (window.location.hash || '').includes('share='));
      if (typeof window.getProfile === 'function' && window.getProfile !== getProfile) {
        try {
          const p = window.getProfile();
          if (p && typeof p === 'object' && (hasShareParam || p._isShared === true || (typeof _isSharedModeActive !== 'undefined' && _isSharedModeActive === true))) {
            return resolveStudyPath(p.goals, p.academicProfile, p);
          }
        } catch (e) { }
      }
      if (hasShareParam && window.NS_ShareProfile && typeof window.NS_ShareProfile.decode === 'function') {
        const decoded = window.NS_ShareProfile.decode(window.location.search || window.location.hash);
        if (decoded && typeof decoded === 'object') {
          return resolveStudyPath(decoded.goals, decoded.academicProfile, decoded);
        }
      }
    }

    const g = (typeof read === 'function' ? read('goals') : null) || {};
    const ac = (typeof read === 'function' ? read('academicProfile') : null) || {};
    return resolveStudyPath(g, ac, null);
  } catch (e) {
    return 'in-nuoc';
  }
}

if (typeof window !== 'undefined') {
  window.getStudyPath = getStudyPath;
  window.getGoalMode = getStudyPath;
}

function normalizeAcademicProfile(rawObj, fallbackGoals = null) {
  const src = (rawObj && typeof rawObj === 'object' && !Array.isArray(rawObj)) ? rawObj : {};
  const g = (fallbackGoals && typeof fallbackGoals === 'object' && !Array.isArray(fallbackGoals)) ? fallbackGoals : {};
  const pick = (key) => (Object.prototype.hasOwnProperty.call(src, key) ? src[key] : g[key]);
  const studyPath = resolveStudyPath(g, src, null);
  const studyAbroad = studyPath === 'du-hoc' ? 'Có' : 'Không';
  const gpaThptVal = normalizeNullableNumber(
    Object.prototype.hasOwnProperty.call(src, 'gpaThpt')
      ? src.gpaThpt
      : (Object.prototype.hasOwnProperty.call(src, 'gpaHocBa')
        ? src.gpaHocBa
        : (Object.prototype.hasOwnProperty.call(g, 'gpaThpt') ? g.gpaThpt : g.gpaHocBa))
  );
  const gpaHocBaVal = normalizeNullableNumber(
    Object.prototype.hasOwnProperty.call(src, 'gpaHocBa')
      ? src.gpaHocBa
      : (Object.prototype.hasOwnProperty.call(g, 'gpaHocBa') ? g.gpaHocBa : gpaThptVal)
  );
  const detail = (studyPath === 'du-hoc' && g.studyAbroadDetail && typeof g.studyAbroadDetail === 'object') ? g.studyAbroadDetail : {};
  const comboVal = safeString(
    Object.prototype.hasOwnProperty.call(src, 'targetCombo')
      ? src.targetCombo
      : (Object.prototype.hasOwnProperty.call(src, 'admissionCombo')
        ? src.admissionCombo
        : (Object.prototype.hasOwnProperty.call(g, 'targetCombo') ? g.targetCombo : g.admissionCombo)),
    ''
  );
  const countryVal = safeString(
    Object.prototype.hasOwnProperty.call(src, 'abroadCountry')
      ? src.abroadCountry
      : (Object.prototype.hasOwnProperty.call(src, 'studyAbroadCountry')
        ? src.studyAbroadCountry
        : (Object.prototype.hasOwnProperty.call(src, 'country')
          ? src.country
          : (g.abroadCountry || g.studyAbroadCountry || detail.country))),
    ''
  );
  const budgetVal = normalizeNullableNumber(
    Object.prototype.hasOwnProperty.call(src, 'abroadBudget')
      ? src.abroadBudget
      : (Object.prototype.hasOwnProperty.call(src, 'budgetUsdPerYear')
        ? src.budgetUsdPerYear
        : (Object.prototype.hasOwnProperty.call(g, 'abroadBudget')
          ? g.abroadBudget
          : (Object.prototype.hasOwnProperty.call(g, 'budgetUsdPerYear') ? g.budgetUsdPerYear : detail.budgetUsdPerYear)))
  );
  const resolvedSubjects = (() => {
    if (Array.isArray(src.cacMon) && src.cacMon.length) return src.cacMon.slice();
    if (Array.isArray(g.cacMon) && g.cacMon.length) return g.cacMon.slice();
    if (comboVal && typeof window !== 'undefined' && typeof window.getCombinationDetails === 'function') {
      const det = window.getCombinationDetails(comboVal);
      if (det && Array.isArray(det.subjects) && det.subjects.length) return det.subjects.slice();
    }
    try {
      const savedSubs = localStorage.getItem('ns_cacMon');
      if (savedSubs) {
        const parsed = JSON.parse(savedSubs);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (e) { }
    return [];
  })();

  return {
    goalMode: studyPath,
    studyPath: studyPath,
    targetCombo: comboVal,
    admissionCombo: comboVal,
    maToHop: comboVal,
    cacMon: resolvedSubjects,
    gpaThpt: gpaThptVal,
    gpaHocBa: gpaHocBaVal,
    expectedComboScore: normalizeNullableNumber(pick('expectedComboScore')),
    ielts: normalizeNullableNumber(pick('ielts')),
    sat: normalizeNullableNumber(pick('sat')),
    langCertNote: safeString(pick('langCertNote'), ''),
    studyAbroad: studyAbroad,
    abroadCountry: countryVal,
    studyAbroadCountry: countryVal,
    country: countryVal,
    abroadBudget: budgetVal,
    budgetUsdPerYear: budgetVal,
    budgetLabel: safeString(
      Object.prototype.hasOwnProperty.call(src, 'budgetLabel')
        ? src.budgetLabel
        : (Object.prototype.hasOwnProperty.call(g, 'budgetLabel') ? g.budgetLabel : detail.budgetLabel),
      ''
    )
  };
}

function normalizeInfoSafe(rawInfo) {
  const src = (rawInfo && typeof rawInfo === 'object' && !Array.isArray(rawInfo)) ? rawInfo : {};
  return {
    name: safeString(src.name || src.studentName, ''),
    province: safeString(src.province, ''),
    grade: safeString(src.grade, '')
  };
}

function normalizeHobbiesSafe(rawHobbies) {
  const src = (rawHobbies && typeof rawHobbies === 'object' && !Array.isArray(rawHobbies)) ? rawHobbies : {};
  const ws = (src.workStyle && typeof src.workStyle === 'object') ? src.workStyle : {};
  return {
    selected: Array.isArray(src.selected) ? src.selected.slice() : [],
    top3: Array.isArray(src.top3) ? src.top3.slice() : (Array.isArray(src.selected) ? src.selected.slice(0, 3) : []),
    custom: safeString(src.custom, ''),
    customList: Array.isArray(src.customList)
      ? src.customList.slice()
      : (safeString(src.custom, '') ? safeString(src.custom, '').split(',').map(s => s.trim()).filter(Boolean) : []),
    workStyle: {
      team: safeString(ws.team, '') || 'flexible',
      pace: safeString(ws.pace, '') || 'dynamic',
      focus: safeString(ws.focus, '') || 'data_ideas'
    },
    distribution: (src.distribution && typeof src.distribution === 'object' && !Array.isArray(src.distribution)) ? Object.assign({}, src.distribution) : {}
  };
}

function normalizeGoalsSafe(rawGoals, academicFallback = null) {
  const src = (rawGoals && typeof rawGoals === 'object' && !Array.isArray(rawGoals)) ? rawGoals : {};
  const ac = (academicFallback && typeof academicFallback === 'object') ? academicFallback : {};
  const out = Object.assign({
    goalMode: 'in-nuoc',
    studyPath: 'in-nuoc',
    dreamSchool: '',
    dreamMajor: '',
    dreamCareer: '',
    studyLocation: '',
    dreamGoal: '',
    targetCombo: '',
    admissionCombo: '',
    expectedComboScore: null,
    gpaHocBa: null,
    gpaThpt: null,
    ielts: null,
    sat: null,
    langCertNote: '',
    abroadCountry: '',
    studyAbroadCountry: '',
    abroadBudget: null,
    budgetUsdPerYear: null,
    budgetLabel: '',
    studyAbroad: 'Không',
    selected: [],
    admissionMethods: [],
    other: ''
  }, src);
  const resolvedPath = resolveStudyPath(src, ac, null);
  out.goalMode = resolvedPath;
  out.studyPath = resolvedPath;
  out.dreamSchool = safeString(out.dreamSchool, '');
  out.dreamMajor = safeString(out.dreamMajor, '');
  out.dreamCareer = safeString(out.dreamCareer, '');
  out.studyLocation = safeString(out.studyLocation, '');
  out.dreamGoal = safeString(out.dreamGoal, '');
  out.other = safeString(out.other, '');
  const resolvedCombo = safeString(
    Object.prototype.hasOwnProperty.call(src, 'targetCombo')
      ? src.targetCombo
      : (Object.prototype.hasOwnProperty.call(src, 'admissionCombo')
        ? src.admissionCombo
        : (ac.targetCombo || ac.admissionCombo)),
    ''
  );
  out.targetCombo = resolvedCombo;
  out.admissionCombo = resolvedCombo;
  out.langCertNote = safeString(Object.prototype.hasOwnProperty.call(src, 'langCertNote') ? src.langCertNote : ac.langCertNote, '');
  out.expectedComboScore = normalizeNullableNumber(Object.prototype.hasOwnProperty.call(src, 'expectedComboScore') ? src.expectedComboScore : ac.expectedComboScore);
  out.gpaThpt = normalizeNullableNumber(Object.prototype.hasOwnProperty.call(src, 'gpaThpt') ? src.gpaThpt : (Object.prototype.hasOwnProperty.call(src, 'gpaHocBa') ? src.gpaHocBa : ac.gpaThpt));
  out.gpaHocBa = normalizeNullableNumber(Object.prototype.hasOwnProperty.call(src, 'gpaHocBa') ? src.gpaHocBa : (Object.prototype.hasOwnProperty.call(ac, 'gpaHocBa') ? ac.gpaHocBa : out.gpaThpt));
  out.ielts = normalizeNullableNumber(Object.prototype.hasOwnProperty.call(src, 'ielts') ? src.ielts : ac.ielts);
  out.sat = normalizeNullableNumber(Object.prototype.hasOwnProperty.call(src, 'sat') ? src.sat : ac.sat);

  const rawDetail = (src.studyAbroadDetail && typeof src.studyAbroadDetail === 'object') ? src.studyAbroadDetail : {};
  const preservedDetailCountry = safeString(rawDetail.country, '');
  const resolvedCountry = resolvedPath === 'du-hoc'
    ? safeString(
      Object.prototype.hasOwnProperty.call(src, 'abroadCountry') && src.abroadCountry
        ? src.abroadCountry
        : (Object.prototype.hasOwnProperty.call(src, 'studyAbroadCountry') && src.studyAbroadCountry
          ? src.studyAbroadCountry
          : (preservedDetailCountry || ac.abroadCountry || ac.country)),
      ''
    )
    : safeString(
      Object.prototype.hasOwnProperty.call(src, 'abroadCountry')
        ? src.abroadCountry
        : (Object.prototype.hasOwnProperty.call(src, 'studyAbroadCountry') ? src.studyAbroadCountry : ''),
      ''
    );
  out.abroadCountry = resolvedCountry;
  out.studyAbroadCountry = resolvedCountry;
  const resolvedBudget = resolvedPath === 'du-hoc'
    ? normalizeNullableNumber(
      Object.prototype.hasOwnProperty.call(src, 'abroadBudget')
        ? src.abroadBudget
        : (Object.prototype.hasOwnProperty.call(src, 'budgetUsdPerYear')
          ? src.budgetUsdPerYear
          : (Object.prototype.hasOwnProperty.call(rawDetail, 'abroadBudget')
            ? rawDetail.abroadBudget
            : (Object.prototype.hasOwnProperty.call(rawDetail, 'budgetUsdPerYear')
              ? rawDetail.budgetUsdPerYear
              : (Object.prototype.hasOwnProperty.call(ac, 'abroadBudget') ? ac.abroadBudget : ac.budgetUsdPerYear))))
    )
    : null;
  out.abroadBudget = resolvedBudget;
  out.budgetUsdPerYear = resolvedBudget;
  out.budgetLabel = resolvedPath === 'du-hoc'
    ? safeString(
      Object.prototype.hasOwnProperty.call(src, 'budgetLabel')
        ? src.budgetLabel
        : (rawDetail.budgetLabel || ac.budgetLabel),
      ''
    )
    : '';
  out.studyAbroad = resolvedPath === 'du-hoc'
    ? 'Có'
    : (src.studyAbroad === 'Chưa xác định' ? 'Chưa xác định' : 'Không');
  const detailBudget = Object.prototype.hasOwnProperty.call(rawDetail, 'abroadBudget')
    ? normalizeNullableNumber(rawDetail.abroadBudget)
    : (Object.prototype.hasOwnProperty.call(rawDetail, 'budgetUsdPerYear')
      ? normalizeNullableNumber(rawDetail.budgetUsdPerYear)
      : resolvedBudget);
  const detailCountry = preservedDetailCountry || (resolvedPath === 'du-hoc' ? resolvedCountry : '');
  const detailLabel = safeString(rawDetail.budgetLabel, '') || (resolvedPath === 'du-hoc' ? out.budgetLabel : '');
  out.studyAbroadDetail = Object.assign({
    enabled: resolvedPath === 'du-hoc',
    country: detailCountry,
    languageCert: safeString(rawDetail.languageCert, ''),
    manualLanguageCert: safeString(rawDetail.manualLanguageCert, ''),
    ielts: out.ielts,
    sat: Object.prototype.hasOwnProperty.call(rawDetail, 'sat') ? normalizeNullableNumber(rawDetail.sat) : out.sat,
    abroadBudget: detailBudget,
    budgetUsdPerYear: detailBudget,
    budgetLabel: detailLabel
  }, rawDetail, {
    enabled: resolvedPath === 'du-hoc',
    country: resolvedPath === 'du-hoc' ? resolvedCountry : detailCountry,
    abroadBudget: resolvedPath === 'du-hoc' ? resolvedBudget : detailBudget,
    budgetUsdPerYear: resolvedPath === 'du-hoc' ? resolvedBudget : detailBudget,
    budgetLabel: resolvedPath === 'du-hoc' ? out.budgetLabel : detailLabel
  });
  out.selected = Array.isArray(out.selected) ? out.selected.slice() : [];
  out.admissionMethods = Array.isArray(out.admissionMethods) ? out.admissionMethods.slice() : [];
  return out;
}

function readRawAcademicStorage() {
  let camelObj = null;
  let snakeObj = null;
  let unifiedAcad = null;
  try {
    const rawC = localStorage.getItem(NS_PREFIX + 'academicProfile');
    if (rawC) camelObj = JSON.parse(rawC);
  } catch (e) { }
  try {
    const rawS = localStorage.getItem(ACADEMIC_PROFILE_SNAKE_KEY);
    if (rawS) snakeObj = JSON.parse(rawS);
  } catch (e) { }
  try {
    const rawU = localStorage.getItem(UNIFIED_PROFILE_KEY) || localStorage.getItem(ALT_PROFILE_KEY);
    if (rawU) {
      const parsedU = JSON.parse(rawU);
      if (parsedU && parsedU.academicProfile && typeof parsedU.academicProfile === 'object') {
        unifiedAcad = parsedU.academicProfile;
      }
    }
  } catch (e) { }

  const mirrorAll = (norm) => {
    try {
      const ser = JSON.stringify(norm);
      if (localStorage.getItem(NS_PREFIX + 'academicProfile') !== ser) {
        localStorage.setItem(NS_PREFIX + 'academicProfile', ser);
      }
      if (localStorage.getItem(ACADEMIC_PROFILE_SNAKE_KEY) !== ser) {
        localStorage.setItem(ACADEMIC_PROFILE_SNAKE_KEY, ser);
      }
      const rawU = localStorage.getItem(UNIFIED_PROFILE_KEY);
      if (rawU) {
        const parsedU = JSON.parse(rawU);
        if (parsedU && typeof parsedU === 'object') {
          if (JSON.stringify(parsedU.academicProfile || {}) !== ser) {
            parsedU.academicProfile = norm;
            const uSer = JSON.stringify(parsedU);
            localStorage.setItem(UNIFIED_PROFILE_KEY, uSer);
            localStorage.setItem(ALT_PROFILE_KEY, uSer);
          }
        }
      }
    } catch (e) { }
    return norm;
  };

  const hasCamel = Boolean(camelObj && typeof camelObj === 'object' && !Array.isArray(camelObj));
  const hasSnake = Boolean(snakeObj && typeof snakeObj === 'object' && !Array.isArray(snakeObj));

  if (hasCamel && !hasSnake) {
    return mirrorAll(normalizeAcademicProfile(camelObj));
  }
  if (hasSnake && !hasCamel) {
    return mirrorAll(normalizeAcademicProfile(snakeObj));
  }
  if (hasCamel && hasSnake) {
    const cNorm = normalizeAcademicProfile(camelObj);
    const sNorm = normalizeAcademicProfile(snakeObj);
    const cSer = JSON.stringify(cNorm);
    const sSer = JSON.stringify(sNorm);
    if (cSer !== sSer && unifiedAcad) {
      const uSer = JSON.stringify(normalizeAcademicProfile(unifiedAcad));
      if (cSer === uSer && sSer !== uSer) {
        return mirrorAll(sNorm);
      }
    }
    return mirrorAll(cNorm);
  }
  return null;
}

/**
 * Đồng bộ toàn bộ dữ liệu 5 bước vào 1 object JSON duy nhất trong LocalStorage: 'ns_ai_user_profile'
 */
function syncUnifiedProfile(updatedKey, updatedValue) {
  try {
    const canonicalKey = updatedKey === 'academic_profile' ? 'academicProfile' : updatedKey;
    let profile = {};
    // Luôn đọc bản mới nhất từ localStorage trước khi cập nhật để tránh Stale State
    const raw = localStorage.getItem(UNIFIED_PROFILE_KEY) || localStorage.getItem(ALT_PROFILE_KEY);
    if (raw) {
      try { profile = JSON.parse(raw) || {}; } catch (e) { profile = {}; }
    }
    if (!profile.info || typeof profile.info !== 'object') profile.info = normalizeInfoSafe(null);
    if (!profile.scores || typeof profile.scores !== 'object' || Array.isArray(profile.scores)) profile.scores = {};
    if (!profile.hobbies || typeof profile.hobbies !== 'object') profile.hobbies = normalizeHobbiesSafe(null);
    if (!profile.personality || typeof profile.personality !== 'object') profile.personality = { answers: [], customAnswers: {}, customPersonalityAnswers: [], selfReflect: {}, mbtiType: null, mbti4: null, mbtiAxes: null, mbtiData: null, riasecScores: null, riasecTopCode: null };
    if (profile.mbti4 === undefined) profile.mbti4 = profile.personality.mbti4 || null;
    if (profile.mbtiAxes === undefined) profile.mbtiAxes = profile.personality.mbtiAxes || null;
    if (profile.riasecTopCode === undefined) profile.riasecTopCode = profile.personality.riasecTopCode || null;
    if (!profile.goals || typeof profile.goals !== 'object') profile.goals = normalizeGoalsSafe(null);
    if (!profile.academicProfile || typeof profile.academicProfile !== 'object') profile.academicProfile = normalizeAcademicProfile(null, profile.goals);

    if (canonicalKey === 'info') profile.info = normalizeInfoSafe(updatedValue);
    else if (canonicalKey === 'scores') profile.scores = (updatedValue && typeof updatedValue === 'object' && !Array.isArray(updatedValue)) ? updatedValue : {};
    else if (canonicalKey === 'hobbies') profile.hobbies = normalizeHobbiesSafe(updatedValue);
    else if (canonicalKey === 'personalityAnswers') profile.personality.answers = Array.isArray(updatedValue) ? updatedValue : [];
    else if (canonicalKey === 'personalityCustomAnswers') profile.personality.customAnswers = updatedValue || {};
    else if (canonicalKey === 'customPersonalityAnswers') profile.personality.customPersonalityAnswers = updatedValue || [];
    else if (canonicalKey === 'personalitySelfReflect') profile.personality.selfReflect = updatedValue || {};
    else if (canonicalKey === 'mbti4') {
      const valid4 = normalizeMbti4(updatedValue);
      profile.personality.mbti4 = valid4;
      profile.mbti4 = valid4;
    }
    else if (canonicalKey === 'mbtiAxes') {
      const validAxes = normalizeMbtiAxes(updatedValue);
      profile.personality.mbtiAxes = validAxes;
      profile.mbtiAxes = validAxes;
    }
    else if (canonicalKey === 'mbtiType') {
      profile.personality.mbtiType = updatedValue || null;
      profile.mbtiType = updatedValue || null;
      const valid4 = normalizeMbti4(updatedValue);
      if (valid4 && !profile.personality.mbti4) {
        profile.personality.mbti4 = valid4;
        profile.mbti4 = valid4;
      }
    }
    else if (canonicalKey === 'mbtiData') {
      profile.personality.mbtiData = updatedValue || null;
      profile.mbtiData = updatedValue || null;
      if (updatedValue && typeof updatedValue === 'object') {
        if (updatedValue.mbti4) {
          const valid4 = normalizeMbti4(updatedValue.mbti4);
          if (valid4) {
            profile.personality.mbti4 = valid4;
            profile.mbti4 = valid4;
          }
        }
        if (updatedValue.mbtiAxes) {
          const validAxes = normalizeMbtiAxes(updatedValue.mbtiAxes);
          if (validAxes) {
            profile.personality.mbtiAxes = validAxes;
            profile.mbtiAxes = validAxes;
          }
        }
        if (updatedValue.type) {
          profile.personality.mbtiType = updatedValue.type;
          profile.mbtiType = updatedValue.type;
        }
        const topCode = updatedValue.riasecTopCode || (updatedValue.riasec && updatedValue.riasec.topCode);
        if (topCode) {
          profile.personality.riasecTopCode = topCode;
          profile.riasecTopCode = topCode;
        }
        const scores = updatedValue.riasecScores || (updatedValue.riasec && updatedValue.riasec.scores);
        if (scores) {
          profile.personality.riasecScores = scores;
          profile.riasecScores = scores;
        }
      }
    }
    else if (canonicalKey === 'riasecScores') {
      profile.personality.riasecScores = updatedValue || null;
      profile.riasecScores = updatedValue || null;
    }
    else if (canonicalKey === 'riasecTopCode') {
      profile.personality.riasecTopCode = updatedValue || null;
      profile.riasecTopCode = updatedValue || null;
    }
    else if (canonicalKey === 'techOrientation') profile.personality.techOrientation = updatedValue || null;
    else if (canonicalKey === 'choicePressure') profile.personality.choicePressure = updatedValue || null;
    else if (canonicalKey === 'goals') {
      profile.goals = normalizeGoalsSafe(updatedValue, profile.academicProfile);
      profile.goalMode = profile.goals.goalMode;
      profile.studyPath = profile.goals.studyPath;
      if (updatedValue && typeof updatedValue === 'object') {
        const acadFields = ['goalMode', 'studyPath', 'targetCombo', 'admissionCombo', 'gpaThpt', 'gpaHocBa', 'expectedComboScore', 'ielts', 'sat', 'langCertNote', 'studyAbroad', 'abroadCountry', 'studyAbroadCountry', 'abroadBudget', 'budgetUsdPerYear', 'budgetLabel'];
        const hasAcadKeys = acadFields.some(f => Object.prototype.hasOwnProperty.call(updatedValue, f));
        if (hasAcadKeys) {
          const mergedAc = Object.assign({}, profile.academicProfile);
          acadFields.forEach(f => {
            if (Object.prototype.hasOwnProperty.call(updatedValue, f)) {
              mergedAc[f] = updatedValue[f];
            }
          });
          if (profile.goals.goalMode === 'du-hoc' && updatedValue.studyAbroadDetail && typeof updatedValue.studyAbroadDetail === 'object') {
            if (updatedValue.studyAbroadDetail.country !== undefined) {
              mergedAc.country = updatedValue.studyAbroadDetail.country;
              mergedAc.abroadCountry = updatedValue.studyAbroadDetail.country;
              mergedAc.studyAbroadCountry = updatedValue.studyAbroadDetail.country;
            }
            if (updatedValue.studyAbroadDetail.budgetUsdPerYear !== undefined && !Object.prototype.hasOwnProperty.call(updatedValue, 'abroadBudget')) {
              mergedAc.budgetUsdPerYear = updatedValue.studyAbroadDetail.budgetUsdPerYear;
              mergedAc.abroadBudget = updatedValue.studyAbroadDetail.budgetUsdPerYear;
            }
            if (updatedValue.studyAbroadDetail.budgetLabel !== undefined) mergedAc.budgetLabel = updatedValue.studyAbroadDetail.budgetLabel;
          }
          profile.academicProfile = normalizeAcademicProfile(mergedAc, profile.goals);
          const serAc = JSON.stringify(profile.academicProfile);
          localStorage.setItem(NS_PREFIX + 'academicProfile', serAc);
          localStorage.setItem(ACADEMIC_PROFILE_SNAKE_KEY, serAc);
        }
      }
    }
    else if (canonicalKey === 'academicProfile') {
      if (updatedValue === null || updatedValue === undefined) {
        profile.academicProfile = normalizeAcademicProfile(null, null);
      } else {
        profile.academicProfile = normalizeAcademicProfile(updatedValue, profile.goals);
        const serAc = JSON.stringify(profile.academicProfile);
        localStorage.setItem(NS_PREFIX + 'academicProfile', serAc);
        localStorage.setItem(ACADEMIC_PROFILE_SNAKE_KEY, serAc);
      }
      const sp = resolveStudyPath(profile.goals, profile.academicProfile, profile);
      profile.goalMode = sp;
      profile.studyPath = sp;
    }
    else if (!canonicalKey) {
      // Nếu không truyền key, đọc và đồng bộ toàn bộ từ các key riêng lẻ vào
      PROFILE_KEYS.forEach(k => {
        const val = read(k);
        if (val !== null && val !== undefined) {
          if (k === 'info') profile.info = normalizeInfoSafe(val);
          else if (k === 'scores') profile.scores = val;
          else if (k === 'hobbies') profile.hobbies = normalizeHobbiesSafe(val);
          else if (k === 'personalityAnswers') profile.personality.answers = val;
          else if (k === 'personalityCustomAnswers') profile.personality.customAnswers = val;
          else if (k === 'customPersonalityAnswers') profile.personality.customPersonalityAnswers = val;
          else if (k === 'personalitySelfReflect') profile.personality.selfReflect = val;
          else if (k === 'mbti4') {
            const valid4 = normalizeMbti4(val);
            profile.personality.mbti4 = valid4;
            profile.mbti4 = valid4;
          }
          else if (k === 'mbtiAxes') {
            const validAxes = normalizeMbtiAxes(val);
            profile.personality.mbtiAxes = validAxes;
            profile.mbtiAxes = validAxes;
          }
          else if (k === 'mbtiType') { profile.personality.mbtiType = val; profile.mbtiType = val; }
          else if (k === 'mbtiData') { profile.personality.mbtiData = val; profile.mbtiData = val; }
          else if (k === 'riasecScores') { profile.personality.riasecScores = val; profile.riasecScores = val; }
          else if (k === 'riasecTopCode') { profile.personality.riasecTopCode = val; profile.riasecTopCode = val; }
          else if (k === 'techOrientation') profile.personality.techOrientation = val;
          else if (k === 'choicePressure') profile.personality.choicePressure = val;
          else if (k === 'goals') profile.goals = normalizeGoalsSafe(val, profile.academicProfile);
          else if (k === 'academicProfile') profile.academicProfile = normalizeAcademicProfile(val, profile.goals);
        }
      });
      const sp = resolveStudyPath(profile.goals, profile.academicProfile, profile);
      profile.goalMode = sp;
      profile.studyPath = sp;
    }

    if (!profile.studyPath || !profile.goalMode) {
      const sp = resolveStudyPath(profile.goals, profile.academicProfile, profile);
      profile.goalMode = sp;
      profile.studyPath = sp;
    }
    profile.lastUpdated = new Date().toISOString();
    const jsonStr = JSON.stringify(profile);
    localStorage.setItem(UNIFIED_PROFILE_KEY, jsonStr);
    localStorage.setItem(ALT_PROFILE_KEY, jsonStr);
    return profile;
  } catch (err) {
    console.error('Lỗi khi đồng bộ ns_ai_user_profile:', err);
  }
}

/**
 * Lấy object hồ sơ tổng hợp từ LocalStorage (luôn đủ key mặc định an toàn, không undefined)
 */
function getUnifiedProfile() {
  let base = {};
  try {
    const raw = localStorage.getItem(UNIFIED_PROFILE_KEY) || localStorage.getItem(ALT_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        base = parsed;
      }
    }
  } catch (e) { }

  const directInfo = read('info');
  const directScores = read('scores');
  const directHobbies = read('hobbies');
  const directGoals = read('goals');
  const directAcad = readRawAcademicStorage() || (base.academicProfile && typeof base.academicProfile === 'object' ? base.academicProfile : null);
  const directMbti4 = normalizeMbti4(read('mbti4')) || normalizeMbti4(base.mbti4) || normalizeMbti4(base.personality && base.personality.mbti4) || normalizeMbti4(read('mbtiType')) || null;
  const directMbtiAxes = normalizeMbtiAxes(read('mbtiAxes')) || normalizeMbtiAxes(base.mbtiAxes) || normalizeMbtiAxes(base.personality && base.personality.mbtiAxes) || null;
  const directRiasecCode = safeString(read('riasecTopCode') || (base.personality && base.personality.riasecTopCode) || base.riasecTopCode, '') || null;

  const info = normalizeInfoSafe(directInfo || base.info);
  const scores = (directScores && typeof directScores === 'object' && !Array.isArray(directScores))
    ? directScores
    : ((base.scores && typeof base.scores === 'object' && !Array.isArray(base.scores)) ? base.scores : {});
  const hobbies = normalizeHobbiesSafe(directHobbies || base.hobbies);
  const goals = normalizeGoalsSafe(directGoals || base.goals, directAcad);
  const academicProfile = normalizeAcademicProfile(directAcad, goals);

  const basePers = (base.personality && typeof base.personality === 'object') ? base.personality : {};
  const personality = {
    answers: read('personalityAnswers') || (Array.isArray(basePers.answers) ? basePers.answers : []),
    customAnswers: read('personalityCustomAnswers') || basePers.customAnswers || {},
    customPersonalityAnswers: read('customPersonalityAnswers') || basePers.customPersonalityAnswers || [],
    selfReflect: read('personalitySelfReflect') || basePers.selfReflect || { strengths: '', idealEnv: '', vision: '' },
    mbtiType: read('mbtiType') || basePers.mbtiType || base.mbtiType || directMbti4 || null,
    mbti4: directMbti4,
    mbtiAxes: directMbtiAxes,
    mbtiData: read('mbtiData') || basePers.mbtiData || base.mbtiData || null,
    riasecScores: read('riasecScores') || basePers.riasecScores || base.riasecScores || null,
    riasecTopCode: directRiasecCode
  };

  const resolvedStudyPath = resolveStudyPath(goals, academicProfile, base);

  return {
    info,
    scores,
    hobbies,
    mbti4: directMbti4,
    mbtiAxes: directMbtiAxes,
    riasecTopCode: directRiasecCode,
    goalMode: resolvedStudyPath,
    studyPath: resolvedStudyPath,
    personality,
    goals,
    academicProfile,
    lastUpdated: base.lastUpdated || new Date().toISOString()
  };
}

function save(key, value, syncToAccount = true) {
  try {
    const canonicalKey = key === 'academic_profile' ? 'academicProfile' : key;
    let valToStore = value;
    if (canonicalKey === 'mbti4') {
      valToStore = value ? normalizeMbti4(value) : null;
    } else if (canonicalKey === 'mbtiAxes') {
      valToStore = value ? normalizeMbtiAxes(value) : null;
    } else if (canonicalKey === 'academicProfile' && value !== null && value !== undefined) {
      valToStore = normalizeAcademicProfile(value);
    }

    if (valToStore === null || valToStore === undefined) {
      localStorage.removeItem(NS_PREFIX + canonicalKey);
      if (canonicalKey === 'academicProfile') {
        localStorage.removeItem(ACADEMIC_PROFILE_SNAKE_KEY);
      }
    } else {
      const serialized = JSON.stringify(valToStore);
      localStorage.setItem(NS_PREFIX + canonicalKey, serialized);
      if (canonicalKey === 'academicProfile') {
        localStorage.setItem(ACADEMIC_PROFILE_SNAKE_KEY, serialized);
      }
    }

    // Đồng bộ vào một object JSON thống nhất 'ns_ai_user_profile'
    syncUnifiedProfile(canonicalKey, valToStore);

    if (syncToAccount && PROFILE_KEYS.includes(canonicalKey)) {
      syncCurrentProfileToAccount();
    }
    if (typeof updateStepGateNavUI === 'function') {
      updateStepGateNavUI();
    }
  } catch (e) {
    console.error('Error saving data:', e);
  }
}

function read(key) {
  try {
    const canonicalKey = key === 'academic_profile' ? 'academicProfile' : key;
    // 1. Với academicProfile / academic_profile: luôn đồng bộ 2 chiều giữa ns_academicProfile & ns_academic_profile
    if (canonicalKey === 'academicProfile') {
      const syncedAcad = readRawAcademicStorage();
      if (syncedAcad) return syncedAcad;
    }

    // 2. Lấy từ key riêng lẻ (NS_PREFIX + key) trước để luôn đọc dữ liệu mới nhất
    let rawSpecific = localStorage.getItem(NS_PREFIX + canonicalKey);
    if ((rawSpecific === null || rawSpecific === undefined) && canonicalKey === 'academicProfile') {
      rawSpecific = localStorage.getItem(ACADEMIC_PROFILE_SNAKE_KEY);
    }
    if (rawSpecific !== null && rawSpecific !== undefined) {
      try {
        return JSON.parse(rawSpecific);
      } catch (e) {
        return rawSpecific;
      }
    }

    // 3. Fallback sang object hồ sơ thống nhất ns_ai_user_profile
    const rawUnified = localStorage.getItem(UNIFIED_PROFILE_KEY) || localStorage.getItem(ALT_PROFILE_KEY);
    if (rawUnified) {
      const u = JSON.parse(rawUnified);
      if (u) {
        if (canonicalKey === 'info' && u.info) return u.info;
        if (canonicalKey === 'scores' && u.scores) return u.scores;
        if (canonicalKey === 'hobbies' && u.hobbies) return u.hobbies;
        if (canonicalKey === 'personalityAnswers' && u.personality && u.personality.answers) return u.personality.answers;
        if (canonicalKey === 'personalityCustomAnswers' && u.personality && u.personality.customAnswers) return u.personality.customAnswers;
        if (canonicalKey === 'customPersonalityAnswers' && u.personality && u.personality.customPersonalityAnswers) return u.personality.customPersonalityAnswers;
        if (canonicalKey === 'personalitySelfReflect' && u.personality && u.personality.selfReflect) return u.personality.selfReflect;
        if (canonicalKey === 'mbti4') return normalizeMbti4((u.personality && u.personality.mbti4) || u.mbti4) || null;
        if (canonicalKey === 'mbtiAxes') return normalizeMbtiAxes((u.personality && u.personality.mbtiAxes) || u.mbtiAxes) || null;
        if (canonicalKey === 'mbtiType') return (u.personality && u.personality.mbtiType) || u.mbtiType || null;
        if (canonicalKey === 'mbtiData') return (u.personality && u.personality.mbtiData) || u.mbtiData || null;
        if (canonicalKey === 'riasecScores') return (u.personality && u.personality.riasecScores) || u.riasecScores || null;
        if (canonicalKey === 'riasecTopCode') return (u.personality && u.personality.riasecTopCode) || u.riasecTopCode || null;
        if (canonicalKey === 'techOrientation') return (u.personality && u.personality.techOrientation) || u.techOrientation || null;
        if (canonicalKey === 'choicePressure') return (u.personality && u.personality.choicePressure) || u.choicePressure || null;
        if (canonicalKey === 'goals' && u.goals) return u.goals;
        if (canonicalKey === 'academicProfile' && u.academicProfile) return normalizeAcademicProfile(u.academicProfile, u.goals);
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}

function resetAllData(showMessage = true) {
  const preservedKeys = ['ns_accounts', 'ns_current_user', 'ns_last_username', 'ns_remember_username', 'ns_chat_sessions', 'ns_current_chat_id', 'ns_topbar_collapsed'];
  Object.keys(localStorage)
    .filter(k => k.startsWith(NS_PREFIX) && !preservedKeys.includes(k))
    .forEach(k => localStorage.removeItem(k));

  // Nếu người dùng đang đăng nhập, làm mới luôn hồ sơ trong tài khoản
  const current = getCurrentUser();
  if (current) {
    const accounts = getAllAccounts();
    const acc = getAccount(current);
    if (acc) {
      acc.profile = {};
      acc.updatedAt = new Date().toISOString();
      accounts[acc.username] = acc;
      saveAccountsMap(accounts);
    }
  }

  if (showMessage) {
    if (typeof showToast === 'function') {
      showToast('Đã tạo phiên mới. Dữ liệu phân tích đã được làm mới.', 'success');
    }
    location.href = 'index.html';
  }
}

const SESSION_EXTRA_KEYS = [
  'ns_academic_profile',
  'ns_ai_user_profile',
  'ns_test_user_profile',
  'ns_converted_score',
  'ns_personality_draft',
  'ns_mbti4_quiz',
  'ns_bookmarked_schools',
  'ns_bookmarked_school_ids',
  'ns_favorite_school_ids',
  'ns_student_info',
  'ns_user_scores',
  'ns_chat_sessions',
  'ns_current_chat_id',
  'ns_chat_empty_init_v6'
];

function clearActiveSessionData() {
  try {
    PROFILE_KEYS.forEach(k => localStorage.removeItem(NS_PREFIX + k));
    SESSION_EXTRA_KEYS.forEach(k => localStorage.removeItem(k));
    if (typeof updateStepGateNavUI === 'function') {
      updateStepGateNavUI();
    }
  } catch (e) {
    console.error('Lỗi khi dọn dẹp dữ liệu phiên:', e);
  }
}

// =================== HỆ THỐNG TÀI KHOẢN & LƯU HỒ SƠ ===================
function getAllAccounts() {
  try {
    const raw = localStorage.getItem('ns_accounts');
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveAccountsMap(map) {
  try {
    localStorage.setItem('ns_accounts', JSON.stringify(map));
  } catch (e) {
    console.error('Error saving accounts map:', e);
  }
}

function getAccount(username) {
  if (!username || typeof username !== 'string') return null;
  const accounts = getAllAccounts();
  const searchName = username.trim().toLowerCase();
  if (!searchName) return null;
  for (const key of Object.keys(accounts)) {
    if (key.toLowerCase() === searchName) {
      return accounts[key];
    }
  }
  return null;
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem('ns_current_user');
    if (!raw) return null;
    const trimmedRaw = String(raw).trim();
    if (!trimmedRaw || trimmedRaw === 'null' || trimmedRaw === 'undefined') return null;

    let candidate = null;
    if (trimmedRaw.startsWith('{') || trimmedRaw.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmedRaw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
        if (parsed.role && parsed.role !== 'user' && parsed.role !== 'student' && parsed.role !== 'admin') return null;
        if (Object.keys(parsed).some(k => /^is/i.test(k) && parsed[k] === true)) return null;
        candidate = typeof parsed.username === 'string' ? parsed.username.trim() : null;
      } catch (e) {
        return null;
      }
    } else if (trimmedRaw.startsWith('"') && trimmedRaw.endsWith('"')) {
      try {
        const parsedStr = JSON.parse(trimmedRaw);
        candidate = typeof parsedStr === 'string' ? parsedStr.trim() : null;
      } catch (e) {
        candidate = trimmedRaw;
      }
    } else {
      candidate = trimmedRaw;
    }

    if (!candidate) return null;
    const acc = getAccount(candidate);
    if (!acc || !acc.username) return null;
    return acc.username;
  } catch (e) {
    return null;
  }
}

function syncCurrentProfileToAccount() {
  const current = getCurrentUser();
  if (!current) return;
  const accounts = getAllAccounts();
  const acc = getAccount(current);
  if (!acc) return;

  if (!acc.profile) acc.profile = {};
  // Luôn đọc lại hồ sơ mới nhất từ localStorage trước khi lưu vào map tài khoản để tránh Stale State
  PROFILE_KEYS.forEach(k => {
    let val = null;
    try {
      const rawSpecific = localStorage.getItem(NS_PREFIX + k);
      if (rawSpecific !== null && rawSpecific !== undefined) {
        val = JSON.parse(rawSpecific);
      }
    } catch (e) { }
    if (val === null || val === undefined) {
      val = read(k);
    }
    if (val !== null && val !== undefined) {
      acc.profile[k] = val;
    }
  });

  // Đồng bộ danh sách trường yêu thích của riêng tài khoản
  let bmIds = [];
  let bmNames = [];
  try {
    const rawIds = localStorage.getItem('ns_bookmarked_school_ids') || localStorage.getItem('ns_favorite_school_ids');
    if (rawIds) {
      const parsedIds = JSON.parse(rawIds);
      if (Array.isArray(parsedIds)) bmIds = parsedIds;
    }
  } catch (e) { }
  try {
    const rawNames = localStorage.getItem('ns_bookmarked_schools');
    if (rawNames) {
      const parsedNames = JSON.parse(rawNames);
      if (Array.isArray(parsedNames)) bmNames = parsedNames;
    }
  } catch (e) { }
  acc.bookmarks = { ids: bmIds, names: bmNames };

  // Đồng bộ lịch sử trò chuyện của riêng tài khoản
  let chatSessions = [];
  try {
    const rawSessions = localStorage.getItem('ns_chat_sessions');
    if (rawSessions) {
      const parsedSessions = JSON.parse(rawSessions);
      if (Array.isArray(parsedSessions)) chatSessions = parsedSessions;
    }
  } catch (e) { }
  acc.chatSessions = chatSessions;
  acc.currentChatId = localStorage.getItem('ns_current_chat_id') || null;

  acc.updatedAt = new Date().toISOString();
  accounts[acc.username] = acc;
  saveAccountsMap(accounts);
}

// ĐĂNG KÝ: CHỈ CẦN TÊN ĐĂNG NHẬP VÀ MẬT KHẨU
function registerUser(username, password, options = {}) {
  username = (username || '').trim();
  password = (password || '').trim();

  if (!username) {
    return { success: false, message: 'Vui lòng nhập tên đăng nhập.' };
  }
  if (username.length < 3) {
    return { success: false, message: 'Tên đăng nhập cần ít nhất 3 ký tự.' };
  }
  if (!password) {
    return { success: false, message: 'Vui lòng nhập mật khẩu.' };
  }
  if (password.length < 3) {
    return { success: false, message: 'Mật khẩu cần ít nhất 3 ký tự.' };
  }

  const accounts = getAllAccounts();
  if (getAccount(username)) {
    return { success: false, message: 'Tên đăng nhập này đã được sử dụng. Vui lòng chọn tên khác.' };
  }

  // Luôn lưu lại tài khoản đang đăng nhập trước đó (nếu có) và dọn sạch phiên cũ trước khi tạo tài khoản mới
  const prevUser = getCurrentUser();
  if (prevUser) {
    syncCurrentProfileToAccount();
  }
  clearActiveSessionData();

  // Tài khoản mới luôn khởi tạo hồ sơ sạch từ đầu, không kế thừa dữ liệu phiên trước
  const currentProfile = {};
  const bmIds = [];
  const bmNames = [];
  const chatSessions = [];
  const currentChatId = null;

  accounts[username] = {
    username: username,
    password: password,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    profile: currentProfile,
    bookmarks: { ids: bmIds, names: bmNames },
    chatSessions: chatSessions,
    currentChatId: currentChatId
  };

  saveAccountsMap(accounts);
  localStorage.setItem('ns_current_user', username);
  if (typeof window !== 'undefined') window.currentUser = username;
  syncUnifiedProfile();
  if (typeof updateStepGateNavUI === 'function') updateStepGateNavUI();

  return {
    success: true,
    message: 'Đăng ký thành công! Tài khoản đã sẵn sàng sử dụng.',
    username: username
  };
}

// ĐĂNG NHẬP
function loginUser(username, password) {
  username = (username || '').trim();
  password = (password || '').trim();

  if (!username || !password) {
    return { success: false, message: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' };
  }

  const acc = getAccount(username);
  if (!acc || acc.password !== password) {
    return { success: false, message: 'Tên đăng nhập hoặc mật khẩu không chính xác.' };
  }

  // Đồng bộ tài khoản trước (nếu có) và dọn sạch phiên cũ trước khi nạp dữ liệu của tài khoản đăng nhập
  const prevUser = getCurrentUser();
  if (prevUser) {
    syncCurrentProfileToAccount();
  }
  clearActiveSessionData();

  // Nạp lại hồ sơ đã lưu từ tài khoản vào phiên làm việc hiện tại
  if (acc.profile && typeof acc.profile === 'object') {
    PROFILE_KEYS.forEach(k => {
      if (acc.profile[k] !== undefined && acc.profile[k] !== null) {
        save(k, acc.profile[k], false);
      }
    });
  }

  // Nạp bookmarks riêng của tài khoản
  if (acc.bookmarks && typeof acc.bookmarks === 'object') {
    const ids = Array.isArray(acc.bookmarks.ids) ? acc.bookmarks.ids : [];
    const names = Array.isArray(acc.bookmarks.names) ? acc.bookmarks.names : [];
    if (ids.length) {
      localStorage.setItem('ns_bookmarked_school_ids', JSON.stringify(ids));
      localStorage.setItem('ns_favorite_school_ids', JSON.stringify(ids));
    }
    if (names.length) {
      localStorage.setItem('ns_bookmarked_schools', JSON.stringify(names));
    }
  }

  // Nạp lịch sử chat riêng của tài khoản
  if (Array.isArray(acc.chatSessions) && acc.chatSessions.length) {
    localStorage.setItem('ns_chat_sessions', JSON.stringify(acc.chatSessions));
    localStorage.setItem('ns_chat_empty_init_v6', 'true');
  }
  if (acc.currentChatId) {
    localStorage.setItem('ns_current_chat_id', String(acc.currentChatId));
  }

  syncUnifiedProfile();

  // Lưu trạng thái đăng nhập chính thức
  localStorage.setItem('ns_current_user', acc.username);
  if (localStorage.getItem('ns_remember_username') !== 'false') {
    localStorage.setItem('ns_last_username', acc.username);
  }
  if (typeof window !== 'undefined') window.currentUser = acc.username;
  if (typeof updateStepGateNavUI === 'function') updateStepGateNavUI();

  return {
    success: true,
    message: 'Đăng nhập thành công! Đã nạp lại hồ sơ phân tích của bạn.',
    username: acc.username
  };
}

// ĐĂNG XUẤT
function logoutUser(redirectTo = 'dangnhap.html') {
  const activeUser = getCurrentUser();
  if (activeUser) {
    syncCurrentProfileToAccount();
    if (localStorage.getItem('ns_remember_username') !== 'false') {
      try { localStorage.setItem('ns_last_username', activeUser); } catch (e) { }
    }
  }
  localStorage.removeItem('ns_current_user');
  if (typeof window !== 'undefined') window.currentUser = null;
  try {
    sessionStorage.removeItem('ns_redirect_after_login');
  } catch (e) { }
  clearActiveSessionData();

  if (typeof renderAuthTopbar === 'function') renderAuthTopbar();
  if (typeof renderHomeAuthState === 'function') renderHomeAuthState();
  if (typeof renderSidebarUserProfile === 'function') renderSidebarUserProfile();

  if (redirectTo !== false) {
    const target = (typeof redirectTo === 'string' && redirectTo.trim()) ? redirectTo.trim() : 'dangnhap.html';
    window.location.replace(target);
  }
}

/**
 * BẢO VỆ & CHUẨN HÓA TRẠNG THÁI XÁC THỰC (BẮT BUỘC ĐĂNG NHẬP)
 * Mặc định khi mới vào web: chưa đăng nhập (currentUser === null).
 * Tự động dọn ns_current_user không hợp lệ hoặc username không còn trong ns_accounts.
 */
function enforceAuthGuard() {
  try {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('ns_current_user');
    const validUser = getCurrentUser();
    if (raw !== null && !validUser) {
      localStorage.removeItem('ns_current_user');
    }
    window.currentUser = validUser;
  } catch (err) {
    console.error('Lỗi Auth Guard:', err);
    if (typeof window !== 'undefined') window.currentUser = null;
  }
}

// Khởi chạy kiểm tra sạch phiên auth (không tự tạo phiên giả)
if (typeof window !== 'undefined') {
  enforceAuthGuard();
}

// Hàm đổi tên hiển thị (chỉ cập nhật ns_info.name; không giả mạo ns_current_user khi chưa đăng nhập)
function quickRenameProfile() {
  const loggedUser = getCurrentUser();
  const currentInfo = read('info') || {};
  const defaultName = (currentInfo.name && String(currentInfo.name).trim()) || loggedUser || '';
  const newName = prompt('Nhập tên hiển thị mới cho hồ sơ của bạn:', defaultName);
  if (!newName || !newName.trim()) return;
  const trimmed = newName.trim();

  const updatedInfo = Object.assign({}, currentInfo, { name: trimmed });
  save('info', updatedInfo, Boolean(loggedUser));

  if (typeof renderAuthTopbar === 'function') renderAuthTopbar();
  if (typeof renderHomeAuthState === 'function') renderHomeAuthState();
  if (typeof renderSidebarUserProfile === 'function') renderSidebarUserProfile();
  if (typeof showToast === 'function') {
    showToast('Đã cập nhật tên hiển thị thành: ' + trimmed, 'success');
  } else {
    alert('Đã cập nhật tên hiển thị thành: ' + trimmed);
  }
}

// Hàm xác nhận đặt lại toàn bộ hồ sơ
function confirmResetProfile() {
  if (confirm('Bạn có chắc chắn muốn đặt lại toàn bộ hồ sơ? Mọi điểm số, tính cách và mục tiêu đã nhập trên máy này sẽ bị xóa để bạn làm lại từ đầu.')) {
    if (typeof resetAllData === 'function') {
      resetAllData(false);
    } else {
      clearActiveSessionData();
    }
    alert('Đã đặt lại dữ liệu thành công! Trang sẽ tải lại.');
    location.reload();
  }
}

if (typeof window !== 'undefined') {
  window.clearActiveSessionData = clearActiveSessionData;
  window.getAllAccounts = getAllAccounts;
  window.getAccount = getAccount;
  window.getCurrentUser = getCurrentUser;
  window.syncCurrentProfileToAccount = syncCurrentProfileToAccount;
  window.registerUser = registerUser;
  window.loginUser = loginUser;
  window.logoutUser = logoutUser;
  window.enforceAuthGuard = enforceAuthGuard;
  window.quickRenameProfile = quickRenameProfile;
  window.confirmResetProfile = confirmResetProfile;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Hiển thị trạng thái tài khoản trên Topbar
function renderAuthTopbar() {
  const nav = document.querySelector('.topbar nav');
  if (!nav) return;

  const oldItem = nav.querySelector('.auth-nav-item');
  if (oldItem) oldItem.remove();
  const staticLink = nav.querySelector('.nav-auth-static');
  if (staticLink) staticLink.remove();

  const current = getCurrentUser();
  const authContainer = document.createElement('div');
  authContainer.className = 'auth-nav-item';

  const pathname = window.location.pathname.toLowerCase();
  const isDangNhap = pathname.endsWith('dangnhap.html') || pathname.endsWith('dang-nhap.html');

  if (current) {
    authContainer.innerHTML = `
      <a href="dangnhap.html" class="user-badge ${isDangNhap ? 'active' : ''}" title="Tài khoản đang đăng nhập">
        <span class="user-avatar-icon">👤</span>
        <span class="user-name-text">${escapeHtml(current)}</span>
      </a>
      <button type="button" class="auth-logout-btn" onclick="logoutUser()" title="Đăng xuất khỏi tài khoản">Đăng xuất</button>
    `;
  } else {
    authContainer.innerHTML = `
      <a href="dangnhap.html?tab=login" class="auth-login-link ${isDangNhap ? 'active' : ''}" title="Đăng nhập để lưu kết quả">
        <span>🔑</span> Đăng nhập
      </a>
      <a href="dangnhap.html?tab=register" class="auth-register-link" title="Đăng ký tài khoản mới">
        <span>✨</span> Đăng ký
      </a>
    `;
  }

  const resetBtn = nav.querySelector('.session-reset');
  if (resetBtn) {
    nav.insertBefore(authContainer, resetBtn);
  } else {
    nav.appendChild(authContainer);
  }
}

/**
 * Hiệu ứng Interactive Mouse Spotlight cao cấp (mượt mà 60fps với requestAnimationFrame)
 */
function initMouseSpotlight() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Bỏ qua nếu là thiết bị cảm ứng hoặc không hỗ trợ hover/chuột
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (isTouchDevice) return;

  // Kiểm tra nếu đã có overlay thì không tạo thêm
  let overlay = document.getElementById('mouseSpotlightOverlay');
  if (!overlay && document.body) {
    overlay = document.createElement('div');
    overlay.id = 'mouseSpotlightOverlay';
    overlay.style.cssText = 'position: fixed; inset: 0; pointer-events: none; z-index: 1; transition: opacity 0.3s ease; opacity: 1; background: radial-gradient(600px circle at var(--mouse-x, 50vw) var(--mouse-y, 50vh), rgba(99, 102, 241, 0.07), transparent 80%); will-change: background;';
    document.body.appendChild(overlay);
  }

  let rafId = null;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  function updateSpotlight() {
    if (overlay) {
      overlay.style.setProperty('--mouse-x', `${mouseX}px`);
      overlay.style.setProperty('--mouse-y', `${mouseY}px`);
    }
    rafId = null;
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (overlay && overlay.style.opacity === '0') {
      overlay.style.opacity = '1';
    }
    if (!rafId) {
      rafId = window.requestAnimationFrame(updateSpotlight);
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    if (overlay) {
      overlay.style.opacity = '0';
    }
  }, { passive: true });

  document.addEventListener('mouseenter', () => {
    if (overlay) {
      overlay.style.opacity = '1';
    }
  }, { passive: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    loadSharedProfileIfPresent();
    renderAuthTopbar();
    updateStepGateNavUI();
    renderIndexProgressBar();
    updateHomeShareButtonState();
    initMouseSpotlight();
  });
} else {
  loadSharedProfileIfPresent();
  renderAuthTopbar();
  updateStepGateNavUI();
  renderIndexProgressBar();
  updateHomeShareButtonState();
  initMouseSpotlight();
}

// ==========================================================================
// HỆ THỐNG XÁC THỰC 5 BƯỚC MỞ KHÓA KẾT QUẢ (STEP-GATE VALIDATION)
// ==========================================================================

/**
 * Kiểm tra trạng thái hoàn thành thực tế của 5 bước từ LocalStorage
 */
function getStepGateStatus() {
  // 1. Bước 1 - Thông tin cơ bản (thongtin.html)
  // TIÊU CHÍ DUY NHẤT: đã chọn tỉnh/thành phố hợp lệ (khớp điều kiện của thongtin.html)
  const info = (typeof read === 'function' ? read('info') : null) || {};
  const hasInfoName = typeof info.name === 'string' && info.name.trim().length > 0;
  const hasInfoProvince = typeof info.province === 'string' && info.province.trim().length > 0;
  const step1Done = hasInfoProvince;
  let step1Detail = 'Chưa nhập họ tên / thông tin';
  if (step1Done) {
    const parts = [];
    if (info.name && info.name.trim()) parts.push(info.name.trim());
    if (info.province && info.province.trim()) parts.push(info.province.trim());
    if (info.grade && info.grade.trim()) parts.push('Lớp ' + info.grade.trim());
    step1Detail = parts.length ? parts.join(' • ') : 'Đã nhập thông tin cơ bản';
  }

  // 2. Bước 2 - Điểm số môn học (diemso.html)
  const scores = (typeof read === 'function' ? read('scores') : null) || {};
  const validScores = Object.entries(scores).filter(([, v]) => v !== '' && v != null && !isNaN(Number(v)));
  const step2Done = validScores.length > 0;
  let step2Detail = 'Chưa nhập điểm môn học';
  if (step2Done) {
    const avg = (validScores.reduce((sum, [, v]) => sum + Number(v), 0) / validScores.length).toFixed(1);
    step2Detail = `${validScores.length} môn học (Điểm TB: ${avg})`;
  }

  // 3. Bước 3 - Sở thích & Đam mê (sothich.html)
  const hobbies = (typeof read === 'function' ? read('hobbies') : null) || {};
  const selectedHobbies = Array.isArray(hobbies.selected) ? hobbies.selected : [];
  const customList = Array.isArray(hobbies.customList) ? hobbies.customList.filter(Boolean) : [];
  const customHobby = (typeof hobbies.custom === 'string' && hobbies.custom.trim()) ? hobbies.custom.trim() : customList.join(', ');
  const step3Done = selectedHobbies.length > 0 || customHobby.length > 0;
  let step3Detail = 'Chưa chọn sở thích';
  if (step3Done) {
    if (selectedHobbies.length > 0) {
      step3Detail = `${selectedHobbies.length} sở thích đã chọn (${selectedHobbies.slice(0, 2).join(', ')}${selectedHobbies.length > 2 ? '...' : ''})`;
    } else {
      step3Detail = `Sở thích riêng: "${customHobby.slice(0, 30)}..."`;
    }
  }

  // 4. Bước 4 - Tính cách (tinhcach.html)
  // TIÊU CHÍ: Đã có kết quả mbti4 hoặc mbtiType hoặc mbtiData hoặc riasecTopCode hoặc đã hoàn thành trắc nghiệm
  const personalityAnswers = typeof read === 'function' ? read('personalityAnswers') : null;
  const mbti4 = normalizeMbti4(typeof read === 'function' ? read('mbti4') : null);
  const mbtiType = typeof read === 'function' ? read('mbtiType') : null;
  const mbtiData = typeof read === 'function' ? read('mbtiData') : null;
  const riasecTopCode = typeof read === 'function' ? read('riasecTopCode') : null;
  const riasecScores = typeof read === 'function' ? read('riasecScores') : null;

  const hasHollandCode = Boolean(riasecTopCode || (mbtiData && (mbtiData.riasecTopCode || (mbtiData.riasec && mbtiData.riasec.topCode))));
  const hasMbtiType = Boolean(mbti4) ||
    Boolean(normalizeMbti4(mbtiType)) ||
    Boolean(mbtiData && (normalizeMbti4(mbtiData.mbti4) || normalizeMbti4(mbtiData.type)));
  const hasAnswers = (Array.isArray(personalityAnswers) && personalityAnswers.filter(x => x !== null && x !== undefined).length >= 10);

  const step4Done = hasMbtiType || hasHollandCode || Boolean(mbtiData) || Boolean(riasecScores) || hasAnswers;
  let step4Detail = 'Chưa làm trắc nghiệm tính cách';
  if (step4Done) {
    const resolvedMbti4 = mbti4 || normalizeMbti4(mbtiType) || (mbtiData && (normalizeMbti4(mbtiData.mbti4) || normalizeMbti4(mbtiData.type))) || '';
    const hollandCode = riasecTopCode || (mbtiData && (mbtiData.riasecTopCode || (mbtiData.riasec && mbtiData.riasec.topCode))) || '';
    const badges = [];
    if (resolvedMbti4) badges.push(`MBTI: ${resolvedMbti4}`);
    if (hollandCode) badges.push(`Holland: ${hollandCode}`);
    if (!badges.length) badges.push(mbtiType || (mbtiData && mbtiData.type) || 'RIASEC');
    const trait = resolvedMbti4 && typeof MBTI_INFO !== 'undefined' && MBTI_INFO[resolvedMbti4]
      ? ` - ${MBTI_INFO[resolvedMbti4].title}`
      : ((mbtiData && mbtiData.title) ? ` - ${mbtiData.title}` : (mbtiData && mbtiData.name ? ` - ${mbtiData.name}` : ''));
    step4Detail = `[${badges.join(' · ')}]${trait} (Đã hoàn thành trắc nghiệm tính cách)`;
  }

  // 5. Bước 5 - Mục tiêu & Nguyện vọng (muctieu.html)
  const goals = (typeof read === 'function' ? read('goals') : null) || {};
  const academicProfile = (typeof read === 'function' ? read('academicProfile') : null) || {};
  const dreamMajor = typeof goals.dreamMajor === 'string' ? goals.dreamMajor.trim() : '';
  const dreamSchool = typeof goals.dreamSchool === 'string' ? goals.dreamSchool.trim() : '';
  const dreamCareer = typeof goals.dreamCareer === 'string' ? goals.dreamCareer.trim() : '';
  const dreamGoal = typeof goals.dreamGoal === 'string' ? goals.dreamGoal.trim() : '';
  const admissionCombo = safeString(goals.targetCombo || goals.admissionCombo || academicProfile.targetCombo || academicProfile.admissionCombo, '');
  const langCertNote = safeString(goals.langCertNote || academicProfile.langCertNote, '');
  const budgetLabel = safeString(goals.budgetLabel || (goals.studyAbroadDetail && goals.studyAbroadDetail.budgetLabel) || academicProfile.budgetLabel, '');
  const budgetUsd = normalizeNullableNumber(
    goals.abroadBudget !== undefined
      ? goals.abroadBudget
      : (academicProfile.abroadBudget !== undefined
        ? academicProfile.abroadBudget
        : (goals.budgetUsdPerYear !== undefined ? goals.budgetUsdPerYear : academicProfile.budgetUsdPerYear))
  );
  const admissionMethods = Array.isArray(goals.admissionMethods) ? goals.admissionMethods : [];
  const selectedMajors = Array.isArray(goals.selected) ? goals.selected : [];
  const goalsOther = typeof goals.other === 'string' ? goals.other.trim() : '';
  const studyAbroadDetail = goals.studyAbroadDetail || {};
  const resolvedStudyPath = resolveStudyPath(goals, academicProfile, null);
  const isAbroad = resolvedStudyPath === 'du-hoc';
  const abroadCountry = isAbroad
    ? safeString(
      goals.abroadCountry ||
      goals.studyAbroadCountry ||
      academicProfile.abroadCountry ||
      academicProfile.studyAbroadCountry ||
      academicProfile.country ||
      studyAbroadDetail.country,
      ''
    )
    : '';
  const gpaThpt = normalizeNullableNumber(academicProfile.gpaThpt != null ? academicProfile.gpaThpt : (goals.gpaThpt != null ? goals.gpaThpt : goals.gpaHocBa));
  const expectedComboScore = normalizeNullableNumber(academicProfile.expectedComboScore != null ? academicProfile.expectedComboScore : goals.expectedComboScore);
  const ieltsVal = normalizeNullableNumber(academicProfile.ielts != null ? academicProfile.ielts : goals.ielts);
  const satVal = normalizeNullableNumber(academicProfile.sat != null ? academicProfile.sat : goals.sat);
  const hasAcademicInput = Boolean(gpaThpt !== null || (!isAbroad && (expectedComboScore !== null || admissionCombo || langCertNote)) || ieltsVal !== null || (isAbroad && (satVal !== null || abroadCountry || budgetLabel || budgetUsd !== null)));
  // Bước 5 là TUỲ CHỌN: học sinh chưa có mục tiêu vẫn phải xem được kết quả.
  // Đánh dấu hoàn thành khi đã có mục tiêu HOẶC hồ sơ năng lực HOẶC khi trang Mục tiêu đã được lưu với cờ noGoal.
  const step5Done = Boolean(dreamMajor || dreamSchool || dreamCareer || dreamGoal || admissionMethods.length > 0 || selectedMajors.length > 0 || goalsOther || isAbroad || hasAcademicInput) || goals.noGoal === true;
  let step5Detail = 'Chưa đặt mục tiêu ngành nghề';
  if (step5Done) {
    const abroadText = isAbroad ? (abroadCountry ? `Du học ${abroadCountry}` : 'Đi du học / Quốc tế') : 'Học trong nước';
    const academicParts = [];
    if (isAbroad) academicParts.push(abroadText);
    if (!isAbroad && admissionCombo) academicParts.push(`Khối ${admissionCombo}`);
    if (gpaThpt !== null) academicParts.push(`GPA ${gpaThpt}`);
    if (!isAbroad && expectedComboScore !== null) academicParts.push(`Tổ hợp ${expectedComboScore}đ`);
    if (ieltsVal !== null) academicParts.push(`IELTS ${ieltsVal}`);
    if (isAbroad && satVal !== null) academicParts.push(`SAT ${satVal}`);
    if (isAbroad && budgetLabel) academicParts.push(budgetLabel);
    const primary = dreamMajor || dreamCareer || (selectedMajors.length ? selectedMajors[0] : '') || dreamSchool || abroadText || (academicParts.length ? academicParts.join(' · ') : 'Đã cập nhật hồ sơ');
    const extras = [];
    if (dreamSchool && primary !== dreamSchool) extras.push(dreamSchool);
    if (academicParts.length && primary !== academicParts.join(' · ')) extras.push(academicParts.join(' · '));
    step5Detail = `Mục tiêu: ${primary}${extras.length ? ' • ' + extras.join(' • ') : ''}`;
  }

  const step6Done = (() => {
    try { return localStorage.getItem('ns_step6_viewed') === 'true'; } catch (e) { return false; }
  })();

  const steps = [
    {
      step: 1,
      id: 'step_info',
      title: 'Bước 1: Thông tin cơ bản',
      subtitle: 'Họ tên, tỉnh thành và khối lớp đang học',
      url: 'thongtin.html',
      completed: step1Done,
      done: step1Done,
      detail: step1Detail
    },
    {
      step: 2,
      id: 'step_scores',
      title: 'Bước 2: Điểm số môn học',
      subtitle: 'Điểm các môn học thế mạnh theo GDPT 2018',
      url: 'diemso.html',
      completed: step2Done,
      done: step2Done,
      detail: step2Detail
    },
    {
      step: 3,
      id: 'step_hobbies',
      title: 'Bước 3: Sở thích & Đam mê',
      subtitle: 'Lĩnh vực nghề nghiệp bạn hứng thú khám phá',
      url: 'sothich.html',
      completed: step3Done,
      done: step3Done,
      detail: step3Detail
    },
    {
      step: 4,
      id: 'step_personality',
      title: 'Bước 4: Trắc nghiệm tính cách',
      subtitle: '12 tình huống học đường đo lường MBTI & Holland (RIASEC)',
      url: 'tinhcach.html',
      completed: step4Done,
      done: step4Done,
      detail: step4Detail
    },
    {
      step: 5,
      id: 'step_goals',
      title: 'Bước 5: Mục tiêu & Nguyện vọng',
      subtitle: 'Ngành học mơ ước, trường đại học & phương thức xét tuyển',
      url: 'muctieu.html',
      completed: step5Done,
      done: step5Done,
      detail: step5Detail
    },
    {
      step: 6,
      id: 'step_result',
      title: 'Bước 6: Kết quả AI',
      subtitle: 'Xem gợi ý ngành, trường đại học & lộ trình phát triển',
      url: 'ketqua.html',
      completed: step6Done,
      done: step6Done,
      detail: step6Done ? 'Đã xem báo cáo phân tích kết quả AI' : 'Chưa xem báo cáo kết quả AI'
    }
  ];

  const completedCount = steps.filter(s => s.completed).length;
  const totalStepsCount = steps.length; // 6 bước định hướng
  const isAllCompleted = completedCount === totalStepsCount;
  const isMinRequired = Boolean(step1Done && step2Done && step4Done);
  const firstIncompleteStep = steps.find(s => !s.completed) || null;

  return {
    isAllCompleted,
    isMinRequired,
    completedCount,
    totalSteps: totalStepsCount,
    percentage: Math.round((completedCount / totalStepsCount) * 100),
    firstIncompleteStep,
    steps
  };
}

/**
 * Hàm kiểm tra boolean nhanh
 */
function checkAllStepsCompleted() {
  return getStepGateStatus().isAllCompleted;
}

/**
 * Render khung thông báo khóa & bảng Checklist 5 bước trên trang Kết quả (ketqua.html)
 */
function renderStepGateLockedView(containerId = 'stepGateLockedSection', status = null) {
  const container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
  if (!container) return;

  if (!status) status = getStepGateStatus();

  // Nếu đã đạt 3 bước tối thiểu nhưng chưa hoàn thành đủ 5 bước: hiển thị banner nhắc nhở
  if (status.isMinRequired && !status.isAllCompleted) {
    container.innerHTML = `
      <div class="step-gate-partial-banner" style="background: rgba(245, 158, 11, 0.12); border: 1.5px solid rgba(245, 158, 11, 0.4); border-radius: 12px; padding: 14px 18px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 12px; max-width: 650px;">
          <span style="font-size: 24px;">⚠️</span>
          <div>
            <div style="font-weight: 700; color: #fbbf24; font-size: 14.5px;">Bạn chưa hoàn thành đủ 5 bước. Kết quả phân tích có thể chưa đầy đủ.</div>
            <div style="font-size: 13px; color: #cbd5e1; margin-top: 3px;">
              Hãy hoàn thành <strong>[Bước 3: Sở thích]</strong> và <strong>[Bước 5: Mục tiêu]</strong> để có phân tích chính xác hơn.
            </div>
          </div>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <a href="sothich.html" class="btn secondary" style="font-size: 13px; padding: 7px 14px; border-radius: 8px; font-weight: 600; background: rgba(245, 158, 11, 0.15); border-color: #f59e0b; color: #fde68a;">
            🎯 Bước 3: Sở thích →
          </a>
          <a href="muctieu.html" class="btn secondary" style="font-size: 13px; padding: 7px 14px; border-radius: 8px; font-weight: 600; background: rgba(99, 102, 241, 0.2); border-color: #818cf8; color: #e0e7ff;">
            🚀 Bước 5: Mục tiêu →
          </a>
        </div>
      </div>
    `;
    return;
  }

  const { completedCount, totalSteps, percentage, firstIncompleteStep, steps } = status;

  container.innerHTML = `
    <div class="step-gate-card glass">
      <div class="step-gate-header">
        <div class="step-gate-lock-icon">🔒</div>
        <div class="step-gate-header-content">
          <span class="step-gate-pill">HỆ THỐNG XÁC THỰC 5 BƯỚC • STEP-GATE VALIDATION</span>
          <h2 class="step-gate-title">🔒 Vui lòng hoàn thành tối thiểu 3 bước (1, 2, 4) để mở khóa Kết quả phân tích từ NS AI</h2>
          <p class="step-gate-lead">
            Để bảo đảm tính khoa học chuẩn GDPT 2018 và mô hình Holland (RIASEC), thuật toán NS AI yêu cầu tích hợp tối thiểu <strong>3 trụ cột dữ liệu</strong> (Bước 1: Thông tin, Bước 2: Điểm số, Bước 4: Tính cách MBTI). Vui lòng hoàn thiện các bước bắt buộc còn thiếu để mở khóa kết quả.
          </p>
        </div>
      </div>

      <!-- THANH TIẾN ĐỘ -->
      <div class="step-gate-progress-card">
        <div class="step-gate-progress-meta">
          <span class="step-gate-progress-label">Tiến độ hoàn thiện hồ sơ: <strong>${completedCount}/${totalSteps} bước</strong></span>
          <span class="step-gate-progress-percent">${percentage}%</span>
        </div>
        <div class="step-gate-progress-track">
          <div class="step-gate-progress-fill" style="width: ${percentage}%;"></div>
        </div>
      </div>

      <!-- CHECKLIST 5 BƯỚC -->
      <div class="step-gate-checklist">
        ${steps.map(s => `
          <div class="step-gate-row ${s.completed ? 'is-completed' : 'is-pending'}">
            <div class="step-gate-row-icon">
              ${s.completed ? '✅' : '⏳'}
            </div>
            <div class="step-gate-row-main">
              <div class="step-gate-row-top">
                <span class="step-gate-row-title">${s.title} ${(s.step === 1 || s.step === 2 || s.step === 4) ? '<span style="font-size:0.75rem;padding:2px 6px;background:rgba(239,68,68,0.2);color:#fca5a5;border-radius:4px;margin-left:6px;">Bắt buộc</span>' : '<span style="font-size:0.75rem;padding:2px 6px;background:rgba(59,130,246,0.2);color:#93c5fd;border-radius:4px;margin-left:6px;">Khuyến khích</span>'}</span>
                <span class="step-gate-row-status ${s.completed ? 'status-done' : 'status-pending'}">
                  ${s.completed ? '✅ Đã hoàn thành' : '⏳ Chưa hoàn thành'}
                </span>
              </div>
              <div class="step-gate-row-desc">${s.subtitle}</div>
              <div class="step-gate-row-detail">
                ${s.completed ? `<span class="detail-done">📋 ${escapeHtml(s.detail)}</span>` : `<span class="detail-missing">⚠️ ${escapeHtml(s.detail)}</span>`}
              </div>
            </div>
            <div class="step-gate-row-btn">
              ${s.completed
      ? `<a href="${s.url}" class="btn-step-action btn-step-edit" title="Chỉnh sửa lại dữ liệu ${s.title}">✏️ Sửa lại</a>`
      : `<a href="${s.url}" class="btn-step-action btn-step-start pulse-gate" title="Bấm để hoàn thành ngay ${s.title}">👉 Hoàn thành ngay</a>`
    }
            </div>
          </div>
        `).join('')}
      </div>

      <!-- KHU VỰC ĐIỀU HƯỚNG CUỐI KHUNG -->
      <div class="step-gate-action-footer">
        ${firstIncompleteStep ? `
          <a href="${firstIncompleteStep.url}" class="btn primary btn-step-gate-primary">
            🚀 Đi tới bước tiếp theo cần làm: ${firstIncompleteStep.title} &rarr;
          </a>
        ` : ''}
      </div>
    </div>
  `;
}

/**
 * Cập nhật trạng thái khóa/mở khóa trên thanh điều hướng (<nav>) và trang chủ (index.html)
 */
function updateStepGateNavUI() {
  try {
    const status = getStepGateStatus();

    // 1. Cập nhật trên tất cả các thẻ menu (<nav>)
    const total = status.totalSteps || 6;
    const navLinks = document.querySelectorAll('header.topbar nav a, nav a');
    navLinks.forEach(link => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      if (href.endsWith('ketqua.html') || href.endsWith('ket-qua.html')) {
        if (!status.isMinRequired) {
          link.innerHTML = '<i data-lucide="lock"></i> Kết quả';
          link.classList.add('nav-gate-locked');
          link.classList.remove('nav-gate-unlocked');
          link.title = `Chưa mở khóa kết quả: Cần hoàn thành tối thiểu 3 bước (1, 2, 4) (Hiện tại: ${status.completedCount}/${total} bước)`;
        } else if (!status.isAllCompleted) {
          link.innerHTML = '<i data-lucide="bar-chart-2"></i> Kết quả';
          link.classList.add('nav-gate-unlocked');
          link.classList.remove('nav-gate-locked');
          link.title = `Đã đạt điều kiện tối thiểu (${status.completedCount}/${total} bước) - Sẵn sàng xem kết quả`;
        } else {
          link.innerHTML = '<i data-lucide="check-circle-2"></i> Kết quả';
          link.classList.add('nav-gate-unlocked');
          link.classList.remove('nav-gate-locked');
          link.title = `Đã hoàn thành đủ ${total} bước - Sẵn sàng xem kết quả phân tích AI`;
        }
      }
    });

    // 2. Cập nhật trên mục "06 Kết quả từ AI" trên Trang chủ (index.html)
    const homeProcessLink = document.querySelector('.process-grid a[href*="ketqua.html"], .process-grid a[href*="ket-qua.html"]');
    if (homeProcessLink) {
      if (!status.isMinRequired) {
        homeProcessLink.innerHTML = `<strong><i data-lucide="lock"></i> 06</strong><span>Kết quả (Cần 3 bước)</span>`;
        homeProcessLink.classList.add('home-gate-locked');
        homeProcessLink.classList.remove('home-gate-unlocked');
        homeProcessLink.title = `Chưa mở khóa: Hoàn thành tối thiểu 3 bước (1, 2, 4) để xem kết quả (${status.completedCount}/${total} bước)`;
      } else if (!status.isAllCompleted) {
        homeProcessLink.innerHTML = `<strong>06</strong><span>Kết quả (${status.completedCount}/${total})</span>`;
        homeProcessLink.classList.add('home-gate-unlocked');
        homeProcessLink.classList.remove('home-gate-locked');
        homeProcessLink.title = `Đã mở khóa kết quả: Hoàn thành ${status.completedCount}/${total} bước (Đã đủ 3 bước tối thiểu)!`;
      } else {
        homeProcessLink.innerHTML = `<strong>06 <span style="color: #10b981; font-size: 13px;" title="Đã hoàn thành">✓</span></strong><span>Kết quả AI</span>`;
        homeProcessLink.classList.add('home-gate-unlocked');
        homeProcessLink.classList.remove('home-gate-locked');
        homeProcessLink.title = 'Đã mở khóa toàn bộ kết quả phân tích!';
      }
    }

    // 3. Hiển thị tiến độ hoàn thành trên các bước 01 - 05 trong .process-grid của index.html
    const stepHrefs = ['thongtin', 'diemso', 'sothich', 'tinhcach', 'muctieu'];
    stepHrefs.forEach((hrefKey, idx) => {
      const st = status.steps[idx];
      if (!st) return;
      const gridItem = document.querySelector(`.process-grid a[href*="${hrefKey}"]`);
      if (gridItem) {
        const strong = gridItem.querySelector('strong');
        if (strong) {
          const numStr = `0${idx + 1}`;
          if (st.completed) {
            strong.innerHTML = `${numStr} <span style="color: #10b981; font-size: 13px;" title="Đã hoàn thành">✓</span>`;
            gridItem.classList.add('step-completed');
          } else {
            strong.innerHTML = numStr;
            gridItem.classList.remove('step-completed');
          }
        }
      }
    });
    if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    // 4. Cập nhật Overall Progress Bar trên index.html nếu có
    renderIndexProgressBar();
  } catch (err) {
    console.error('Lỗi khi cập nhật Step-Gate UI:', err);
  }
}

/**
 * Render thanh tiến độ hoàn thành hồ sơ (Overall Progress Bar) trên trang chủ index.html
 */
function renderIndexProgressBar() {
  var bar = document.getElementById('overallProgressBar');
  if (!bar) return;
  var status = getStepGateStatus();
  var total = status.totalSteps || 6;
  var completed = status.steps.filter(function (s) { return s.done || s.completed; }).length;
  var pct = Math.round((completed / total) * 100);
  bar.style.display = 'block';
  var fillEl = document.getElementById('progressFill');
  var percentEl = document.getElementById('progressPercent');
  var noteEl = document.getElementById('progressNote');
  if (fillEl) fillEl.style.width = pct + '%';
  if (percentEl) percentEl.textContent = pct + '%';
  var note = '';
  if (pct === 0) note = 'Hãy bắt đầu với Bước 1: Nhập thông tin cơ bản';
  else if (completed < total) note = 'Bạn đã hoàn thành ' + completed + '/' + total + ' bước. Hoàn thành ' + (total - completed) + ' bước còn lại để đạt 100%!';
  else {
    note = '🎉 Chúc mừng bạn đã hoàn tất ' + total + '/' + total + ' bước! ' +
      '<div style="margin-top: 10px; display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;">' +
      '<button type="button" onclick="generateShareableUrl()" class="btn-secondary" style="padding: 7px 16px; border-radius: 10px; font-weight: 600; font-size: 0.85rem; cursor: pointer;">🔗 Tạo link chia sẻ kết quả</button>' +
      '<a href="ketqua.html" class="btn-primary" style="text-decoration: none; padding: 7px 18px; border-radius: 10px; font-weight: 600; font-size: 0.85rem; display: inline-flex; align-items: center; gap: 6px;"><i data-lucide="rocket"></i> Xem kết quả phân tích →</a>' +
      '</div>';
  }
  if (noteEl) noteEl.innerHTML = note;
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  // Cập nhật trạng thái nút chia sẻ trên toolbar trang chủ
  updateHomeShareButtonState();
}

/**
 * Cập nhật trạng thái nút tạo link chia sẻ trên thanh công cụ trang chủ index.html
 */
function updateHomeShareButtonState() {
  const btn = document.getElementById('homeShareBtn');
  if (!btn) return;

  const status = typeof getStepGateStatus === 'function' ? getStepGateStatus() : { isMinRequired: false, isAllCompleted: false, completedCount: 0, totalSteps: 6 };
  const total = status.totalSteps || 6;

  if (!status.isMinRequired || status.completedCount < 3) {
    btn.innerHTML = '<i data-lucide="lock"></i> Tạo link kết quả';
    btn.title = `Chưa hoàn thành đủ bước: Cần tối thiểu 3 bước (1, 2, 4) để tạo link chia sẻ kết quả. Hiện bạn mới hoàn thành ${status.completedCount}/${total} bước. Bấm để xem hướng dẫn.`;
    btn.style.opacity = '0.65';
    btn.style.background = 'rgba(255, 255, 255, 0.08)';
    btn.style.borderColor = 'rgba(255, 255, 255, 0.2)';
    btn.style.boxShadow = 'none';
  } else {
    btn.innerHTML = '🔗 Tạo link chia sẻ kết quả';
    btn.title = status.isAllCompleted
      ? `Đã hoàn tất trọn vẹn ${total}/${total} bước - Bấm để tạo link chia sẻ kết quả đầy đủ!`
      : `Đã hoàn thành ${status.completedCount}/${total} bước - Bấm để tạo link chia sẻ kết quả`;
    btn.style.opacity = '1';
    btn.style.background = 'linear-gradient(135deg, #0284c7, #6366f1)';
    btn.style.borderColor = 'rgba(56, 189, 248, 0.6)';
    btn.style.boxShadow = '0 4px 16px rgba(14, 165, 233, 0.4)';
  }
  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

// Tự động dọn dẹp dữ liệu trắc nghiệm tính cách không hợp lệ (ví dụ: mảng chữ cái demo cũ)
(function sanitizePersonalityData() {
  try {
    // Nếu đã có mbti4, mbtiData hoặc riasecScores hợp lệ, TUYỆT ĐỐI không xóa
    if (read('mbti4') || read('mbtiData') || read('riasecScores') || read('riasecTopCode')) {
      return;
    }

    const rawAnswers = read('personalityAnswers');
    if (rawAnswers) {
      // Chỉ dọn dẹp nếu dữ liệu chứa kiểu không phải số (như 'A', 'B' từ demo cũ) hoặc NaN
      // Hỗ trợ cả 0-4 (SJT cũ) lẫn 1-5 (RIASEC Likert mới)
      const hasInvalidElements = Array.isArray(rawAnswers) && rawAnswers.some(a => typeof a !== 'number' || isNaN(a) || a < 0 || a > 5);
      if (!Array.isArray(rawAnswers) || hasInvalidElements) {
        localStorage.removeItem(NS_PREFIX + 'personalityAnswers');
        localStorage.removeItem(NS_PREFIX + 'mbtiType');
        localStorage.removeItem(NS_PREFIX + 'mbtiData');
        localStorage.removeItem(NS_PREFIX + 'personalityCustomAnswers');

        // Dọn dẹp trong object tổng hợp nếu có
        const rawUnified = localStorage.getItem(UNIFIED_PROFILE_KEY);
        if (rawUnified) {
          try {
            const u = JSON.parse(rawUnified);
            if (u && u.personality) {
              u.personality.answers = [];
              u.personality.customAnswers = {};
              u.personality.mbtiType = null;
              u.personality.mbtiData = null;
              const updated = JSON.stringify(u);
              localStorage.setItem(UNIFIED_PROFILE_KEY, updated);
              localStorage.setItem(ALT_PROFILE_KEY, updated);
            }
          } catch (e) { }
        }
      }
    }
  } catch (e) { }
})();

// ==========================================================================
// NGUỒN SỰ THẬT DUY NHẤT VỀ TIẾN ĐỘ 5 BƯỚC
// Trước đây tồn tại SONG SONG 2 bộ tiêu chí (getStepGateStatus và isStepCompleted)
// khiến stepper báo "✓ hoàn thành" nhưng trang Kết quả vẫn khóa. Từ nay
// isStepCompleted() chỉ ủy quyền cho getStepGateStatus() — sửa 1 chỗ là đổi tất cả.
// ==========================================================================
function isStepCompleted(stepNum) {
  try {
    const status = getStepGateStatus();
    if (stepNum === 6) return status.isAllCompleted;
    const found = status.steps.find(s => s.step === stepNum);
    return !!(found && found.completed);
  } catch (e) {
    return false;
  }
}

// Hiển thị thanh tiến trình 6 bước định hướng (Stepper trực quan & hài hòa)
function renderOrientationStepper() {
  const pathname = window.location.pathname.toLowerCase();
  const stepMap = [
    { page: 'thongtin.html', alt: 'thong-tin.html', step: 1, label: 'Thông tin' },
    { page: 'diemso.html', alt: 'diem-so.html', step: 2, label: 'Điểm số' },
    { page: 'sothich.html', alt: 'so-thich.html', step: 3, label: 'Sở thích' },
    { page: 'tinhcach.html', alt: 'tinh-cach.html', step: 4, label: 'Tính cách' },
    { page: 'muctieu.html', alt: 'muc-tieu.html', step: 5, label: 'Mục tiêu' },
    { page: 'ketqua.html', alt: 'ket-qua.html', step: 6, label: 'Kết quả' }
  ];

  const matched = stepMap.find(s => pathname.endsWith(s.page) || pathname.endsWith(s.alt));
  if (!matched) return;

  const currentStep = matched.step;
  const mainEl = document.querySelector('main.page');
  if (!mainEl) return;

  if (mainEl.querySelector('.orientation-stepper')) return;

  const stepperNav = document.createElement('nav');
  stepperNav.className = 'orientation-stepper';
  stepperNav.setAttribute('aria-label', 'Tiến trình các bước định hướng');

  let html = '<div class="stepper-container">';
  stepMap.forEach((item, idx) => {
    const isDone = isStepCompleted(item.step);
    const isActive = item.step === currentStep;

    let itemClass = 'step-item';
    if (isActive) {
      itemClass += ' active';
    } else if (isDone) {
      itemClass += ' completed';
    }

    // Chỉ hiển thị dấu tích ✓ khi ĐÃ THỰC SỰ HOÀN THÀNH dữ liệu và không phải trang hiện tại.
    // Nếu chưa hoàn thành: hiển thị số thứ tự bước (1, 2, 3...)
    const numDisplay = (!isActive && isDone) ? '✓' : item.step;

    html += `
      <a href="${item.page}" class="${itemClass}" title="Bước ${item.step}: ${item.label} (${isDone ? 'Đã hoàn thành' : 'Chưa nhập dữ liệu'})">
        <span class="step-num">${numDisplay}</span>
        <span class="step-label">${item.label}</span>
      </a>
    `;

    if (idx < stepMap.length - 1) {
      // Đường nối chỉ đổi màu sáng xanh khi bước đó đã thực sự hoàn thành
      const lineClass = isDone ? 'step-line filled' : 'step-line';
      html += `<div class="${lineClass}"></div>`;
    }
  });
  html += '</div>';

  stepperNav.innerHTML = html;
  mainEl.insertBefore(stepperNav, mainEl.firstChild);
}

// Thông báo Toast nhỏ nhắn, tinh tế thay cho alert thô cứng
function showToast(message, type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// Quản lý thu gọn / mở rộng thanh Topbar điều hướng
function isTopbarCollapsed() {
  try {
    const saved = localStorage.getItem('ns_topbar_collapsed');
    // Mặc định ban đầu luôn là thu gọn sẵn
    if (saved === null) return true;
    return saved === 'true';
  } catch (e) {
    return true;
  }
}

function setTopbarCollapsed(collapsed) {
  try {
    localStorage.setItem('ns_topbar_collapsed', collapsed ? 'true' : 'false');
  } catch (e) { }
}

function updateTopbarUI(collapsed) {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;
  const nav = topbar.querySelector('nav');
  const btn = document.getElementById('btnToggleTopbar');
  const badge = topbar.querySelector('.topbar-current-badge');

  if (collapsed) {
    topbar.classList.add('topbar-collapsed');
    if (nav) nav.classList.add('nav-collapsed');
    if (btn) {
      btn.classList.add('btn-collapsed');
      btn.title = 'Mở rộng thanh điều hướng';
      btn.setAttribute('aria-expanded', 'false');
      const icon = btn.querySelector('.btn-toggle-icon');
      const text = btn.querySelector('.btn-toggle-text');
      if (icon && text) {
        icon.textContent = '☰';
        text.textContent = 'Menu';
      } else {
        btn.innerHTML = '<span class="btn-toggle-icon">☰</span> <span class="btn-toggle-text">Menu</span>';
      }
    }
    if (badge) badge.style.display = 'inline-flex';
  } else {
    topbar.classList.remove('topbar-collapsed');
    if (nav) nav.classList.remove('nav-collapsed');
    if (btn) {
      btn.classList.remove('btn-collapsed');
      btn.title = 'Thu gọn thanh điều hướng';
      btn.setAttribute('aria-expanded', 'true');
      const icon = btn.querySelector('.btn-toggle-icon');
      const text = btn.querySelector('.btn-toggle-text');
      if (icon && text) {
        icon.textContent = '▴';
        text.textContent = 'Thu gọn';
      } else {
        btn.innerHTML = '<span class="btn-toggle-icon">▴</span> <span class="btn-toggle-text">Thu gọn</span>';
      }
    }
    if (badge) badge.style.display = 'none';
  }
}

function toggleTopbarNav(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
  }
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;
  const isCurrentlyCollapsed = topbar.classList.contains('topbar-collapsed');
  const next = !isCurrentlyCollapsed;
  setTopbarCollapsed(next);
  updateTopbarUI(next);
}

function initCollapsibleTopbar() {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;
  const nav = topbar.querySelector('nav');
  if (!nav) return;

  // Nếu nút đã tồn tại, không tạo lại để tránh ghi đè thao tác của người dùng
  if (document.getElementById('btnToggleTopbar')) {
    return;
  }

  // Xác định nhãn trang hiện tại
  let pageTitle = 'Trang chủ';
  const activeLink = nav.querySelector('a.active');
  if (activeLink) {
    pageTitle = activeLink.textContent.trim();
  } else {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('thongtin') || p.includes('thong-tin')) pageTitle = 'Thông tin';
    else if (p.includes('diemso') || p.includes('diem-so')) pageTitle = 'Điểm số';
    else if (p.includes('sothich') || p.includes('so-thich')) pageTitle = 'Sở thích';
    else if (p.includes('tinhcach') || p.includes('tinh-cach')) pageTitle = 'Tính cách';
    else if (p.includes('muc-tieu') || p.includes('muctieu')) pageTitle = 'Mục tiêu';
    else if (p.includes('truong-hoc') || p.includes('truonghoc')) pageTitle = 'Trường học';
    else if (p.includes('ketqua') || p.includes('ket-qua')) pageTitle = 'Kết quả';
    else if (p.includes('chatbot')) pageTitle = 'Chatbot';
    else if (p.includes('dangnhap') || p.includes('dang-nhap')) pageTitle = 'Đăng nhập';
  }

  const toggleWrap = document.createElement('div');
  toggleWrap.className = 'topbar-toggle-wrap';
  toggleWrap.innerHTML = `
    <span class="topbar-current-badge" style="display: none;">📍 ${escapeHtml(pageTitle)}</span>
    <button type="button" id="btnToggleTopbar" class="btn-toggle-topbar" onclick="toggleTopbarNav(event)" title="Thu gọn thanh điều hướng" aria-label="Thu gọn hoặc mở rộng thanh điều hướng" aria-expanded="false">
      <span class="btn-toggle-icon">▴</span>
      <span class="btn-toggle-text">Thu gọn</span>
    </button>
  `;

  topbar.appendChild(toggleWrap);

  const btn = document.getElementById('btnToggleTopbar');
  if (btn) {
    btn.addEventListener('click', toggleTopbarNav);
  }

  // Khi click vào bất kỳ liên kết nào trong menu -> tự động chuyển về thu gọn sẵn cho trang tiếp theo
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      setTopbarCollapsed(true);
    });
  });

  // Áp dụng trạng thái thu gọn mặc định
  updateTopbarUI(isTopbarCollapsed());
}

// Khi xoay dọc hoặc resize màn hình về dạng dọc: tự động thu gọn nếu đang mở
let lastViewportWidth = window.innerWidth;
function handleTopbarResize() {
  if (Math.abs(window.innerWidth - lastViewportWidth) > 50) {
    lastViewportWidth = window.innerWidth;
    if (window.innerWidth <= 992) {
      updateTopbarUI(true);
    }
  }
}
window.addEventListener('resize', handleTopbarResize, { passive: true });
window.addEventListener('orientationchange', () => {
  if (window.innerWidth <= 992) {
    updateTopbarUI(true);
  }
}, { passive: true });

// Trợ thủ đăng ký sự kiện cuộn & chạm luôn gắn cờ { passive: true } tối ưu 60fps trên mobile
function addPassiveEventListener(target, eventType, listener) {
  if (!target || typeof target.addEventListener !== 'function') return;
  target.addEventListener(eventType, listener, { passive: true });
}
window.addPassiveEventListener = addPassiveEventListener;

// Khi click ra ngoài topbar: tự động thu gọn lại nếu đang mở
document.addEventListener('click', (e) => {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;
  if (!topbar.classList.contains('topbar-collapsed')) {
    const path = (e.composedPath && e.composedPath()) || [];
    const isInside = path.includes(topbar) || topbar.contains(e.target);
    if (!isInside) {
      setTopbarCollapsed(true);
      updateTopbarUI(true);
    }
  }
});

function initMainComponents() {
  renderAuthTopbar();
  initCollapsibleTopbar();
  renderOrientationStepper();
  if (typeof initIndexSharedProfileBanner === 'function') {
    initIndexSharedProfileBanner();
  }
}

try {
  if (document.querySelector('.topbar')) {
    initCollapsibleTopbar();
  }
} catch (e) { }

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMainComponents);
} else {
  initMainComponents();
}

function loadInfo() {
  const d = normalizeInfoSafe(read('info'));
  const nameEl = document.getElementById('studentName');
  if (nameEl && d.name) nameEl.value = d.name;
  const provEl = document.getElementById('province');
  if (provEl && d.province) provEl.value = d.province;
  const gradeEl = document.getElementById('grade');
  if (gradeEl && d.grade) gradeEl.value = d.grade;
}

// =================== HỆ THỐNG TRẮC NGHIỆM TÍNH CÁCH MBTI ===================
// (MBTI_INFO và HOLLAND_DESCRIPTIONS đã được khai báo ở đầu file để tránh Temporal Dead Zone)

/**
 * Thuật toán NLP phân tích từ khóa khi học sinh chọn đáp án E (Hybrid Assessment)
 * Tự động cộng điểm vào nhóm tính cách phù hợp nhất:
 * A: Kỹ thuật - Logic - Nghiên cứu
 * B: Sáng tạo - Nghệ thuật - Truyền thông
 * C: Xã hội - Giao tiếp - Hỗ trợ
 * D: Quản lý - Kinh doanh - Tổ chức
 */
function analyzeOptionEText(text, currentCounts) {
  const counts = currentCounts || { logic: 0, creative: 0, people: 0, patient: 0 };
  const raw = (text || '').toLowerCase().trim();
  if (!raw) {
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const fallbackGroup = (sorted[0] && sorted[0][1] > 0) ? sorted[0][0] : 'logic';
    return {
      group: fallbackGroup,
      groupName: getGroupNameByKey(fallbackGroup),
      matchedKeywords: [],
      scores: { logic: 0, creative: 0, people: 0, patient: 0 },
      isFallback: true
    };
  }

  // Danh mục từ khóa chuẩn xác theo yêu cầu đề bài KHKT
  const dict = {
    logic: [ // Nhóm A: Kỹ thuật - Logic - Nghiên cứu
      'code', 'lập trình', 'máy tính', 'toán', 'lý', 'hóa', 'khoa học',
      'logic', 'sửa chữa', 'nghiên cứu', 'ai', 'dữ liệu', 'kỹ thuật', 'tự tìm hiểu',
      'phần mềm', 'thuật toán', 'phần cứng', 'công nghệ', 'tự mày mò', 'phân tích', 'tự học'
    ],
    creative: [ // Nhóm B: Sáng tạo - Nghệ thuật - Truyền thông
      'vẽ', 'thiết kế', 'nhạc', 'hát', 'video', 'quay', 'chụp ảnh',
      'sáng tạo', 'viết', 'nghệ thuật', 'màu sắc', 'ý tưởng', 'tự do',
      'canva', 'tiktok', 'nội dung', 'đồ họa', 'thẩm mỹ', 'media', 'poster', 'content'
    ],
    people: [ // Nhóm C: Xã hội - Giao tiếp - Hỗ trợ
      'giúp đỡ', 'bạn bè', 'lắng nghe', 'tâm sự', 'giao tiếp', 'thuyết trình',
      'dạy', 'chăm sóc', 'tâm lý', 'y tế', 'cộng đồng', 'mọi người', 'hòa đồng',
      'chia sẻ', 'thấu cảm', 'kết nối', 'yêu thương', 'giáo dục', 'thầy cô', 'bác sĩ'
    ],
    patient: [ // Nhóm D: Quản lý - Kinh doanh - Tổ chức
      'quản lý', 'lãnh đạo', 'nhóm trưởng', 'kinh doanh', 'bán hàng', 'tiền',
      'tài chính', 'kế hoạch', 'tổ chức', 'điều phối', 'thị trường', 'luật',
      'kinh tế', 'tiến độ', 'phân công', 'chiến lược', 'doanh nghiệp', 'khởi nghiệp', 'ngân sách'
    ]
  };

  const scores = { logic: 0, creative: 0, people: 0, patient: 0 };
  const matchedKeywords = [];

  Object.entries(dict).forEach(([groupKey, kws]) => {
    kws.forEach(kw => {
      if (raw.includes(kw)) {
        scores[groupKey] += 1;
        matchedKeywords.push({ keyword: kw, group: groupKey });
      }
    });
  });

  const maxScore = Math.max(scores.logic, scores.creative, scores.people, scores.patient);

  let winningGroup = 'logic';
  let isFallback = false;

  if (maxScore > 0) {
    if (scores.creative === maxScore) winningGroup = 'creative';
    else if (scores.people === maxScore) winningGroup = 'people';
    else if (scores.patient === maxScore) winningGroup = 'patient';
    else winningGroup = 'logic';
  } else {
    // Không khớp từ khóa nào -> phân bổ vào nhóm có điểm cao nhất hiện tại để đảm bảo biểu đồ kết quả
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    winningGroup = (sorted[0] && sorted[0][1] > 0) ? sorted[0][0] : 'logic';
    isFallback = true;
  }

  return {
    group: winningGroup,
    groupName: getGroupNameByKey(winningGroup),
    matchedKeywords,
    scores,
    isFallback
  };
}

function getGroupNameByKey(key) {
  switch (key) {
    case 'logic': return 'Kỹ thuật - Logic - Nghiên cứu (Nhóm A)';
    case 'creative': return 'Sáng tạo - Nghệ thuật - Truyền thông (Nhóm B)';
    case 'people': return 'Xã hội - Giao tiếp - Hỗ trợ (Nhóm C)';
    case 'patient': return 'Quản lý - Kinh doanh - Tổ chức (Nhóm D)';
    default: return 'Kỹ thuật - Logic - Nghiên cứu (Nhóm A)';
  }
}

function getUserMBTI4(overrideProfile = null) {
  let code = null;
  let axes = null;
  if (overrideProfile && typeof overrideProfile === 'object') {
    code = normalizeMbti4(
      overrideProfile.mbti4 ||
      (overrideProfile.personality && overrideProfile.personality.mbti4) ||
      (overrideProfile.mbti && (overrideProfile.mbti.mbti4 || overrideProfile.mbti.type)) ||
      overrideProfile.mbtiType
    );
    axes = normalizeMbtiAxes(
      overrideProfile.mbtiAxes ||
      (overrideProfile.personality && overrideProfile.personality.mbtiAxes) ||
      (overrideProfile.mbti && overrideProfile.mbti.mbtiAxes)
    );
  }
  if (!code && typeof read === 'function') {
    code = normalizeMbti4(read('mbti4'));
    if (!code) {
      const md = read('mbtiData');
      if (md && typeof md === 'object') {
        code = normalizeMbti4(md.mbti4 || md.type);
      }
    }
    if (!code) {
      code = normalizeMbti4(read('mbtiType'));
    }
  }
  if (!axes && typeof read === 'function') {
    axes = normalizeMbtiAxes(read('mbtiAxes'));
    if (!axes) {
      const md = read('mbtiData');
      if (md && typeof md === 'object') {
        axes = normalizeMbtiAxes(md.mbtiAxes);
      }
    }
  }
  if (!code) return null;
  const info = (typeof MBTI_INFO !== 'undefined' && MBTI_INFO[code])
    ? MBTI_INFO[code]
    : { title: `Nhóm tính cách ${code}`, desc: '', strengths: [], boredomEnv: '' };
  return {
    type: code,
    title: info.title,
    desc: info.desc,
    strengths: Array.isArray(info.strengths) ? info.strengths.slice(0, 2) : [],
    boredomEnv: typeof info.boredomEnv === 'string' ? info.boredomEnv : '',
    axes: axes || null
  };
}

function computeMBTI(answers) {
  const userMbti4 = getUserMBTI4();
  const savedType = typeof read === 'function' ? read('mbtiType') : null;
  if (!Array.isArray(answers) || answers.length === 0) {
    if (userMbti4) {
      return { ...userMbti4, traits: { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 }, counts: {}, dimensions: null, riasec: null, techTrend: null, choicePressure: null };
    }
    if (savedType && MBTI_INFO[savedType]) {
      return { type: savedType, ...MBTI_INFO[savedType], traits: { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 }, counts: {}, dimensions: null, riasec: null, techTrend: null, choicePressure: null };
    }
    return null;
  }

  const mbtiScores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  const riasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const counts = { logic: 0, people: 0, creative: 0, patient: 0 };
  const customMap = typeof read === 'function' ? (read('personalityCustomAnswers') || {}) : {};

  // Bảng phân loại tính cách chuẩn xác theo 12 câu hỏi SJT - RIASEC
  // Ánh xạ 4 lựa chọn: A = Kỹ thuật - Logic; B = Sáng tạo - Nghệ thuật; C = Xã hội - Giao tiếp; D = Quản lý - Kinh doanh
  const questionWeights = [
    // Q1: Hội trại 26/3 & Hoạt động ngoại khóa (A: Kỹ thuật / B: Sáng tạo / C: Xã hội / D: Quản lý)
    [
      { m: { S: 2, T: 2 }, t: { logic: 2 }, r: { R: 3, I: 1 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { E: 2, F: 2 }, t: { people: 2 }, r: { S: 3 } },
      { m: { E: 2, J: 2 }, t: { patient: 2 }, r: { E: 3, C: 1 } }
    ],
    // Q2: Dự án học tập & Làm việc nhóm (A: Nghiên cứu - Code / B: Slide - Kịch bản / C: Thuyết trình - Hòa giải / D: Nhóm trưởng)
    [
      { m: { I: 2, T: 2 }, t: { logic: 2 }, r: { I: 3, R: 1 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { E: 2, F: 2 }, t: { people: 2 }, r: { S: 3 } },
      { m: { E: 2, J: 2 }, t: { patient: 2 }, r: { E: 3 } }
    ],
    // Q3: Cách giải quyết vấn đề khó (A: Tự mày mò quy luật / B: Mindmap sáng tạo / C: Trao đổi thầy cô bạn bè / D: Đánh giá nhanh hành động)
    [
      { m: { I: 3, T: 2 }, t: { logic: 2 }, r: { I: 3 } },
      { m: { N: 3, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { E: 2, F: 2 }, t: { people: 2 }, r: { S: 3 } },
      { m: { S: 2, J: 2 }, t: { patient: 2 }, r: { C: 2, E: 1 } }
    ],
    // Q4: Môn học & Hoạt động trí tuệ yêu thích (A: Toán lý code / B: Viết lách nghệ thuật / C: Tâm lý văn hóa giảng bài / D: Thị trường tài chính Notion)
    [
      { m: { I: 2, T: 2 }, t: { logic: 2 }, r: { I: 2, R: 2 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { F: 2, I: 1 }, t: { people: 2 }, r: { S: 3 } },
      { m: { J: 2, T: 1, E: 1 }, t: { patient: 2 }, r: { E: 2, C: 2 } }
    ],
    // Q5: Ứng dụng Công nghệ & AI (A: Thuật toán debug / B: Ảnh minh họa kịch bản / C: Tâm sự ngoại ngữ thấu cảm / D: Tóm tắt kế hoạch phân tích)
    [
      { m: { I: 2, T: 2, N: 1 }, t: { logic: 2 }, r: { I: 2, R: 2 } },
      { m: { N: 3, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { F: 2, E: 1 }, t: { people: 2 }, r: { S: 3 } },
      { m: { S: 2, J: 2 }, t: { patient: 2 }, r: { C: 3, E: 1 } }
    ],
    // Q6: Môi trường làm việc mơ ước (A: Lab công nghệ / B: Studio sáng tạo / C: Trường học bệnh viện xã hội / D: Văn phòng sàn tài chính doanh nghiệp)
    [
      { m: { I: 2, T: 2 }, t: { logic: 2 }, r: { R: 2, I: 2 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { F: 2, E: 2 }, t: { people: 2 }, r: { S: 3 } },
      { m: { E: 2, J: 2, T: 1 }, t: { patient: 2 }, r: { E: 3, C: 1 } }
    ],
    // Q7: Thói quen sử dụng Mạng xã hội (A: Video khoa học công nghệ / B: Trend biến hình đồ họa nhạc / C: Podcast chữa lành thiện nguyện / D: Khởi nghiệp tài chính marketing)
    [
      { m: { I: 2, T: 2 }, t: { logic: 2 }, r: { I: 2, R: 1 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { F: 2, E: 1 }, t: { people: 2 }, r: { S: 3 } },
      { m: { E: 2, J: 1, T: 1 }, t: { patient: 2 }, r: { E: 3 } }
    ],
    // Q8: Góc nhìn trước sản phẩm mới / App trường (A: Ngôn ngữ lập trình bảo mật / B: UI thẩm mỹ logo / C: Hỗ trợ học tập kết nối tâm lý / D: Quảng bá 100% duy trì lâu dài)
    [
      { m: { T: 2, I: 1 }, t: { logic: 2 }, r: { R: 2, I: 2 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { F: 2, E: 1 }, t: { people: 2 }, r: { S: 3 } },
      { m: { E: 3, J: 1 }, t: { patient: 2 }, r: { E: 3 } }
    ],
    // Q9: Xử lý áp lực ôn thi (A: Cày bài vận dụng cao bản chất / B: Bút nhớ nhiều màu sơ đồ thị giác / C: Study group động viên nhau / D: Thời gian biểu chi tiết mục tiêu)
    [
      { m: { I: 3, T: 2 }, t: { logic: 2 }, r: { I: 3 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { E: 2, F: 2 }, t: { people: 2 }, r: { S: 3 } },
      { m: { S: 2, J: 3 }, t: { patient: 2 }, r: { C: 3 } }
    ],
    // Q10: Giá trị cốt lõi hướng tới (A: Chế tạo sản phẩm công nghệ mới / B: Tác phẩm sáng tạo cá nhân / C: Giúp đỡ con người phụng sự / D: Doanh nghiệp vững mạnh tự do tài chính)
    [
      { m: { I: 2, T: 2 }, t: { logic: 2 }, r: { I: 2, R: 2 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { F: 3, E: 1 }, t: { people: 2 }, r: { S: 3 } },
      { m: { E: 3, J: 2 }, t: { patient: 2 }, r: { E: 3 } }
    ],
    // Q11: Bối cảnh Kỷ nguyên số (A: Core Tech AI / B: Creative Media AI / C: Human-Centric / D: Digital Biz Fintech)
    [
      { m: { T: 2, N: 1 }, t: { logic: 2 }, r: { R: 3, I: 2 } },
      { m: { N: 2, P: 2 }, t: { creative: 2 }, r: { A: 3 } },
      { m: { F: 2, S: 1 }, t: { people: 2 }, r: { S: 3 } },
      { m: { E: 2, T: 1 }, t: { patient: 2 }, r: { E: 3, C: 2 } }
    ],
    // Q12: Bối cảnh Tâm lý học đường (A: Logic rõ ràng / B: Khao khát tự do / C: Áp lực bối rối / D: Thực tế việc làm)
    [
      { m: { I: 2, T: 1 }, t: { logic: 2 }, r: { I: 2, R: 1 } },
      { m: { P: 2, N: 1 }, t: { creative: 2 }, r: { A: 2 } },
      { m: { F: 2, J: 1 }, t: { people: 1, patient: 1 }, r: { S: 2 } },
      { m: { J: 2, T: 1 }, t: { patient: 2 }, r: { E: 2, C: 2 } }
    ]
  ];

  answers.forEach((optIdx, qIdx) => {
    if (optIdx >= 0 && optIdx <= 3) {
      const qRules = questionWeights[qIdx] ? questionWeights[qIdx][optIdx] : null;
      if (qRules) {
        if (qRules.m) Object.keys(qRules.m).forEach(k => { mbtiScores[k] += qRules.m[k]; });
        if (qRules.t) Object.keys(qRules.t).forEach(k => { counts[k] += qRules.t[k]; });
        if (qRules.r) Object.keys(qRules.r).forEach(k => { riasecScores[k] += qRules.r[k]; });
      } else {
        if (optIdx === 0) { mbtiScores.E += 1; mbtiScores.T += 1; counts.logic += 1; riasecScores.I += 2; }
        else if (optIdx === 1) { mbtiScores.I += 1; mbtiScores.F += 1; counts.people += 1; riasecScores.S += 2; }
        else if (optIdx === 2) { mbtiScores.N += 1; mbtiScores.P += 1; counts.creative += 1; riasecScores.A += 2; }
        else if (optIdx === 3) { mbtiScores.S += 1; mbtiScores.J += 1; counts.patient += 1; riasecScores.C += 2; }
      }
    } else if (optIdx === 4) {
      // Đáp án E: Thuật toán NLP phân tích từ khóa thông minh (Hybrid Assessment)
      const txt = (customMap[qIdx] || '').trim();
      const nlp = analyzeOptionEText(txt, counts);

      if (nlp.group === 'logic') { // Nhóm A: Kỹ thuật - Logic - Nghiên cứu
        counts.logic += 2;
        mbtiScores.T += 2; mbtiScores.I += 1;
        riasecScores.I += 2; riasecScores.R += 1;
      } else if (nlp.group === 'creative') { // Nhóm B: Sáng tạo - Nghệ thuật - Truyền thông
        counts.creative += 2;
        mbtiScores.N += 2; mbtiScores.P += 2;
        riasecScores.A += 3;
      } else if (nlp.group === 'people') { // Nhóm C: Xã hội - Giao tiếp - Hỗ trợ
        counts.people += 2;
        mbtiScores.F += 2; mbtiScores.E += 2;
        riasecScores.S += 3;
      } else if (nlp.group === 'patient') { // Nhóm D: Quản lý - Kinh doanh - Tổ chức
        counts.patient += 2;
        mbtiScores.J += 2; mbtiScores.E += 1;
        riasecScores.E += 2; riasecScores.C += 1;
      }

      if (nlp.isFallback) {
        // Nếu không khớp từ khóa đặc thù nào, phân bổ thêm điểm cân bằng nhẹ
        mbtiScores.I += 1; mbtiScores.N += 1; mbtiScores.P += 1;
        riasecScores.I += 1; riasecScores.A += 1;
      }
    }
  });

  // Xác định 4 chữ cái MBTI đích thực từ điểm số phân loại
  const dimE = mbtiScores.E >= mbtiScores.I ? 'E' : 'I';
  const dimS = mbtiScores.N >= mbtiScores.S ? 'N' : 'S';
  const dimT = mbtiScores.T >= mbtiScores.F ? 'T' : 'F';
  const dimJ = mbtiScores.J >= mbtiScores.P ? 'J' : 'P';

  const type = `${dimE}${dimS}${dimT}${dimJ}`;

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top1 = sorted[0][0];

  const info = MBTI_INFO[type] || { title: 'Nhóm tính cách đa diện', desc: 'Kết hợp hài hòa giữa các yếu tố tính cách.' };

  const vietnameseTrait = {
    logic: 'thiên về tư duy logic và phân tích sắc bén',
    people: 'thiên về giao tiếp, thấu cảm và kết nối con người',
    creative: 'thiên về sáng tạo, trực giác và đổi mới',
    patient: 'thiên về kỷ luật, thực tế và kiên trì'
  }[top1] || 'đa diện';

  // Tính tỷ lệ % cho 4 chiều kích phân loại
  const totalEI = (mbtiScores.E + mbtiScores.I) || 1;
  const totalSN = (mbtiScores.S + mbtiScores.N) || 1;
  const totalTF = (mbtiScores.T + mbtiScores.F) || 1;
  const totalJP = (mbtiScores.J + mbtiScores.P) || 1;

  const dimensions = {
    EI: {
      winner: dimE,
      label: dimE === 'E' ? 'Hướng ngoại (E)' : 'Hướng nội (I)',
      score: dimE === 'E' ? Math.round((mbtiScores.E / totalEI) * 100) : Math.round((mbtiScores.I / totalEI) * 100),
      aspect: 'Nguồn năng lượng'
    },
    SN: {
      winner: dimS,
      label: dimS === 'N' ? 'Trực giác (N)' : 'Thực tế (S)',
      score: dimS === 'N' ? Math.round((mbtiScores.N / totalSN) * 100) : Math.round((mbtiScores.S / totalSN) * 100),
      aspect: 'Thu nhận thông tin'
    },
    TF: {
      winner: dimT,
      label: dimT === 'T' ? 'Lý trí (T)' : 'Cảm xúc (F)',
      score: dimT === 'T' ? Math.round((mbtiScores.T / totalTF) * 100) : Math.round((mbtiScores.F / totalTF) * 100),
      aspect: 'Ra quyết định'
    },
    JP: {
      winner: dimJ,
      label: dimJ === 'J' ? 'Nguyên tắc (J)' : 'Linh hoạt (P)',
      score: dimJ === 'J' ? Math.round((mbtiScores.J / totalJP) * 100) : Math.round((mbtiScores.P / totalJP) * 100),
      aspect: 'Lối sống & Tổ chức'
    }
  };

  // Tính toán Mô hình Holland RIASEC
  const sortedRiasec = Object.entries(riasecScores).sort((a, b) => b[1] - a[1]);
  const topRiasecLetters = sortedRiasec.slice(0, 3).map(x => x[0]);
  const topHollandCode = topRiasecLetters.join('');
  const riasecNames = topRiasecLetters.map(l => (HOLLAND_DESCRIPTIONS[l] ? HOLLAND_DESCRIPTIONS[l].short : l)).join(' · ');
  const riasecFullName = `Nhóm ${riasecNames} (${topHollandCode})`;
  const riasecDesc = `Thế mạnh nổi trội của bạn thuộc nhóm ${riasecNames}: ${topRiasecLetters.map(l => HOLLAND_DESCRIPTIONS[l] ? HOLLAND_DESCRIPTIONS[l].desc : '').filter(Boolean).join(' ')}`;

  // Phân tích câu hỏi 11: Xu hướng Chuyển đổi số trong nghề nghiệp
  let techTrend = { key: 'moderate', label: 'Ứng dụng công nghệ linh hoạt', score: 75 };
  if (answers.length > 10 && answers[10] != null) {
    const q11Val = answers[10];
    if (q11Val === 0) techTrend = { key: 'core_tech', label: 'Tiên phong Công nghệ & Kỹ thuật số (AI, Big Data, Tự động hóa)', score: 95 };
    else if (q11Val === 1) techTrend = { key: 'creative_tech', label: 'Sáng tạo Nghệ thuật & Truyền thông số (Thiết kế, Nội dung số, AI Creative)', score: 88 };
    else if (q11Val === 2) techTrend = { key: 'human_first', label: 'Ưu tiên Giá trị Con người & Nhân văn (Tâm lý, Giáo dục, Y tế, Thấu cảm)', score: 65 };
    else if (q11Val === 3) techTrend = { key: 'applied_biz', label: 'Quản trị thông minh & Kinh doanh số (Fintech, E-Commerce, Quản lý số)', score: 85 };
    else if (q11Val === 4) techTrend = { key: 'custom', label: customMap[10] || 'Xu hướng công nghệ riêng biệt', score: 75 };
  }

  // Phân tích câu hỏi 12: Động lực & Kỳ vọng chọn ngành (Tâm lý học đường)
  let choicePressure = { key: 'autonomous', label: 'Tự chủ & Rõ ràng Đam mê', level: 'Thấp', text: 'Tự tin cao, ít áp lực kỳ vọng' };
  if (answers.length > 11 && answers[11] != null) {
    const q12Val = answers[11];
    if (q12Val === 0) choicePressure = { key: 'autonomous', label: 'Tự chủ & Rõ ràng Thế mạnh Chuyên môn', level: 'Thấp', text: 'Học sinh hoàn toàn tự chủ, đã xác định rõ thế mạnh logic và chuyên môn kỹ thuật; chủ động tìm hiểu sâu về ngành học.' };
    else if (q12Val === 1) choicePressure = { key: 'passion_freedom', label: 'Khao khát Đam mê & Tự do Cá tính', level: 'Trung bình', text: 'Rất khao khát theo đuổi đam mê và cá tính riêng; cần môi trường cởi mở, sáng tạo, sợ sự gò bó và khô khan.' };
    else if (q12Val === 2) choicePressure = { key: 'family_pressure', label: 'Áp lực Kỳ vọng Gia đình & Tâm lý Đám đông', level: 'Cao', text: 'Đang cảm thấy bối rối trước nhiều thông tin hoặc chịu áp lực kỳ vọng từ gia đình; cần được lắng nghe và tư vấn giải tỏa tâm lý.' };
    else if (q12Val === 3) choicePressure = { key: 'pragmatic_goal', label: 'Mục tiêu Thực tế & Cơ hội Việc làm', level: 'Thấp', text: 'Ưu tiên tính thực tế và cơ hội việc làm rõ ràng sau khi ra trường; chủ động lập kế hoạch hành động cụ thể để chinh phục ngành học.' };
    else if (q12Val === 4) choicePressure = { key: 'custom', label: 'Cảm xúc cá nhân riêng biệt', level: 'Tùy biến', text: customMap[11] || 'Tâm lý tự chia sẻ' };
  }

  return {
    type,
    title: info.title,
    desc: info.desc,
    topTrait: top1,
    vietnameseTrait,
    counts,
    mbtiScores,
    dimensions,
    riasec: {
      scores: riasecScores,
      sorted: sortedRiasec,
      topCode: topHollandCode,
      name: riasecFullName,
      desc: riasecDesc
    },
    techTrend,
    choicePressure
  };
}

function getProfile() {
  const info = normalizeInfoSafe(read('info'));
  const rawScores = read('scores');
  const scores = (rawScores && typeof rawScores === 'object' && !Array.isArray(rawScores)) ? rawScores : {};
  const hobbies = normalizeHobbiesSafe(read('hobbies'));
  const answers = read('personalityAnswers') || [];
  const customPersonalityAnswers = read('customPersonalityAnswers') || [];
  const selfReflect = read('personalitySelfReflect') || { strengths: '', idealEnv: '', vision: '' };
  const savedAcademicProfile = read('academicProfile') || {};
  const goals = normalizeGoalsSafe(read('goals'), savedAcademicProfile);
  const academicProfile = normalizeAcademicProfile(savedAcademicProfile, goals);

  // Chỉ tính trung bình trên các môn có điểm > 0 (môn bị điền 0 hoặc để trống không được tính)
  const values = Object.values(scores)
    .filter(v => v !== '' && v != null && !isNaN(Number(v)) && Number(v) > 0)
    .map(Number);
  const avg = values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : null;

  // 1. ƯU TIÊN SỐ 1: Sử dụng trực tiếp mbti4 và mbtiData đã lưu từ tinhcach.html
  const mbti4Info = getUserMBTI4();
  const mbti4 = mbti4Info ? mbti4Info.type : null;
  const savedMbtiAxes = normalizeMbtiAxes(read('mbtiAxes')) || (mbti4Info && mbti4Info.axes) || null;
  const savedMbtiData = read('mbtiData');
  const savedMbtiType = read('mbtiType');
  const savedRiasecScores = read('riasecScores');
  const savedRiasecTopCode = read('riasecTopCode');

  let mbti = null;
  let riasec = null;
  let personality = 'đang được xác định';

  // Kiểm tra xem answers có phải mảng điểm Likert 1-5 (18 hoặc 36 câu RIASEC) không
  const isLikertAnswers = Array.isArray(answers) && (
    answers.length > 12 ||
    answers.some(val => typeof val === 'number' && (val === 5 || (val >= 1 && val <= 5 && !answers.includes(0))))
  );

  if (savedMbtiData && typeof savedMbtiData === 'object') {
    // Sử dụng trực tiếp kết quả chính thức đã lưu
    mbti = Object.assign({}, savedMbtiData);

    // Đảm bảo thông tin RIASEC được bảo toàn nguyên vẹn
    if (savedMbtiData.riasec) {
      riasec = savedMbtiData.riasec;
    } else if (savedRiasecScores || savedRiasecTopCode) {
      riasec = {
        scores: savedRiasecScores || {},
        topCode: savedRiasecTopCode || 'RIA',
        name: `Nhóm ${savedRiasecTopCode || 'RIA'}`,
        desc: ''
      };
      mbti.riasec = riasec;
    }

    if (mbti4) {
      mbti.mbti4 = mbti4;
      if (!mbti.type || !normalizeMbti4(mbti.type)) {
        mbti.type = mbti4;
      }
      if (!mbti.title && mbti4Info) mbti.title = mbti4Info.title;
      if (!mbti.desc && mbti4Info) mbti.desc = mbti4Info.desc;
    } else if (savedMbtiType && !mbti.type) {
      mbti.type = savedMbtiType;
    }
  } else if (!isLikertAnswers && Array.isArray(answers) && answers.length >= 4) {
    // TUYỆT ĐỐI KHÔNG gọi computeMBTI(answers) khi answers là mảng điểm Likert 1-5 (18/36 câu RIASEC)
    // Chỉ tính toán computeMBTI khi ĐÚNG là bài trắc nghiệm tình huống 12 câu lựa chọn A-D (0-3) cũ
    mbti = computeMBTI(answers);
    if (mbti) {
      riasec = mbti.riasec || null;
      if (mbti4 && mbti4Info) {
        mbti.mbti4 = mbti4;
        mbti.type = mbti4;
        mbti.title = mbti4Info.title;
        mbti.desc = mbti4Info.desc;
      }
    }
  } else if (mbti4 || savedMbtiType || savedRiasecTopCode || savedRiasecScores) {
    // Fallback nếu đã lưu mã MBTI 4 chữ cái hoặc mã Holland
    const type = mbti4 || savedMbtiType || null;
    const infoMeta = (type && typeof MBTI_INFO !== 'undefined' && MBTI_INFO[type])
      ? MBTI_INFO[type]
      : { title: type ? `Nhóm ${type}` : 'Nhóm tính cách đa diện', desc: '' };
    mbti = {
      type: type || savedRiasecTopCode || 'RIASEC',
      mbti4: mbti4 || null,
      title: infoMeta.title,
      desc: infoMeta.desc,
      vietnameseTrait: infoMeta.desc || 'đa diện'
    };
    if (savedRiasecTopCode || savedRiasecScores) {
      riasec = {
        scores: savedRiasecScores || {},
        topCode: savedRiasecTopCode || 'RIA',
        name: `Nhóm ${savedRiasecTopCode || 'RIA'}`,
        desc: ''
      };
      mbti.riasec = riasec;
    }
  }

  const resolvedHollandCode = (riasec && riasec.topCode) || savedRiasecTopCode || null;

  if (mbti4 && mbti4Info) {
    personality = resolvedHollandCode
      ? `[MBTI: ${mbti4} · RIASEC: ${resolvedHollandCode}] ${mbti4Info.title}`
      : `[MBTI: ${mbti4}] ${mbti4Info.title}`;
  } else if (mbti) {
    if (mbti.vietnameseTrait) {
      personality = `[MBTI: ${mbti.type || 'MBTI'}] ${mbti.vietnameseTrait}`;
    } else if (mbti.title) {
      personality = `[MBTI: ${mbti.type || 'MBTI'}] ${mbti.title}`;
    } else if (riasec && riasec.topCode) {
      personality = `[RIASEC: ${riasec.topCode}] ${riasec.name || ''}`;
    } else {
      personality = `[MBTI: ${mbti.type || 'MBTI'}]`;
    }
  } else if (!isLikertAnswers && Array.isArray(answers) && answers.length > 0) {
    const counts = { logic: 0, people: 0, creative: 0, patient: 0 };
    answers.forEach(a => {
      if (a === 0) counts.logic++;
      if (a === 1) counts.people++;
      if (a === 2) counts.creative++;
      if (a === 3) counts.patient++;
    });

    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] > 0) {
      personality = {
        logic: 'thiên về tư duy và phân tích',
        people: 'thiên về giao tiếp và hợp tác',
        creative: 'thiên về sáng tạo và thử nghiệm',
        patient: 'thiên về kiên trì và ổn định'
      }[top[0]] || 'đa diện';
    }
  }

  return {
    info,
    scores,
    hobbies,
    answers,
    customPersonalityAnswers,
    selfReflect,
    goals,
    academicProfile,
    goalMode: resolveStudyPath(goals, academicProfile, null),
    studyPath: resolveStudyPath(goals, academicProfile, null),
    avg,
    personality,
    mbti4,
    mbti4Info,
    mbtiAxes: savedMbtiAxes,
    mbti,
    riasec: riasec || (mbti ? mbti.riasec : null),
    riasecTopCode: resolvedHollandCode,
    techTrend: mbti ? mbti.techTrend : null,
    choicePressure: mbti ? mbti.choicePressure : null,
    scoreCount: values.length
  };
}

function profileText() {
  const p = getProfile();
  const name = 'bạn';
  const province = p.info.province || 'chưa chọn tỉnh/thành';
  const grade = p.info.grade ? `lớp ${p.info.grade}` : 'chưa chọn lớp';
  const dream = p.goals.dreamMajor || p.goals.dreamCareer || (p.goals.selected || []).join(', ') || 'chưa đặt mục tiêu';
  const hobbies = (p.hobbies.selected || []).join(', ') || 'chưa chọn sở thích';
  const custom = p.hobbies.custom ? `; sở thích thêm: ${p.hobbies.custom}` : '';
  const avg = p.avg == null ? 'chưa có' : p.avg.toFixed(1);

  return `${name} đang ở ${province}, ${grade}; định hướng: ${dream}; đã nhập ${p.scoreCount} môn, điểm trung bình ${avg}; sở thích: ${hobbies}${custom}; xu hướng tính cách: ${p.personality}.`;
}


/**
 * NS AI - Thuật toán phân tích định hướng nghề nghiệp công bằng & khoa học
 * Đánh giá đa chiều dựa trên 5 trụ cột:
 * 1. Điểm số môn học (Tương thích theo tổ hợp môn xét tuyển thực tế tại các trường ĐH)
 * 2. Sở thích & Đam mê tự nhiên (Phân tách rõ sở thích giải trí và đam mê chuyên môn)
 * 3. Xu hướng tính cách MBTI & Phong cách tư duy
 * 4. Tiếng nói tự thân (Câu hỏi tự bộc lộ & Đáp án tự do E)
 * 5. Mục tiêu & Nguyện vọng cụ thể của học sinh (Ưu tiên cao nhất khi học sinh đã có định hướng rõ)
 *
 * Đảm bảo: KHÔNG thiên vị bất kỳ ngành nghề nào. Mọi ngành đều có xuất phát điểm công bằng.
 */


// ==========================================================================
// CHUẨN HÓA TIẾNG VIỆT (BỎ DẤU) — DÙNG CHUNG CHO TOÀN BỘ THUẬT TOÁN SO KHỚP
// Trước đây thuật toán so khớp từ khóa bằng .includes() trên chuỗi có dấu,
// khiến 50 sở thích có emoji + dấu câu (vd "💻 Lập trình & Phát triển phần mềm")
// gần như KHÔNG BAO GIỜ khớp. Hàm này bỏ dấu + emoji + ký tự đặc biệt trước khi so.
// ==========================================================================
function normalizeVi(str) {
  return String(str == null ? '' : str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// So khớp 1 từ khóa (đã chuẩn hóa) trong 1 chuỗi đã chuẩn hóa.
// Dùng so khớp THEO TỪ (có biên) để "ai" không khớp nhầm vào "hai", "mai", "vai"...
function keywordHit(haystackNorm, keywordRaw) {
  const kw = normalizeVi(keywordRaw);
  if (!kw) return false;
  const hay = ' ' + haystackNorm + ' ';
  if (kw.indexOf(' ') === -1) {
    return hay.indexOf(' ' + kw + ' ') !== -1;
  }
  return hay.indexOf(kw) !== -1;
}

// ============================================================================
// MÔ HÌNH CHẤM ĐIỂM & SO KHỚP COSINE SIMILARITY 9 CHIỀU + PHÂN TÍCH LỖ HỔNG NĂNG LỰC
// ============================================================================
const COMPETENCY_AXES = [
  { key: 'R', label: 'Kỹ thuật (R)', short: 'Kỹ thuật', group: 'riasec' },
  { key: 'I', label: 'Nghiên cứu (I)', short: 'Nghiên cứu', group: 'riasec' },
  { key: 'A', label: 'Nghệ thuật (A)', short: 'Nghệ thuật', group: 'riasec' },
  { key: 'S', label: 'Xã hội (S)', short: 'Xã hội', group: 'riasec' },
  { key: 'E', label: 'Quản lý (E)', short: 'Quản lý', group: 'riasec' },
  { key: 'C', label: 'Nghiệp vụ (C)', short: 'Nghiệp vụ', group: 'riasec' },
  { key: 'STEM', label: 'Toán - Lý - Tin', short: 'Toán-Lý-Tin', group: 'academic' },
  { key: 'BIO', label: 'Hóa - Sinh', short: 'Hóa-Sinh', group: 'academic' },
  { key: 'LANG', label: 'Ngôn ngữ - XH', short: 'Ngôn ngữ-XH', group: 'academic' }
];

const CAREER_COMPETENCY_BENCHMARKS = {
  'Công nghệ thông tin & Lập trình phần mềm': { R: 0.72, I: 0.94, A: 0.42, S: 0.25, E: 0.50, C: 0.80, STEM: 0.90, BIO: 0.35, LANG: 0.65 },
  'Khoa học máy tính & Trí tuệ nhân tạo (AI)': { R: 0.65, I: 0.98, A: 0.38, S: 0.25, E: 0.52, C: 0.84, STEM: 0.96, BIO: 0.35, LANG: 0.68 },
  'Kinh tế / Quản trị kinh doanh & Marketing': { R: 0.24, I: 0.60, A: 0.55, S: 0.82, E: 0.96, C: 0.72, STEM: 0.68, BIO: 0.25, LANG: 0.84 },
  'Tài chính - Ngân hàng & Kế toán - Kiểm toán': { R: 0.22, I: 0.74, A: 0.20, S: 0.42, E: 0.84, C: 0.96, STEM: 0.82, BIO: 0.25, LANG: 0.70 },
  'Y khoa / Dược học & Khoa học sức khỏe': { R: 0.62, I: 0.96, A: 0.24, S: 0.88, E: 0.40, C: 0.78, STEM: 0.76, BIO: 0.96, LANG: 0.62 },
  'Điều dưỡng & Kỹ thuật Y sinh': { R: 0.58, I: 0.72, A: 0.25, S: 0.95, E: 0.38, C: 0.76, STEM: 0.64, BIO: 0.88, LANG: 0.64 },
  'Kỹ thuật / Cơ điện tử & Tự động hóa': { R: 0.96, I: 0.88, A: 0.30, S: 0.22, E: 0.45, C: 0.75, STEM: 0.92, BIO: 0.40, LANG: 0.52 },
  'Điện - Điện tử & Năng lượng tái tạo': { R: 0.92, I: 0.86, A: 0.24, S: 0.25, E: 0.44, C: 0.76, STEM: 0.90, BIO: 0.45, LANG: 0.52 },
  'Kiến trúc & Thiết kế nội thất': { R: 0.74, I: 0.68, A: 0.96, S: 0.45, E: 0.55, C: 0.62, STEM: 0.76, BIO: 0.25, LANG: 0.62 },
  'Xây dựng & Quản lý dự án': { R: 0.90, I: 0.74, A: 0.42, S: 0.45, E: 0.76, C: 0.78, STEM: 0.84, BIO: 0.35, LANG: 0.55 },
  'Nông nghiệp công nghệ cao & Công nghệ thực phẩm': { R: 0.82, I: 0.86, A: 0.25, S: 0.42, E: 0.50, C: 0.70, STEM: 0.66, BIO: 0.92, LANG: 0.50 },
  'Môi trường & Khoa học bền vững': { R: 0.76, I: 0.88, A: 0.32, S: 0.62, E: 0.48, C: 0.66, STEM: 0.65, BIO: 0.88, LANG: 0.62 },
  'Luật / Ngoại giao & Khoa học xã hội': { R: 0.18, I: 0.82, A: 0.40, S: 0.84, E: 0.90, C: 0.82, STEM: 0.42, BIO: 0.20, LANG: 0.95 },
  'Công an & Quân đội': { R: 0.86, I: 0.65, A: 0.18, S: 0.68, E: 0.84, C: 0.88, STEM: 0.74, BIO: 0.45, LANG: 0.74 },
  'Sư phạm & Quản lý giáo dục': { R: 0.28, I: 0.76, A: 0.58, S: 0.96, E: 0.60, C: 0.70, STEM: 0.66, BIO: 0.55, LANG: 0.88 },
  'Tâm lý học & Dịch vụ tham vấn / Xã hội': { R: 0.18, I: 0.86, A: 0.52, S: 0.98, E: 0.52, C: 0.48, STEM: 0.40, BIO: 0.55, LANG: 0.88 },
  'Truyền thông / Báo chí & Quan hệ công chúng (PR)': { R: 0.25, I: 0.58, A: 0.86, S: 0.90, E: 0.88, C: 0.48, STEM: 0.35, BIO: 0.20, LANG: 0.94 },
  'Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện': { R: 0.46, I: 0.45, A: 0.98, S: 0.52, E: 0.54, C: 0.42, STEM: 0.45, BIO: 0.20, LANG: 0.72 },
  'Âm nhạc, Biểu diễn & Nghệ thuật sân khấu': { R: 0.35, I: 0.35, A: 0.98, S: 0.74, E: 0.66, C: 0.32, STEM: 0.25, BIO: 0.20, LANG: 0.76 },
  'Thể thao & Khoa học vận động': { R: 0.90, I: 0.55, A: 0.35, S: 0.82, E: 0.72, C: 0.48, STEM: 0.45, BIO: 0.74, LANG: 0.52 },
  'Du lịch / Quản trị khách sạn & Dịch vụ F&B': { R: 0.34, I: 0.40, A: 0.58, S: 0.95, E: 0.90, C: 0.64, STEM: 0.38, BIO: 0.25, LANG: 0.86 },
  'Ngôn ngữ học & Biên phiên dịch quốc tế': { R: 0.18, I: 0.72, A: 0.68, S: 0.82, E: 0.64, C: 0.62, STEM: 0.35, BIO: 0.20, LANG: 0.98 },
  'Logistics & Quản trị chuỗi cung ứng': { R: 0.52, I: 0.74, A: 0.22, S: 0.62, E: 0.90, C: 0.90, STEM: 0.76, BIO: 0.25, LANG: 0.80 },
  'Hàng không & Hàng hải': { R: 0.90, I: 0.78, A: 0.24, S: 0.52, E: 0.72, C: 0.82, STEM: 0.86, BIO: 0.35, LANG: 0.76 }
};

function calculateCosineSimilarity(vecA, vecB, keys = null) {
  const axisKeys = Array.isArray(keys) && keys.length
    ? keys
    : COMPETENCY_AXES.map(a => a.key);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < axisKeys.length; i++) {
    const k = axisKeys[i];
    const a = Number(vecA && vecA[k]) || 0;
    const b = Number(vecB && vecB[k]) || 0;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom <= 1e-6) return 0.5;
  return Math.min(1.0, Math.max(0.0, dot / denom));
}

function buildUserCompetencyVector(scores, rawRiasec, riasecTopCode, mbti, generalAvg) {
  const safeScores = scores || {};
  const avgOrDefault = (subjList, fallback) => {
    const found = [];
    subjList.forEach(s => {
      if (safeScores[s] != null && safeScores[s] !== '' && !isNaN(Number(safeScores[s]))) {
        found.push(Number(safeScores[s]));
      }
    });
    if (found.length) {
      const avg = found.reduce((a, b) => a + b, 0) / found.length;
      return Math.min(1, Math.max(0, avg / 10));
    }
    return fallback;
  };

  const genFallback = generalAvg != null ? Math.min(1, Math.max(0, generalAvg / 10)) : 0.55;
  const stemVal = avgOrDefault(['Toán', 'Vật lý', 'Tin học', 'Công nghệ công nghiệp'], genFallback);
  const bioVal = avgOrDefault(['Hóa học', 'Sinh học', 'Công nghệ nông nghiệp'], genFallback);
  const langVal = avgOrDefault(['Ngữ văn', 'Tiếng Anh', 'Lịch sử', 'Địa lý', 'GDKT&PL', 'Giáo dục công dân'], genFallback);

  const vec = { R: 0.5, I: 0.5, A: 0.5, S: 0.5, E: 0.5, C: 0.5, STEM: stemVal, BIO: bioVal, LANG: langVal };

  if (rawRiasec && typeof rawRiasec === 'object') {
    const rKeys = ['R', 'I', 'A', 'S', 'E', 'C'];
    const rawVals = rKeys.map(k => Math.max(0, Number(rawRiasec[k]) || 0));
    const maxR = Math.max(...rawVals, 0);
    if (maxR > 0) {
      const divisor = maxR <= 1 ? 1 : (maxR <= 10 ? 10 : maxR);
      rKeys.forEach((k, idx) => {
        vec[k] = Math.min(1, Math.max(0.08, Number((rawVals[idx] / divisor).toFixed(3))));
      });
      return vec;
    }
  }

  if (riasecTopCode && typeof riasecTopCode === 'string' && /^[RIASEC]{3}$/i.test(riasecTopCode.trim())) {
    const code = riasecTopCode.trim().toUpperCase();
    vec[code[0]] = 0.92;
    vec[code[1]] = 0.80;
    vec[code[2]] = 0.68;
    return vec;
  }

  // Nếu học sinh chưa làm bài test RIASEC, ước lượng mềm từ MBTI + điểm học tập
  if (mbti && mbti.type) {
    const t = String(mbti.type).toUpperCase();
    if (t.includes('I')) vec.I += 0.12;
    if (t.includes('E')) { vec.E += 0.14; vec.S += 0.10; }
    if (t.includes('N')) { vec.I += 0.12; vec.A += 0.12; }
    if (t.includes('S')) { vec.R += 0.10; vec.C += 0.10; }
    if (t.includes('T')) { vec.I += 0.10; vec.R += 0.08; }
    if (t.includes('F')) { vec.S += 0.16; vec.A += 0.10; }
    if (t.includes('J')) { vec.C += 0.14; vec.E += 0.08; }
    if (t.includes('P')) { vec.A += 0.10; vec.R += 0.06; }
  }
  vec.I = Math.min(0.95, (vec.I * 0.7) + (stemVal * 0.3));
  vec.R = Math.min(0.95, (vec.R * 0.75) + (stemVal * 0.25));
  vec.A = Math.min(0.95, (vec.A * 0.8) + (langVal * 0.2));
  vec.S = Math.min(0.95, (vec.S * 0.8) + (langVal * 0.2));

  ['R', 'I', 'A', 'S', 'E', 'C'].forEach(k => {
    vec[k] = Math.min(1, Math.max(0.1, Number(vec[k].toFixed(3))));
  });
  return vec;
}

function analyzeCompetencyGaps(userVec, careerVec) {
  const details = COMPETENCY_AXES.map(axis => {
    const userVal = Number(userVec[axis.key]) || 0;
    const targetVal = Number(careerVec[axis.key]) || 0.5;
    const userScore10 = Number((userVal * 10).toFixed(1));
    const targetScore10 = Number((targetVal * 10).toFixed(1));
    const gap = Number((targetScore10 - userScore10).toFixed(1)); // > 0: thiếu hụt; <= 0: đạt/vượt chuẩn
    return {
      key: axis.key,
      label: axis.label,
      short: axis.short,
      group: axis.group,
      userScore10,
      targetScore10,
      gap
    };
  });

  const gaps = details.filter(d => d.gap > 0.3).sort((a, b) => b.gap - a.gap);
  const strengths = details.filter(d => d.gap <= 0.3).sort((a, b) => a.gap - b.gap);
  const avgGap = Number((details.reduce((sum, d) => sum + Math.max(0, d.gap), 0) / details.length).toFixed(2));

  return {
    axes: details,
    topGaps: gaps.slice(0, 3),
    topStrengths: strengths.slice(0, 3),
    avgGap
  };
}

if (typeof window !== 'undefined') {
  window.COMPETENCY_AXES = COMPETENCY_AXES;
  window.CAREER_COMPETENCY_BENCHMARKS = CAREER_COMPETENCY_BENCHMARKS;
  window.calculateCosineSimilarity = calculateCosineSimilarity;
  window.buildUserCompetencyVector = buildUserCompetencyVector;
  window.analyzeCompetencyGaps = analyzeCompetencyGaps;
}

function analyzeCareer(overrideScores = null, overrideProfile = null) {
  const profileToUse = overrideProfile || (typeof window !== 'undefined' ? window._currentSharedProfile : null) || null;
  const info = (profileToUse && profileToUse.info) ? profileToUse.info : (typeof read === 'function' ? (read('info') || {}) : {});
  const scores = (overrideScores && typeof overrideScores === 'object') ? overrideScores : ((profileToUse && profileToUse.scores) ? profileToUse.scores : (typeof read === 'function' ? (read('scores') || {}) : {}));
  const hobbies = (profileToUse && (profileToUse.hobbies || profileToUse.interests)) ? (profileToUse.hobbies || { selected: profileToUse.interests || [], custom: profileToUse.customInterests || '' }) : (typeof read === 'function' ? (read('hobbies') || { selected: [], custom: '' }) : { selected: [], custom: '' });
  const answers = (profileToUse && profileToUse.personalityAnswers) ? profileToUse.personalityAnswers : (typeof read === 'function' ? (read('personalityAnswers') || []) : []);
  const customAnswers = (profileToUse && (profileToUse.personalityCustomAnswers || profileToUse.customPersonalityAnswers)) ? (profileToUse.personalityCustomAnswers || profileToUse.customPersonalityAnswers) : (typeof read === 'function' ? (read('personalityCustomAnswers') || {}) : {});
  const selfReflect = (profileToUse && profileToUse.selfReflect) ? profileToUse.selfReflect : (typeof read === 'function' ? (read('personalitySelfReflect') || { strengths: '', idealEnv: '', vision: '' }) : { strengths: '', idealEnv: '', vision: '' });
  const goals = (profileToUse && profileToUse.goals) ? profileToUse.goals : (typeof read === 'function' ? (read('goals') || { selected: [], other: '' }) : { selected: [], other: '' });

  const vals = Object.values(scores).filter(v => v !== '' && v != null && !isNaN(v)).map(Number);
  const generalAvg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;

  const allHobbyText = normalizeVi((hobbies.selected || []).join(' ') + ' ' + (hobbies.custom || '') + ' ' + (Array.isArray(hobbies.customList) ? hobbies.customList.join(' ') : ''));
  const customValues = Object.values(customAnswers).filter(Boolean);
  const openText = (
    (selfReflect.strengths || '') + ' ' +
    (selfReflect.idealEnv || '') + ' ' +
    (selfReflect.vision || '') + ' ' +
    customValues.join(' ')
  );
  const openTextNorm = normalizeVi(openText);

  const wantedGoalText = [
    ...(goals.selected || []),
    goals.other || '',
    goals.dreamMajor || '',
    goals.dreamCareer || '',
    goals.dreamGoal || ''
  ].join(' ');
  const wantedGoalTextNorm = normalizeVi(wantedGoalText);

  const savedMbtiData = (typeof read === 'function' ? read('mbtiData') : null) || null;
  const rawRiasec = (profileToUse && (profileToUse.riasecScores || (profileToUse.mbti && profileToUse.mbti.riasec && profileToUse.mbti.riasec.scores)))
    || (typeof read === 'function' ? read('riasecScores') : null)
    || (savedMbtiData && (savedMbtiData.riasecScores || (savedMbtiData.riasec && savedMbtiData.riasec.scores)))
    || null;
  const riasecTopCode = (profileToUse && profileToUse.riasecTopCode)
    || (typeof read === 'function' ? read('riasecTopCode') : null)
    || (savedMbtiData && (savedMbtiData.riasecTopCode || (savedMbtiData.riasec && savedMbtiData.riasec.topCode)))
    || null;

  // Kiểm tra xem người dùng đã thực sự cung cấp dữ liệu định hướng chưa
  const hasUserScores = vals.length > 0;
  const hasUserHobbies = (hobbies.selected && hobbies.selected.length > 0) || !!(hobbies.custom && hobbies.custom.trim()) || (Array.isArray(hobbies.customList) && hobbies.customList.length > 0);
  const hasUserGoals = (goals.selected && goals.selected.length > 0) || !!(goals.dreamMajor && goals.dreamMajor.trim()) || !!(goals.dreamCareer && goals.dreamCareer.trim()) || !!(goals.dreamGoal && goals.dreamGoal.trim());
  const hasUserRiasec = Boolean(rawRiasec && Object.values(rawRiasec).some(v => Number(v) > 0)) || Boolean(riasecTopCode);
  const userMbti4 = getUserMBTI4(profileToUse);
  const isLikertAnswers = Array.isArray(answers) && (
    answers.length > 12 ||
    answers.some(val => typeof val === 'number' && (val === 5 || (val >= 1 && val <= 5 && !answers.includes(0))))
  );
  const computedMbti = (!isLikertAnswers && typeof computeMBTI === 'function') ? computeMBTI(answers) : null;
  const mbti = userMbti4
    ? Object.assign({}, computedMbti || {}, userMbti4)
    : (computedMbti || (typeof computeMBTI === 'function' ? computeMBTI() : null));
  const hasUserMbti = Boolean(userMbti4) || (!!computedMbti && Array.isArray(answers) && answers.length >= 4);
  const isDefaultOverview = !hasUserScores && !hasUserHobbies && !hasUserGoals && !hasUserMbti && !hasUserRiasec;

  // Vector năng lực 9 chiều của học sinh (chuẩn hóa [0, 1])
  const userVector = buildUserCompetencyVector(scores, rawRiasec, riasecTopCode, mbti, generalAvg);

  // 1. Tính điểm học lực theo môn xét tuyển thực tế (Tối đa 22 điểm)
  function calcAcademicFit(subjectGroupList) {
    if (!vals.length) return 12; // Mức sàn trung tính khi chưa nhập điểm

    const matchedScores = [];
    subjectGroupList.forEach(group => {
      for (const subj of group) {
        if (scores[subj] != null && scores[subj] !== '' && !isNaN(scores[subj])) {
          matchedScores.push(Number(scores[subj]));
          break;
        }
      }
    });

    if (matchedScores.length > 0) {
      const avg = matchedScores.reduce((a, b) => a + b, 0) / matchedScores.length;
      // Trọng số hoàn chỉnh tổ hợp: 3 môn khớp được 100% điểm; nếu chỉ khớp 1 môn thì có độ hoàn chỉnh tương ứng
      const completeness = Math.min(1, matchedScores.length / 3);
      return (avg / 10) * 22 * (0.75 + 0.25 * completeness);
    }

    return generalAvg != null ? (generalAvg / 10) * 13 : 12;
  }

  // 2. Tính độ tương thích sở thích (Tối đa 20 điểm)
  function calcHobbyFit(keywords, entertainmentKeywords = []) {
    if (!allHobbyText) return 0;

    let directMatches = 0;
    keywords.forEach(k => {
      if (keywordHit(allHobbyText, k)) directMatches++;
    });

    let entMatches = 0;
    entertainmentKeywords.forEach(k => {
      if (keywordHit(allHobbyText, k)) entMatches++;
    });

    if (directMatches === 0 && entMatches === 0) return 0;

    let score = 0;
    if (directMatches > 0) {
      score = 8.5 + (directMatches - 1) * 3.5;
    }
    if (entMatches > 0) {
      score += Math.min(4, entMatches * 2);
    }
    return Math.min(20, score);
  }

  // 3. Tính độ tương thích mục tiêu / ước mơ đã chọn (Tối đa 25 điểm - Tôn trọng tuyệt đối định hướng của học sinh)
  function calcGoalFit(keywords) {
    if (!wantedGoalTextNorm) return 0;
    const hasMatch = keywords.some(k => keywordHit(wantedGoalTextNorm, k));
    return hasMatch ? 25 : 0;
  }

  // 4. Tính độ tương thích MBTI (Tối đa 12 điểm)
  function calcMBTI(preferredPairs) {
    if (!mbti) return 5;
    const t = mbti.type;
    let matchCount = 0;
    preferredPairs.forEach(pair => {
      if (pair.length === 4 && t === pair) {
        matchCount += 3; // Khớp chính xác cả 4 chữ cái (vd: 'INTJ' === 'INTJ')
      } else if (pair.length === 2 && t.includes(pair[0]) && t.includes(pair[1])) {
        matchCount += 2; // Khớp cặp 2 chiều kích (vd: 'NT' trong 'INTJ')
      } else if (pair.length === 1 && t.includes(pair)) {
        matchCount += 0.8; // Khớp 1 chiều kích
      }
    });
    return Math.min(12, 4 + matchCount * 2.2);
  }

  // 5. Tính độ tương thích câu trả lời tự bộc lộ (Tối đa 10 điểm)
  function calcReflectFit(keywords) {
    if (!openText) return 0;
    const matches = keywords.filter(k => keywordHit(openTextNorm, k)).length;
    return matches > 0 ? Math.min(10, 5 + (matches - 1) * 2.5) : 0;
  }

  // Danh mục 28 nhóm ngành đào tạo phổ biến tại các trường Đại học Việt Nam
  // TẤT CẢ các ngành đều bắt đầu từ base 40 đồng đều, tuyệt đối không thiên vị!
  // Từ khóa (hobbyKeys / goalKeys / reflectKeys) viết ở dạng KHÔNG DẤU vì đầu vào
  // đã được chuẩn hóa bỏ dấu tiếng Việt trước khi so khớp.
  const careersDefinition = [
    {
      name: 'Công nghệ thông tin & Lập trình phần mềm',
      base: 40,
      subjectGroups: [['Toán'], ['Tin học', 'Vật lý'], ['Tiếng Anh', 'Công nghệ công nghiệp']],
      hobbyKeys: ['lập trình', 'phát triển phần mềm', 'code', 'website', 'ứng dụng di động', 'an toàn thông tin', 'an ninh mạng', 'vi mạch', 'phần cứng máy tính'],
      entHobbyKeys: ['gaming', 'trò chơi điện tử'],
      goalKeys: ['công nghệ thông tin', 'cntt', 'lập trình', 'phần mềm', 'developer', 'an ninh mạng', 'coder', 'web'],
      mbtiPairs: ['INTJ', 'INTP', 'ENTP', 'ISTP', 'NT'],
      reflectKeys: ['công nghệ', 'lập trình', 'code', 'phần mềm', 'máy tính', 'bảo mật', 'thuật toán'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'D01 (Toán, Văn, Anh)', 'D07 (Toán, Hóa, Anh)'],
      bestCombo: 'A00 hoặc A01',
      advice: 'Nên ưu tiên khối A00 hoặc A01 nếu có thế mạnh tự nhiên; hoặc D01 nếu tự tin môn Tiếng Anh.'
    },
    {
      name: 'Khoa học máy tính & Trí tuệ nhân tạo (AI)',
      base: 40,
      subjectGroups: [['Toán'], ['Tin học', 'Vật lý'], ['Tiếng Anh', 'Công nghệ công nghiệp']],
      hobbyKeys: ['trí tuệ nhân tạo', 'ai', 'dữ liệu', 'khoa học dữ liệu', 'toán học', 'tư duy logic', 'nghiên cứu khoa học', 'thiên văn học', 'khám phá vũ trụ', 'machine learning'],
      entHobbyKeys: ['cờ vua', 'board game', 'trò chơi bàn cờ'],
      goalKeys: ['trí tuệ nhân tạo', 'ai', 'khoa học máy tính', 'khoa học dữ liệu', 'data scientist', 'machine learning', 'kỹ sư ai'],
      mbtiPairs: ['INTP', 'INTJ', 'ENTP', 'ISTP', 'NT', 'IN'],
      reflectKeys: ['ai', 'trí tuệ nhân tạo', 'dữ liệu', 'khoa học', 'toán', 'robot', 'thuật toán', 'machine learning'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'D01 (Toán, Văn, Anh)'],
      bestCombo: 'A00 hoặc A01',
      advice: 'Môn Toán tư duy logic và thuật toán là chìa khóa then chốt cho ngành AI & Khoa học dữ liệu.'
    },
    {
      name: 'Kinh tế / Quản trị kinh doanh & Marketing',
      base: 40,
      subjectGroups: [['Toán'], ['Tiếng Anh'], ['Ngữ văn', 'Địa lý', 'GDKT&PL', 'Giáo dục công dân']],
      hobbyKeys: ['khởi nghiệp', 'quản trị kinh doanh', 'đầu tư', 'chứng khoán', 'tài chính', 'bán hàng', 'thương mại', 'marketing', 'quảng cáo', 'tiếp thị số', 'quản lý đội nhóm', 'kỹ năng lãnh đạo', 'logistics', 'chuỗi cung ứng', 'kế toán', 'kiểm toán'],
      entHobbyKeys: ['kinh doanh', 'chiến thuật nhóm'],
      goalKeys: ['kinh tế', 'quản trị kinh doanh', 'qtkd', 'marketing', 'tài chính', 'ngân hàng', 'kinh doanh', 'logistics', 'doanh nhân', 'ceo', 'thương mại', 'kế toán', 'kiểm toán', 'xuất nhập khẩu'],
      mbtiPairs: ['ENTJ', 'ESTJ', 'ESTP', 'ENTP', 'ENFJ', 'ESFJ', 'ET', 'ES'],
      reflectKeys: ['kinh doanh', 'khởi nghiệp', 'tài chính', 'quản lý', 'marketing', 'doanh nghiệp', 'lãnh đạo', 'đầu tư', 'thương mại'],
      combinations: ['A01 (Toán, Lý, Anh)', 'D01 (Toán, Văn, Anh)', 'A00 (Toán, Lý, Hóa)', 'D07 (Toán, Hóa, Anh)'],
      bestCombo: 'D01 hoặc A01',
      advice: 'Khối D01 và A01 có chỉ tiêu lớn nhất tại các trường như Ngoại thương, Kinh tế Quốc dân, UEH.'
    },
    {
      name: 'Tài chính - Ngân hàng & Kế toán - Kiểm toán',
      base: 40,
      subjectGroups: [['Toán'], ['Tiếng Anh', 'GDKT&PL'], ['Ngữ văn', 'Tin học']],
      hobbyKeys: ['tài chính', 'chứng khoán', 'đầu tư', 'kế toán', 'kiểm toán', 'thuế tài chính', 'toán học', 'tư duy logic'],
      entHobbyKeys: ['board game', 'chiến thuật nhóm'],
      goalKeys: ['tài chính', 'ngân hàng', 'kế toán', 'kiểm toán', 'thuế', 'đầu tư', 'chứng khoán', 'tín dụng', 'bảo hiểm'],
      mbtiPairs: ['ISTJ', 'ESTJ', 'INTJ', 'ENTJ', 'ISTP', 'ST', 'TJ'],
      reflectKeys: ['tài chính', 'kế toán', 'con số', 'tính toán', 'chính xác', 'ngân hàng', 'đầu tư'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'D01 (Toán, Văn, Anh)', 'D07 (Toán, Hóa, Anh)'],
      bestCombo: 'A00 hoặc A01',
      advice: 'Ngành này đòi hỏi nền Toán vững và sự cẩn trọng; nên luyện thêm kỹ năng Excel và đọc báo cáo tài chính.'
    },
    {
      name: 'Y khoa / Dược học & Khoa học sức khỏe',
      base: 40,
      subjectGroups: [['Sinh học', 'Công nghệ nông nghiệp'], ['Hóa học'], ['Toán', 'Tiếng Anh']],
      hobbyKeys: ['y học', 'y tế', 'khám chữa bệnh', 'dược học', 'thảo dược', 'hóa dược', 'nghiên cứu khoa học', 'chăm sóc động vật', 'sức khỏe tinh thần', 'thể hình', 'fitness', 'yoga', 'thiền định'],
      entHobbyKeys: ['chăm sóc'],
      goalKeys: ['bác sĩ', 'y khoa', 'y đa khoa', 'dược sĩ', 'dược', 'y tế', 'điều dưỡng', 'nha sĩ', 'răng hàm mặt', 'y - dược', 'bệnh viện', 'cứu người', 'thú y', 'y học cổ truyền'],
      mbtiPairs: ['ISFJ', 'INFJ', 'ISTJ', 'ISFP', 'ESFJ', 'ENFJ', 'IS', 'IF'],
      reflectKeys: ['bác sĩ', 'y tế', 'chữa bệnh', 'cứu người', 'dược', 'sức khỏe', 'bệnh viện', 'y khoa', 'chăm sóc'],
      combinations: ['B00 (Toán, Hóa, Sinh)', 'A00 (Toán, Lý, Hóa)', 'D07 (Toán, Hóa, Anh)'],
      bestCombo: 'B00',
      advice: 'Khối B00 là con đường cốt lõi cho Y đa khoa; ngành Dược mở rộng thêm xét tuyển khối A00 và D07.'
    },
    {
      name: 'Điều dưỡng & Kỹ thuật Y sinh',
      base: 40,
      subjectGroups: [['Sinh học'], ['Hóa học'], ['Toán', 'Tiếng Anh']],
      hobbyKeys: ['y tế', 'khám chữa bệnh', 'chăm sóc động vật', 'sức khỏe tinh thần', 'thể hình', 'fitness', 'yoga', 'tình nguyện'],
      entHobbyKeys: ['chăm sóc', 'thú cưng'],
      goalKeys: ['điều dưỡng', 'kỹ thuật y sinh', 'hộ sinh', 'y tế', 'chăm sóc sức khỏe', 'phục hồi chức năng'],
      mbtiPairs: ['ISFJ', 'ESFJ', 'INFJ', 'ISFP', 'ENFJ', 'SF'],
      reflectKeys: ['chăm sóc', 'giúp đỡ', 'kiên nhẫn', 'sức khỏe', 'bệnh nhân', 'điều dưỡng'],
      combinations: ['B00 (Toán, Hóa, Sinh)', 'A00 (Toán, Lý, Hóa)', 'D07 (Toán, Hóa, Anh)'],
      bestCombo: 'B00',
      advice: 'Điều dưỡng có điểm chuẩn dễ thở hơn Y đa khoa nhưng nhu cầu tuyển dụng rất cao, đặc biệt cả thị trường quốc tế.'
    },
    {
      name: 'Kỹ thuật / Cơ điện tử & Tự động hóa',
      base: 40,
      subjectGroups: [['Toán'], ['Vật lý'], ['Công nghệ công nghiệp', 'Tin học', 'Hóa học', 'Tiếng Anh']],
      hobbyKeys: ['cơ khí', 'ô tô', 'chế tạo máy móc', 'điện tử', 'vi mạch', 'phần cứng máy tính', 'kỹ thuật xây dựng', 'thiên văn học', 'năng lượng'],
      entHobbyKeys: ['lắp ráp', 'mô hình', 'diy'],
      goalKeys: ['kỹ thuật', 'cơ khí', 'chế tạo', 'ô tô', 'điện', 'tự động hóa', 'cơ điện tử', 'kỹ sư', 'hàng không', 'xây dựng'],
      mbtiPairs: ['ISTP', 'ISTJ', 'ESTP', 'INTJ', 'ENTJ', 'ST'],
      reflectKeys: ['kỹ thuật', 'cơ khí', 'chế tạo', 'máy móc', 'ô tô', 'robot', 'lắp ráp', 'điện tử', 'công trình'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'C01 (Toán, Văn, Lý)'],
      bestCombo: 'A00 hoặc A01',
      advice: 'Nên tập trung tối đa vào cặp môn Toán - Lý để xét tuyển vào các trường kỹ thuật hàng đầu.'
    },
    {
      name: 'Điện - Điện tử & Năng lượng tái tạo',
      base: 40,
      subjectGroups: [['Toán'], ['Vật lý'], ['Công nghệ công nghiệp', 'Tin học', 'Tiếng Anh']],
      hobbyKeys: ['điện tử', 'vi mạch', 'phần cứng máy tính', 'năng lượng', 'môi trường', 'nghiên cứu khoa học'],
      entHobbyKeys: ['lắp ráp', 'diy', 'mô hình'],
      goalKeys: ['điện', 'điện tử', 'tự động hóa', 'năng lượng', 'năng lượng tái tạo', 'kỹ sư điện', 'điện lực'],
      mbtiPairs: ['ISTP', 'ISTJ', 'INTJ', 'ESTP', 'ST'],
      reflectKeys: ['điện', 'mạch', 'năng lượng', 'kỹ thuật', 'thiết bị', 'lắp đặt'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'D01 (Toán, Văn, Anh)'],
      bestCombo: 'A00 hoặc A01',
      advice: 'Chuyển dịch năng lượng đang tạo nhu cầu lớn cho kỹ sư điện, điện tử và năng lượng tái tạo trong 10 năm tới.'
    },
    {
      name: 'Kiến trúc & Thiết kế nội thất',
      base: 40,
      subjectGroups: [['Toán'], ['Vật lý', 'Công nghệ công nghiệp'], ['Ngữ văn', 'Tiếng Anh']],
      hobbyKeys: ['kiến trúc', 'kỹ thuật xây dựng', 'thiết kế nội thất', 'không gian sống', 'hội họa', 'vẽ tranh', 'mỹ thuật số'],
      entHobbyKeys: ['mô hình', 'diy'],
      goalKeys: ['kiến trúc', 'kiến trúc sư', 'nội thất', 'quy hoạch', 'xây dựng', 'thiết kế không gian'],
      mbtiPairs: ['ISFP', 'INTP', 'INTJ', 'ISTP', 'ENTP', 'FP'],
      reflectKeys: ['kiến trúc', 'không gian', 'công trình', 'thiết kế', 'thẩm mỹ', 'bản vẽ'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'V00 (Toán, Lý, Vẽ)', 'H00 (Văn, Vẽ, Vẽ)', 'D01 (Toán, Văn, Anh)'],
      bestCombo: 'V00 hoặc A00',
      advice: 'Ngành Kiến trúc có thể xét tuyển bằng khối có môn Vẽ (V00, H00) hoặc khối A00 — cần chuẩn bị bài thi vẽ nếu chọn V00/H00.'
    },
    {
      name: 'Xây dựng & Quản lý dự án',
      base: 40,
      subjectGroups: [['Toán'], ['Vật lý'], ['Công nghệ công nghiệp', 'Tiếng Anh', 'Hóa học']],
      hobbyKeys: ['kỹ thuật xây dựng', 'kiến trúc', 'mô hình', 'năng lượng', 'môi trường'],
      entHobbyKeys: ['lắp ráp', 'diy'],
      goalKeys: ['xây dựng', 'cầu đường', 'quản lý dự án', 'kỹ sư xây dựng', 'hạ tầng', 'vật liệu'],
      mbtiPairs: ['ISTJ', 'ESTJ', 'ISTP', 'INTJ', 'ST'],
      reflectKeys: ['xây dựng', 'công trình', 'hạ tầng', 'tổ chức', 'kế hoạch', 'kỹ thuật'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'C01 (Toán, Văn, Lý)'],
      bestCombo: 'A00',
      advice: 'Cần sức khỏe, khả năng làm việc nhóm và tư duy tổ chức; nhiều trường xét cả học bạ cho ngành này.'
    },
    {
      name: 'Nông nghiệp công nghệ cao & Công nghệ thực phẩm',
      base: 40,
      subjectGroups: [['Sinh học', 'Công nghệ nông nghiệp'], ['Hóa học'], ['Toán', 'Tiếng Anh']],
      hobbyKeys: ['môi trường', 'sinh thái', 'nghiên cứu khoa học', 'nấu ăn', 'chăm sóc động vật', 'nông nghiệp'],
      entHobbyKeys: ['làm vườn', 'trồng cây'],
      goalKeys: ['nông nghiệp', 'công nghệ thực phẩm', 'thủy sản', 'chăn nuôi', 'công nghệ sinh học', 'an toàn thực phẩm'],
      mbtiPairs: ['ISTJ', 'ISFJ', 'ISTP', 'INTP', 'ST'],
      reflectKeys: ['nông nghiệp', 'thực phẩm', 'sinh học', 'môi trường', 'cây trồng', 'chế biến'],
      combinations: ['B00 (Toán, Hóa, Sinh)', 'A00 (Toán, Lý, Hóa)', 'D07 (Toán, Hóa, Anh)'],
      bestCombo: 'B00',
      advice: 'Ngành này có điểm chuẩn vừa phải nhưng nhu cầu nhân lực chất lượng cao rất lớn ở Đồng bằng sông Cửu Long và các tỉnh nông nghiệp.'
    },
    {
      name: 'Môi trường & Khoa học bền vững',
      base: 40,
      subjectGroups: [['Sinh học'], ['Hóa học', 'Địa lý'], ['Toán', 'Tiếng Anh']],
      hobbyKeys: ['môi trường', 'sinh thái', 'khí hậu', 'nghiên cứu khoa học', 'cắm trại', 'dã ngoại ngoài trời'],
      entHobbyKeys: ['cắm trại', 'dã ngoại'],
      goalKeys: ['môi trường', 'khoa học môi trường', 'biến đổi khí hậu', 'tài nguyên', 'xử lý nước', 'bền vững'],
      mbtiPairs: ['INFJ', 'INTP', 'ISTJ', 'INFP', 'NF', 'NT'],
      reflectKeys: ['môi trường', 'thiên nhiên', 'khí hậu', 'bền vững', 'bảo vệ', 'sinh thái'],
      combinations: ['B00 (Toán, Hóa, Sinh)', 'A00 (Toán, Lý, Hóa)', 'C00 (Văn, Sử, Địa)', 'D01 (Toán, Văn, Anh)'],
      bestCombo: 'B00 hoặc A00',
      advice: 'Các tổ chức phi chính phủ, doanh nghiệp ESG và cơ quan quản lý đang cần nhiều chuyên gia môi trường.'
    },
    {
      name: 'Luật / Ngoại giao & Khoa học xã hội',
      base: 40,
      subjectGroups: [['Ngữ văn'], ['Lịch sử', 'GDKT&PL', 'Giáo dục công dân'], ['Tiếng Anh', 'Toán']],
      hobbyKeys: ['pháp luật', 'tranh biện', 'công lý xã hội', 'lịch sử', 'triết học', 'nghiên cứu xã hội', 'thuyết trình', 'diễn thuyết', 'giao lưu văn hóa quốc tế', 'võ thuật'],
      entHobbyKeys: ['đọc sách', 'tranh biện'],
      goalKeys: ['luật', 'luật sư', 'pháp lý', 'thẩm phán', 'kiểm sát', 'tòa án', 'ngoại giao', 'nhân quyền', 'chính trị', 'khoa học xã hội'],
      mbtiPairs: ['ENTJ', 'INTJ', 'ESTJ', 'ENFJ', 'INFJ', 'TJ'],
      reflectKeys: ['luật', 'công lý', 'pháp luật', 'tranh biện', 'thuyết trình', 'ngoại giao', 'chính sách', 'xã hội'],
      combinations: ['D01 (Toán, Văn, Anh)', 'C00 (Văn, Sử, Địa)', 'A01 (Toán, Lý, Anh)', 'D14 (Văn, Sử, Anh)'],
      bestCombo: 'D01 hoặc C00',
      advice: 'Khối D01 mang lại cơ hội xét tuyển rộng nhất; khối C00 có lợi thế lớn với ngành Luật và Tòa án.'
    },
    {
      name: 'Công an & Quân đội',
      base: 40,
      subjectGroups: [['Toán'], ['Ngữ văn'], ['Vật lý', 'Hóa học', 'Lịch sử', 'Địa lý', 'Tiếng Anh']],
      hobbyKeys: ['võ thuật', 'thể thao đồng đội', 'thể thao cá nhân', 'pháp luật', 'hoạt động tình nguyện', 'tập gym'],
      entHobbyKeys: ['bóng đá', 'bơi lội'],
      goalKeys: ['công an', 'quân đội', 'cảnh sát', 'bộ đội', 'an ninh', 'sĩ quan', 'quân sự', 'cứu hỏa'],
      mbtiPairs: ['ISTJ', 'ESTJ', 'ISFJ', 'ESTP', 'ISTP', 'SJ'],
      reflectKeys: ['công an', 'quân đội', 'kỷ luật', 'bảo vệ', 'trật tự', 'tổ quốc', 'an ninh'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'C00 (Văn, Sử, Địa)', 'D01 (Toán, Văn, Anh)'],
      bestCombo: 'A00 hoặc A01',
      advice: 'Khối Công an - Quân đội có quy trình xét tuyển riêng: cần khám sức khỏe, kiểm tra chính trị và thi tuyển sinh riêng; hãy tìm hiểu sớm từ lớp 11.'
    },
    {
      name: 'Sư phạm & Quản lý giáo dục',
      base: 40,
      subjectGroups: [['Ngữ văn', 'Toán'], ['Tiếng Anh', 'Lịch sử', 'GDKT&PL', 'Giáo dục công dân'], ['Vật lý', 'Hóa học', 'Sinh học', 'Công nghệ công nghiệp']],
      hobbyKeys: ['giảng dạy', 'đào tạo', 'truyền cảm hứng', 'hoạt động tình nguyện', 'phát triển cộng đồng', 'toán học', 'lịch sử', 'triết học', 'ca hát'],
      entHobbyKeys: ['đọc sách', 'kèm cặp'],
      goalKeys: ['giáo viên', 'sư phạm', 'giảng viên', 'dạy học', 'thầy giáo', 'cô giáo', 'giáo dục', 'huấn luyện viên'],
      mbtiPairs: ['ESFJ', 'ENFJ', 'ISFJ', 'INFJ', 'ESTJ', 'FJ'],
      reflectKeys: ['dạy học', 'giảng dạy', 'giáo dục', 'truyền cảm hứng', 'học sinh', 'sư phạm', 'đào tạo'],
      combinations: ['C00 (Văn, Sử, Địa)', 'D01 (Toán, Văn, Anh)', 'A00 (Toán, Lý, Hóa)', 'B00 (Toán, Hóa, Sinh)'],
      bestCombo: 'Tùy bộ môn chuyên ngành',
      advice: 'Chọn tổ hợp có môn bạn muốn giảng dạy (Dạy Toán - A00/A01; Dạy Văn/Sử - C00/D01; Dạy Ngoại ngữ - D01).'
    },
    {
      name: 'Tâm lý học & Dịch vụ tham vấn / Xã hội',
      base: 40,
      subjectGroups: [['Ngữ văn'], ['Sinh học', 'Tiếng Anh'], ['Toán', 'GDKT&PL', 'Giáo dục công dân']],
      hobbyKeys: ['tâm lý học', 'thấu hiểu cảm xúc con người', 'hoạt động tình nguyện', 'phát triển cộng đồng', 'yoga', 'thiền định', 'sức khỏe tinh thần', 'tình nguyện'],
      entHobbyKeys: ['viết nhật ký', 'đọc sách'],
      goalKeys: ['tâm lý', 'tâm lý học', 'chuyên viên tâm lý', 'tư vấn tâm lý', 'trị liệu', 'tham vấn', 'công tác xã hội'],
      mbtiPairs: ['INFJ', 'INFP', 'ENFJ', 'ISFJ', 'ENFP', 'NF'],
      reflectKeys: ['tâm lý', 'thấu hiểu', 'lắng nghe', 'chia sẻ', 'chữa lành', 'con người', 'cảm xúc'],
      combinations: ['D01 (Toán, Văn, Anh)', 'B00 (Toán, Hóa, Sinh)', 'C00 (Văn, Sử, Địa)'],
      bestCombo: 'D01 hoặc B00',
      advice: 'Nhu cầu chuyên viên tư vấn tâm lý học đường và trị liệu cảm xúc đang tăng trưởng nhanh chóng.'
    },
    {
      name: 'Truyền thông / Báo chí & Quan hệ công chúng (PR)',
      base: 40,
      subjectGroups: [['Ngữ văn'], ['Tiếng Anh'], ['Lịch sử', 'Toán']],
      hobbyKeys: ['viết lách', 'báo chí', 'sáng tạo nội dung số', 'nhiếp ảnh', 'quay phim', 'dựng video', 'thuyết trình', 'diễn thuyết', 'mc dẫn chương trình', 'ca hát', 'chơi nhạc cụ', 'nhảy hiện đại', 'marketing', 'quảng cáo'],
      entHobbyKeys: ['mạng xã hội', 'podcast', 'tiktok', 'youtube'],
      goalKeys: ['báo chí', 'truyền thông', 'nhà báo', 'biên tập viên', 'pr', 'quan hệ công chúng', 'copywriter', 'content creator', 'mc'],
      mbtiPairs: ['ENFP', 'ENTP', 'ENFJ', 'ESFP', 'INFP', 'EN'],
      reflectKeys: ['báo chí', 'truyền thông', 'viết lách', 'sáng tạo nội dung', 'podcast', 'mc', 'quảng bá', 'kể chuyện'],
      combinations: ['D01 (Toán, Văn, Anh)', 'C00 (Văn, Sử, Địa)', 'D14 (Văn, Sử, Anh)'],
      bestCombo: 'D01 hoặc C00',
      advice: 'Ngành truyền thông đòi hỏi khả năng sáng tạo ngôn từ sắc bén kết hợp cùng kỹ năng số hóa.'
    },
    {
      name: 'Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện',
      base: 40,
      subjectGroups: [['Toán'], ['Tin học', 'Công nghệ công nghiệp', 'Vật lý'], ['Tiếng Anh', 'Ngữ văn']],
      hobbyKeys: ['hội họa', 'vẽ tranh', 'mỹ thuật số', 'thiết kế đồ họa', 'đa phương tiện', 'nhiếp ảnh', 'quay phim', 'dựng video', 'thiết kế thời trang', 'thiết kế nội thất'],
      entHobbyKeys: ['anime', 'manga', 'xem phim'],
      goalKeys: ['thiết kế đồ họa', 'designer', 'graphic design', 'họa sĩ', 'thiết kế', 'digital art', 'ui/ux', 'dựng phim', 'hoạt hình', 'thời trang'],
      mbtiPairs: ['ISFP', 'INFP', 'ENFP', 'INTP', 'ISTP', 'FP'],
      reflectKeys: ['thiết kế', 'nghệ thuật', 'đồ họa', 'sáng tạo', 'hình ảnh', 'mỹ thuật', 'thẩm mỹ', 'không gian'],
      combinations: ['D01 (Toán, Văn, Anh)', 'V00 (Toán, Lý, Vẽ)', 'H00 (Văn, Vẽ, Vẽ)', 'A01 (Toán, Lý, Anh)'],
      bestCombo: 'D01 hoặc V00',
      advice: 'Rất phù hợp với bạn trẻ có gu thẩm mỹ cao, đam mê nghệ thuật thị giác và truyền thông số.'
    },
    {
      name: 'Âm nhạc, Biểu diễn & Nghệ thuật sân khấu',
      base: 40,
      subjectGroups: [['Ngữ văn'], ['Tiếng Anh', 'Lịch sử'], ['Toán']],
      hobbyKeys: ['ca hát', 'thanh nhạc', 'chơi nhạc cụ', 'sáng tác âm nhạc', 'nhảy hiện đại', 'vũ đạo', 'biểu diễn'],
      entHobbyKeys: ['xem phim', 'nghe nhạc'],
      goalKeys: ['âm nhạc', 'ca sĩ', 'nhạc sĩ', 'diễn viên', 'biểu diễn', 'sân khấu', 'nghệ thuật', 'vũ công'],
      mbtiPairs: ['ISFP', 'ESFP', 'ENFP', 'INFP', 'SP'],
      reflectKeys: ['âm nhạc', 'biểu diễn', 'sân khấu', 'nghệ thuật', 'cảm xúc', 'sáng tác'],
      combinations: ['D01 (Toán, Văn, Anh)', 'N00 (Văn, Năng khiếu Âm nhạc 1, Năng khiếu Âm nhạc 2)', 'H00 (Văn, Vẽ, Vẽ)'],
      bestCombo: 'N00 (có môn năng khiếu)',
      advice: 'Các trường nghệ thuật xét tuyển bằng tổ hợp có môn Năng khiếu — cần luyện thi năng khiếu từ sớm.'
    },
    {
      name: 'Thể thao & Khoa học vận động',
      base: 40,
      subjectGroups: [['Sinh học'], ['Toán', 'Tiếng Anh'], ['Ngữ văn']],
      hobbyKeys: ['thể thao đồng đội', 'thể thao cá nhân', 'bóng đá', 'bơi lội', 'tập gym', 'thể hình', 'fitness', 'võ thuật', 'yoga'],
      entHobbyKeys: ['bóng rổ', 'cầu lông'],
      goalKeys: ['thể thao', 'giáo dục thể chất', 'huấn luyện viên', 'vận động viên', 'quản lý thể thao', 'phục hồi chức năng'],
      mbtiPairs: ['ESTP', 'ESFP', 'ISTP', 'ESTJ', 'SP'],
      reflectKeys: ['thể thao', 'vận động', 'sức khỏe', 'luyện tập', 'đồng đội', 'huấn luyện'],
      combinations: ['B00 (Toán, Hóa, Sinh)', 'A00 (Toán, Lý, Hóa)', 'D01 (Toán, Văn, Anh)', 'T00 (Toán, Văn, Năng khiếu TDTT)'],
      bestCombo: 'T00 hoặc B00',
      advice: 'Ngoài trường thể dục thể thao, nhiều trường sư phạm và y dược có ngành liên quan đến vận động và phục hồi chức năng.'
    },
    {
      name: 'Du lịch / Quản trị khách sạn & Dịch vụ F&B',
      base: 40,
      subjectGroups: [['Tiếng Anh'], ['Địa lý', 'Ngữ văn'], ['Lịch sử', 'Toán']],
      hobbyKeys: ['du lịch', 'đi phượt', 'trải nghiệm khám phá', 'nấu ăn', 'nghệ thuật ẩm thực', 'pha chế đồ uống', 'quản trị dịch vụ khách sạn', 'nhà hàng', 'cắm trại', 'học ngoại ngữ', 'giao lưu văn hóa quốc tế'],
      entHobbyKeys: ['phượt', 'camping', 'ẩm thực'],
      goalKeys: ['du lịch', 'quản trị khách sạn', 'khách sạn', 'hướng dẫn viên', 'resort', 'nhà hàng', 'f&b', 'đầu bếp', 'lữ hành', 'dịch vụ'],
      mbtiPairs: ['ESFP', 'ESTP', 'ESFJ', 'ENFP', 'ISFP', 'ES'],
      reflectKeys: ['du lịch', 'khách sạn', 'ẩm thực', 'trải nghiệm', 'giao tiếp', 'dịch vụ', 'khám phá'],
      combinations: ['D01 (Toán, Văn, Anh)', 'D14 (Văn, Sử, Anh)', 'D15 (Văn, Địa, Anh)', 'C00 (Văn, Sử, Địa)'],
      bestCombo: 'D01 hoặc D14',
      advice: 'Khả năng ngoại ngữ tốt và sự năng động, mến khách là lợi thế cạnh tranh hàng đầu.'
    },
    {
      name: 'Ngôn ngữ học & Biên phiên dịch quốc tế',
      base: 40,
      subjectGroups: [['Tiếng Anh'], ['Ngữ văn'], ['Lịch sử', 'Địa lý', 'Toán']],
      hobbyKeys: ['học ngoại ngữ', 'giao lưu văn hóa quốc tế', 'viết lách', 'báo chí', 'dịch thuật', 'thuyết trình', 'du lịch'],
      entHobbyKeys: ['xem phim', 'nghe nhạc'],
      goalKeys: ['ngôn ngữ', 'ngôn ngữ anh', 'biên dịch', 'phiên dịch', 'dịch thuật', 'tiếng trung', 'tiếng hàn', 'tiếng nhật', 'ngoại ngữ', 'ngôn ngữ học'],
      mbtiPairs: ['INFJ', 'INFP', 'ENFP', 'ISFP', 'INTJ', 'IN'],
      reflectKeys: ['ngoại ngữ', 'ngôn ngữ', 'tiếng anh', 'dịch thuật', 'văn hóa quốc tế', 'song ngữ'],
      combinations: ['D01 (Toán, Văn, Anh)', 'D14 (Văn, Sử, Anh)', 'D15 (Văn, Địa, Anh)', 'A01 (Toán, Lý, Anh)'],
      bestCombo: 'D01 (Ngoại ngữ nhân hệ số 2)',
      advice: 'Thế mạnh vượt trội về ngoại ngữ mở ra cơ hội làm việc trong các tập đoàn đa quốc gia và tổ chức ngoại giao.'
    },
    {
      name: 'Logistics & Quản trị chuỗi cung ứng',
      base: 40,
      subjectGroups: [['Toán'], ['Tiếng Anh'], ['Địa lý', 'Vật lý', 'Ngữ văn']],
      hobbyKeys: ['logistics', 'chuỗi cung ứng', 'quản lý đội nhóm', 'thương mại', 'bán hàng', 'quản trị kinh doanh'],
      entHobbyKeys: ['board game', 'chiến thuật nhóm'],
      goalKeys: ['logistics', 'chuỗi cung ứng', 'xuất nhập khẩu', 'hải quan', 'vận tải', 'quản lý kho'],
      mbtiPairs: ['ESTJ', 'ISTJ', 'ENTJ', 'ESTP', 'ST', 'TJ'],
      reflectKeys: ['logistics', 'tổ chức', 'vận chuyển', 'quy trình', 'kế hoạch', 'tối ưu'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'D01 (Toán, Văn, Anh)', 'D07 (Toán, Hóa, Anh)'],
      bestCombo: 'A01 hoặc D01',
      advice: 'Logistics là ngành có nhu cầu nhân lực rất lớn ở các khu công nghiệp và cảng biển; tiếng Anh là bắt buộc.'
    },
    {
      name: 'Hàng không & Hàng hải',
      base: 40,
      subjectGroups: [['Toán'], ['Vật lý', 'Tiếng Anh'], ['Địa lý', 'Hóa học']],
      hobbyKeys: ['thiên văn học', 'khám phá vũ trụ', 'du lịch', 'học ngoại ngữ', 'cơ khí', 'ô tô'],
      entHobbyKeys: ['mô hình', 'lắp ráp'],
      goalKeys: ['hàng không', 'phi công', 'hàng hải', 'thuyền trưởng', 'hàng không học', 'sân bay', 'vận tải biển'],
      mbtiPairs: ['ISTP', 'ESTJ', 'ISTJ', 'ENTJ', 'ST'],
      reflectKeys: ['hàng không', 'máy bay', 'biển', 'tàu', 'vận tải', 'kỷ luật', 'chính xác'],
      combinations: ['A00 (Toán, Lý, Hóa)', 'A01 (Toán, Lý, Anh)', 'D01 (Toán, Văn, Anh)'],
      bestCombo: 'A01',
      advice: 'Ngành phi công và hàng hải có yêu cầu rất cao về sức khỏe, tiếng Anh và chi phí đào tạo — cần tìm hiểu kỹ trước khi đăng ký.'
    }
  ];

  // Tính điểm tổng hợp bằng thuật toán Cosine Similarity 9 chiều + MCDA (Chuẩn hóa [35..98])
  const result = careersDefinition.map(c => {
    const academicFit = calcAcademicFit(c.subjectGroups); // [0..22]
    const hobbyFit = calcHobbyFit(c.hobbyKeys, c.entHobbyKeys); // [0..20]
    const goalFit = calcGoalFit(c.goalKeys); // [0..25]
    const mbtiFit = calcMBTI(c.mbtiPairs); // [0..12]
    const reflectFit = calcReflectFit(c.reflectKeys); // [0..10]

    const careerVector = CAREER_COMPETENCY_BENCHMARKS[c.name] || {
      R: 0.5, I: 0.6, A: 0.5, S: 0.6, E: 0.6, C: 0.6, STEM: 0.6, BIO: 0.5, LANG: 0.6
    };
    const cosineSimilarity = calculateCosineSimilarity(userVector, careerVector);
    const cosinePercent = Math.round(cosineSimilarity * 100);
    const competencyGaps = analyzeCompetencyGaps(userVector, careerVector);

    // Chuẩn hóa các trụ cột về [0, 1]
    const academicNorm = Math.min(1, Math.max(0, academicFit / 22));
    const hobbyNorm = Math.min(1, Math.max(0, hobbyFit / 20));
    const goalNorm = Math.min(1, Math.max(0, goalFit / 25));
    const mbtiNorm = Math.min(1, Math.max(0, mbtiFit / 12));
    const reflectNorm = Math.min(1, Math.max(0, reflectFit / 10));

    // Trọng số đa tiêu chí (MCDA) kết hợp Cosine Similarity:
    // - 44% Độ tương đồng góc Cosine 9 chiều (RIASEC + Học thuật nền tảng)
    // - 22% Năng lực học tập theo tổ hợp môn thực tế (chống bẫy bất biến độ lớn của Cosine thuần)
    // - 22% Sở thích, Mục tiêu & Tự bộc lộ cá nhân
    // - 12% Độ tương thích tính cách MBTI
    const interestNorm = (goalNorm * 0.50) + (hobbyNorm * 0.35) + (reflectNorm * 0.15);
    const wCosine = cosineSimilarity * 0.44;
    const wAcademic = academicNorm * 0.22;
    const wInterest = interestNorm * 0.22;
    const wMbti = mbtiNorm * 0.12;
    const blendedFit = wCosine + wAcademic + wInterest + wMbti;

    // Tỷ trọng đóng góp XAI (Explainable AI) quy về tổng 100%
    const rawAcadShare = wAcademic + (cosineSimilarity * 0.10);
    const rawPersShare = (cosineSimilarity * 0.34) + wMbti;
    const rawIntShare = wInterest;
    const totalShare = Math.max(1e-6, rawAcadShare + rawPersShare + rawIntShare);
    const academicPct = Math.round((rawAcadShare / totalShare) * 100);
    const personalityPct = Math.round((rawPersShare / totalShare) * 100);
    const interestPct = Math.max(0, 100 - academicPct - personalityPct);

    // Ánh xạ sang thang điểm hiển thị [35..98]
    const finalScore = Math.max(35, Math.min(98, Math.round(35 + blendedFit * 63)));

    return {
      name: c.name,
      base: c.base,
      score: finalScore,
      cosineSimilarity: Number(cosineSimilarity.toFixed(4)),
      cosinePercent,
      userVector,
      careerVector,
      competencyGaps,
      xaiBreakdown: {
        academicPct,
        personalityPct,
        interestPct,
        normalizedPillars: {
          academic: Number(academicNorm.toFixed(2)),
          riasecCosine: Number(cosineSimilarity.toFixed(2)),
          hobby: Number(hobbyNorm.toFixed(2)),
          goal: Number(goalNorm.toFixed(2)),
          mbti: Number(mbtiNorm.toFixed(2))
        }
      },
      matchedHobbyKeys: c.hobbyKeys.filter(k => allHobbyText && keywordHit(allHobbyText, k)),
      matchedGoalKeys: c.goalKeys.filter(k => wantedGoalTextNorm && keywordHit(wantedGoalTextNorm, k)),
      academicFit,
      hobbyFit,
      goalFit,
      mbtiFit,
      reflectFit,
      combinations: c.combinations,
      bestCombo: c.bestCombo,
      advice: c.advice,
      subjectGroups: c.subjectGroups
    };
  });

  // Sắp xếp giảm dần theo điểm số phù hợp với cơ chế giải quyết đồng điểm khoa học & khách quan
  result.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.cosineSimilarity !== a.cosineSimilarity) return b.cosineSimilarity - a.cosineSimilarity;
    if (b.goalFit !== a.goalFit) return b.goalFit - a.goalFit;
    if (b.hobbyFit !== a.hobbyFit) return b.hobbyFit - a.hobbyFit;
    if (b.academicFit !== a.academicFit) return b.academicFit - a.academicFit;
    if (b.mbtiFit !== a.mbtiFit) return b.mbtiFit - a.mbtiFit;
    return 0;
  });

  // Gán nhãn độ phù hợp
  result.forEach((x, idx) => {
    if (isDefaultOverview) {
      x.fitLevel = 'Khám phá tổng quan';
    } else {
      if (idx === 0) x.fitLevel = '🌟 Phù hợp nhất';
      else if (idx === 1) x.fitLevel = '✨ Phù hợp rất cao';
      else if (idx === 2) x.fitLevel = '✨ Phù hợp cao';
      else x.fitLevel = '👍 Khá phù hợp';
    }
  });

  // Xây dựng lập luận chi tiết, minh bạch cho từng ngành
  result.forEach(x => {
    // 1. Phân tích Điểm số & Năng lực học tập
    const relevantSubjects = [];
    x.subjectGroups.forEach(group => {
      for (const subj of group) {
        if (scores[subj] != null && scores[subj] !== '' && !isNaN(scores[subj])) {
          relevantSubjects.push(`${subj} (${scores[subj]})`);
          break;
        }
      }
    });

    let academicDetail = '';
    if (relevantSubjects.length) {
      academicDetail = `Các môn thế mạnh tương thích: <strong>${relevantSubjects.join(', ')}</strong> (Điểm TB chung: ${vals.length ? generalAvg.toFixed(1) : 'Chưa có'}). Rất phù hợp tổ hợp xét tuyển <strong>${x.bestCombo}</strong>.`;
    } else if (vals.length) {
      academicDetail = `Điểm trung bình các môn đã nhập đạt <strong>${generalAvg.toFixed(1)}</strong>. Nhóm ngành này phù hợp xét tuyển các tổ hợp: ${x.combinations.join(', ')}.`;
    } else {
      academicDetail = `Bạn chưa nhập điểm môn học cụ thể. Ngành này xét tuyển các tổ hợp: ${x.combinations.join(', ')}.`;
    }

    // 2. Phân tích MBTI & phong cách tư duy
    let mbtiDetail = '';
    if (mbti && mbti.type) {
      const traitNote = mbti.vietnameseTrait ? ` (${mbti.vietnameseTrait})` : '';
      mbtiDetail = `Nhóm tính cách <strong>[${mbti.type}] ${mbti.title || ''}</strong>${traitNote}. ${mbti.desc || ''} Phong cách tư duy và hành động này là ưu thế lớn trong môi trường ${x.name}.`;
    } else {
      mbtiDetail = `Dựa trên kết quả khảo sát, phong cách tư duy của bạn có xu hướng phù hợp với văn hóa làm việc của ngành ${x.name}.`;
    }

    // 3. Phân tích Sở thích & Đam mê
    let hobbyDetail = '';
    const selectedList = hobbies.selected || [];
    if (selectedList.length || hobbies.custom) {
      const allList = [...selectedList];
      if (hobbies.custom) allList.push(`"${hobbies.custom}"`);
      hobbyDetail = `Sở thích bạn đã chọn: <strong>${allList.slice(0, 5).join(', ')}${allList.length > 5 ? '...' : ''}</strong>. Sự say mê tự nhiên này mang lại động lực học tập và nghiên cứu bền bỉ.`;
    } else {
      hobbyDetail = 'Bạn chưa chọn danh mục sở thích cụ thể (có thể bổ sung tại bước Sở thích để tăng độ chuẩn xác).';
    }

    // 4. Phân tích Tiếng nói tự thân (Câu hỏi tự bộc lộ & Đáp án E)
    let selfReflectDetail = '';
    const hasAnyReflect = selfReflect.strengths || selfReflect.idealEnv || selfReflect.vision || customValues.length;
    if (hasAnyReflect) {
      const items = [];
      if (selfReflect.strengths) items.push(`<li><strong>Điểm mạnh tự tin nhất:</strong> "${selfReflect.strengths}"</li>`);
      if (selfReflect.idealEnv) items.push(`<li><strong>Môi trường làm việc mong muốn:</strong> "${selfReflect.idealEnv}"</li>`);
      if (selfReflect.vision) items.push(`<li><strong>Mục tiêu & khát vọng đóng góp:</strong> "${selfReflect.vision}"</li>`);
      if (customValues.length) items.push(`<li><strong>Phương án riêng ở phần trắc nghiệm (Đáp án E):</strong> "${customValues.slice(0, 2).join('; ')}"</li>`);
      selfReflectDetail = `<ul style="margin:4px 0 0 16px;padding:0;">${items.join('')}</ul>`;
    } else {
      selfReflectDetail = 'Bạn chưa điền phần câu hỏi tự bộc lộ (có thể bổ sung tại bước Khám phá tính cách để AI phân tích sâu hơn).';
    }

    x.evidence = {
      academic: academicDetail,
      mbti: mbtiDetail,
      hobby: hobbyDetail,
      selfReflect: selfReflectDetail,
      hasSelfReflect: !!hasAnyReflect
    };

    // Giải thích AI (Explainable AI - XAI): 3 gạch đầu dòng ngắn gọn (Điểm số · Tính cách · Sở thích)
    const topStrAxes = (x.competencyGaps && x.competencyGaps.topStrengths && x.competencyGaps.topStrengths.length)
      ? x.competencyGaps.topStrengths.map(s => `${s.short} (${s.userScore10}/10)`).slice(0, 2).join(', ')
      : 'nền tảng ổn định';
    const xaiReason1 = relevantSubjects.length
      ? `<strong>Điểm số:</strong> ${relevantSubjects.join(', ')} — hợp tổ hợp <strong>${x.bestCombo}</strong>.`
      : (vals.length
        ? `<strong>Điểm số:</strong> TB ${generalAvg.toFixed(1)}/10 — phù hợp tổ hợp <strong>${x.bestCombo}</strong>.`
        : `<strong>Điểm số:</strong> Xét tuyển tổ hợp <strong>${x.bestCombo}</strong>.`);

    const mbtiTag = (mbti && mbti.type) ? ` · ${mbti.type}` : '';
    const xaiReason2 = `<strong>Tính cách:</strong> Cosine <strong>${x.cosinePercent}%</strong>${mbtiTag} — nổi trội ${topStrAxes}.`;

    let xaiReason3 = '';
    if (x.matchedGoalKeys && x.matchedGoalKeys.length && x.matchedHobbyKeys && x.matchedHobbyKeys.length) {
      xaiReason3 = `<strong>Sở thích &amp; Mục tiêu:</strong> Khớp "${x.matchedGoalKeys[0]}" &amp; "${x.matchedHobbyKeys.slice(0, 2).join(', ')}".`;
    } else if (x.matchedGoalKeys && x.matchedGoalKeys.length) {
      xaiReason3 = `<strong>Mục tiêu:</strong> Đúng định hướng "${x.matchedGoalKeys[0]}".`;
    } else if (x.matchedHobbyKeys && x.matchedHobbyKeys.length) {
      xaiReason3 = `<strong>Sở thích:</strong> Hợp "${x.matchedHobbyKeys.slice(0, 2).join(', ')}".`;
    } else {
      xaiReason3 = `<strong>Định hướng:</strong> Độ lệch năng lực thấp so với chuẩn ngành.`;
    }
    x.xaiReasons = [xaiReason1, xaiReason2, xaiReason3];

    x.reason = `Điểm phù hợp (${x.score}% · Cosine ${x.cosinePercent}%) được tổng hợp minh bạch từ Học thuật (${x.xaiBreakdown.academicPct}%), Tính cách RIASEC/MBTI (${x.xaiBreakdown.personalityPct}%) và Sở thích/Mục tiêu (${x.xaiBreakdown.interestPct}%).`;
  });

  const displayGoal = goals.dreamMajor
    ? goals.dreamMajor
    : (goals.selected && goals.selected.length
      ? goals.selected.join(', ')
      : (goals.dreamCareer
        || (goals.noGoal === true
          ? 'Chưa đặt mục tiêu — NS AI gợi ý dựa trên điểm số, sở thích và tính cách'
          : 'Khám phá ngành nghề')));

  return {
    province: info.province,
    grade: info.grade,
    goals: goals.selected || [],
    goalText: displayGoal,
    selfReflect: selfReflect,
    isDefaultOverview: isDefaultOverview,
    algorithm: 'CosineSimilarity-9D-v2',
    competencyAxes: COMPETENCY_AXES,
    userVector: userVector,
    results: result.slice(0, 6)
  };
}




// Tìm tỉnh/thành trong trang Thông tin
(function setupProvinceSearch() {
  const search = document.getElementById('provinceSearch');
  const select = document.getElementById('province');
  if (!search || !select) return;

  const provinces = Array.from(select.options)
    .slice(1)
    .map(o => o.textContent.trim());

  const normalize = s => s.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

  search.addEventListener('input', function () {
    const keyword = normalize(this.value.trim());
    const current = select.value;
    select.innerHTML = '<option value="">-- Chọn tỉnh/thành --</option>';

    provinces
      .filter(name => !keyword || normalize(name).includes(keyword))
      .forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
      });

    if (provinces.includes(current)) select.value = current;
  });
})();

// Sao lưu & Khôi phục hồ sơ người dùng (Export / Import JSON)
function exportProfile() {
  const keys = ['ns_current_user', 'ns_accounts', 'ns_ai_user_profile', 'ns_info', 'ns_scores', 'ns_hobbies', 'ns_personalityAnswers', 'ns_goals', 'ns_academicProfile', 'ns_academic_profile', 'ns_mbtiType', 'ns_mbti4', 'ns_mbtiData', 'ns_riasecScores', 'ns_riasecTopCode'];
  const data = {};
  keys.forEach(function (k) { var v = localStorage.getItem(k); if (v) { try { data[k] = JSON.parse(v); } catch (e) { data[k] = v; } } });
  data._exported_at = new Date().toISOString();
  data._version = '1.0';
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'ns_ai_profile_backup.json'; a.click();
  URL.revokeObjectURL(url);
  alert('Xuất hồ sơ thành công! Hãy lưu file này ở nơi an toàn.');
}

function importProfile(event) {
  var file = event.target.files[0];
  if (!file) return;
  if (!confirm('Nhập hồ sơ sẽ ghi đè dữ liệu hiện tại. Bạn có chắc không?')) return;
  var reader = new FileReader();
  reader.onload = function (e) {
    try {
      var data = JSON.parse(e.target.result);
      var keys = ['ns_current_user', 'ns_accounts', 'ns_ai_user_profile', 'ns_info', 'ns_scores', 'ns_hobbies', 'ns_personalityAnswers', 'ns_goals', 'ns_academicProfile', 'ns_academic_profile', 'ns_mbtiType', 'ns_mbti4', 'ns_mbtiData', 'ns_riasecScores', 'ns_riasecTopCode'];
      keys.forEach(function (k) { if (data[k] !== undefined) localStorage.setItem(k, JSON.stringify(data[k])); });
      if (data.ns_academic_profile !== undefined && data.ns_academicProfile === undefined) {
        localStorage.setItem('ns_academicProfile', JSON.stringify(data.ns_academic_profile));
      } else if (data.ns_academicProfile !== undefined && data.ns_academic_profile === undefined) {
        localStorage.setItem('ns_academic_profile', JSON.stringify(data.ns_academicProfile));
      }
      if (typeof syncUnifiedProfile === 'function') syncUnifiedProfile();
      alert('Nhập hồ sơ thành công! Trang sẽ tải lại.');
      location.reload();
    } catch (err) { alert('File không hợp lệ. Vui lòng chọn file JSON đã xuất từ NS AI.'); }
  };
  reader.readAsText(file);
}

if (typeof window !== 'undefined') {
  window.exportProfile = exportProfile;
  window.importProfile = importProfile;
}

// ==========================================================================
// HỆ THỐNG CHIA SẺ HỒ SƠ ĐỊNH HƯỚNG BẰNG LIÊN KẾT (PORTABLE PROFILE URL)
// ==========================================================================
(function initNSShareProfileModule() {
  function safeUtf8ToBase64(str) {
    if (typeof str !== 'string') return '';
    try {
      if (typeof TextEncoder !== 'undefined' && typeof btoa === 'function') {
        const bytes = new TextEncoder().encode(str);
        let binary = '';
        const len = bytes.length;
        for (let i = 0; i < len; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
      }
    } catch (e) { }
    try {
      return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (match, p1) {
        return String.fromCharCode(parseInt(p1, 16));
      }));
    } catch (e) {
      return '';
    }
  }

  function safeBase64ToUtf8(b64) {
    if (!b64 || typeof b64 !== 'string') return null;
    try {
      let str = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
      str = str.replace(/ /g, '+');
      while (str.length % 4 !== 0) {
        str += '=';
      }
      if (typeof atob === 'function') {
        const binary = atob(str);
        try {
          if (typeof TextDecoder !== 'undefined' && typeof Uint8Array !== 'undefined') {
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) {
              bytes[i] = binary.charCodeAt(i);
            }
            return new TextDecoder('utf-8').decode(bytes);
          }
        } catch (e) { }
        return decodeURIComponent(Array.prototype.map.call(binary, function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function getProfileData() {
    const info = (typeof read === 'function' ? read('info') : null) || {};
    let candidateName = '';
    if (info.name && info.name.trim()) candidateName = info.name.trim();
    else if (info.studentName && info.studentName.trim()) candidateName = info.studentName.trim();
    else if (typeof getCurrentUser === 'function') {
      const cu = getCurrentUser();
      if (cu && cu !== 'Học sinh') candidateName = cu;
    }
    if (!candidateName) candidateName = 'Học sinh';

    const scores = (typeof read === 'function' ? read('scores') : null) || {};
    const hobbies = (typeof read === 'function' ? read('hobbies') : null) || { selected: [], custom: '' };
    const answers = (typeof read === 'function' ? read('personalityAnswers') : null) || [];
    const customPersonalityAnswers = (typeof read === 'function' ? (read('personalityCustomAnswers') || read('customPersonalityAnswers')) : null) || {};
    const selfReflect = (typeof read === 'function' ? read('personalitySelfReflect') : null) || { strengths: '', idealEnv: '', vision: '' };
    const goals = (typeof read === 'function' ? read('goals') : null) || { selected: [], admissionMethods: [], other: '' };
    const savedAcademicProfile = (typeof read === 'function' ? read('academicProfile') : null) || {};
    const academicProfile = normalizeAcademicProfile(savedAcademicProfile, goals);

    const userMbti4Info = typeof getUserMBTI4 === 'function' ? getUserMBTI4() : null;
    let mbti4 = userMbti4Info ? userMbti4Info.type : normalizeMbti4(typeof read === 'function' ? read('mbti4') : null);
    let mbtiAxes = normalizeMbtiAxes(typeof read === 'function' ? read('mbtiAxes') : null) || (userMbti4Info && userMbti4Info.axes) || null;
    let hollandCode = typeof read === 'function' ? read('riasecTopCode') : null;
    let mbtiType = typeof read === 'function' ? read('mbtiType') : null;
    let riasecScores = typeof read === 'function' ? read('riasecScores') : null;
    const savedMbtiData = typeof read === 'function' ? read('mbtiData') : null;

    if (savedMbtiData && typeof savedMbtiData === 'object') {
      if (!hollandCode && savedMbtiData.riasecTopCode) hollandCode = savedMbtiData.riasecTopCode;
      if (!hollandCode && savedMbtiData.riasec && savedMbtiData.riasec.topCode) hollandCode = savedMbtiData.riasec.topCode;
      if (!mbti4) mbti4 = normalizeMbti4(savedMbtiData.mbti4 || savedMbtiData.type);
      if (!mbtiType && savedMbtiData.type) mbtiType = savedMbtiData.type;
      if (!riasecScores && savedMbtiData.riasecScores) riasecScores = savedMbtiData.riasecScores;
      if (!riasecScores && savedMbtiData.riasec && savedMbtiData.riasec.scores) riasecScores = savedMbtiData.riasec.scores;
    }

    const isLikertAnswers = Array.isArray(answers) && (
      answers.length > 12 ||
      answers.some(val => typeof val === 'number' && (val === 5 || (val >= 1 && val <= 5 && !answers.includes(0))))
    );

    if (!savedMbtiData && !isLikertAnswers && typeof computeMBTI === 'function' && Array.isArray(answers) && answers.length >= 4) {
      try {
        const computed = computeMBTI(answers);
        if (computed) {
          if (!mbti4 && computed.type) mbti4 = normalizeMbti4(computed.type);
          if (!mbtiType && computed.type) mbtiType = computed.type;
          if (computed.riasec) {
            if (!hollandCode && computed.riasec.topCode) hollandCode = computed.riasec.topCode;
            if (!riasecScores && computed.riasec.scores) riasecScores = computed.riasec.scores;
          }
        }
      } catch (e) { }
    }

    return {
      version: '1.0',
      name: candidateName,
      province: info.province || '',
      grade: info.grade || '',
      info: {
        name: candidateName,
        province: info.province || '',
        grade: info.grade || ''
      },
      scores: scores,
      hollandCode: hollandCode || 'RIA',
      holland: hollandCode || 'RIA',
      riasecTopCode: hollandCode || 'RIA',
      riasecScores: riasecScores || null,
      mbti4: mbti4 || null,
      mbtiAxes: mbtiAxes || null,
      mbtiType: mbti4 || mbtiType || null,
      mbti: mbti4 || mbtiType || null,
      personality: {
        mbti4: mbti4 || null,
        mbtiAxes: mbtiAxes || null,
        riasecTopCode: hollandCode || 'RIA'
      },
      interests: hobbies.selected || [],
      customInterests: hobbies.custom || '',
      hobbies: hobbies,
      goalMode: resolveStudyPath(goals, academicProfile, null),
      studyPath: resolveStudyPath(goals, academicProfile, null),
      goals: normalizeGoalsSafe(goals, academicProfile),
      academicProfile: normalizeAcademicProfile(savedAcademicProfile, goals),
      personalityAnswers: answers,
      personalityCustomAnswers: customPersonalityAnswers,
      selfReflect: selfReflect,
      createdAt: new Date().toISOString()
    };
  }

  function encode(data) {
    try {
      const payload = (data && typeof data === 'object') ? data : getProfileData();
      const jsonStr = JSON.stringify(payload);
      return safeUtf8ToBase64(jsonStr);
    } catch (err) {
      console.error('NS_ShareProfile.encode lỗi:', err);
      return '';
    }
  }

  function decode(hashOrQuery) {
    try {
      let target = hashOrQuery;
      if (!target && typeof window !== 'undefined' && window.location) {
        target = window.location.search || window.location.hash || window.location.href;
      }
      if (typeof target !== 'string') return null;

      let b64 = '';
      const match = target.match(/[?&#]?share=([^&#]+)/);
      if (match && match[1]) {
        b64 = match[1];
      } else if (!target.includes('?') && !target.includes('&') && !target.includes('://')) {
        // Raw base64 string directly (may contain padding '=' or safe '-' '_')
        b64 = target;
      } else {
        try {
          const qIdx = target.indexOf('?');
          const search = qIdx !== -1 ? target.substring(qIdx) : target;
          const params = new URLSearchParams(search);
          if (params.has('share')) {
            b64 = params.get('share');
          }
        } catch (e) { }
      }

      if (!b64) return null;

      try {
        b64 = decodeURIComponent(b64);
      } catch (e) { }

      const jsonStr = safeBase64ToUtf8(b64);
      if (!jsonStr) return null;

      const obj = JSON.parse(jsonStr);
      if (obj && typeof obj === 'object') {
        return obj;
      }
      return null;
    } catch (err) {
      console.warn('NS_ShareProfile.decode lỗi:', err);
      return null;
    }
  }

  function buildShareUrl(targetPage = 'ketqua.html', customData = null) {
    const encoded = encode(customData);
    if (!encoded) return '';
    try {
      if (typeof window !== 'undefined' && window.location) {
        const href = window.location.href.split('?')[0].split('#')[0];
        const lastSlash = href.lastIndexOf('/');
        const baseDir = lastSlash !== -1 ? href.substring(0, lastSlash + 1) : href;
        const url = new URL(targetPage, baseDir);
        url.searchParams.set('share', encoded);
        return url.href;
      }
    } catch (e) { }
    return `${targetPage}?share=${encodeURIComponent(encoded)}`;
  }

  function importProfile(profileData) {
    if (!profileData || typeof profileData !== 'object') return false;
    try {
      const name = profileData.name || (profileData.info && profileData.info.name) || 'Học sinh';
      const info = profileData.info || {
        name: name,
        province: profileData.province || '',
        grade: profileData.grade || ''
      };
      if (typeof save === 'function') {
        save('info', info);
      } else {
        localStorage.setItem(NS_PREFIX + 'info', JSON.stringify(info));
      }

      if (profileData.scores && typeof profileData.scores === 'object') {
        if (typeof save === 'function') save('scores', profileData.scores);
        else localStorage.setItem(NS_PREFIX + 'scores', JSON.stringify(profileData.scores));
      }

      if (profileData.hobbies || profileData.interests) {
        const h = profileData.hobbies || {
          selected: Array.isArray(profileData.interests) ? profileData.interests : [],
          custom: profileData.customInterests || ''
        };
        if (typeof save === 'function') save('hobbies', h);
        else localStorage.setItem(NS_PREFIX + 'hobbies', JSON.stringify(h));
      }

      const importedStudyPath = resolveStudyPath(profileData.goals, profileData.academicProfile, profileData);
      if (profileData.goals && typeof profileData.goals === 'object') {
        const gObj = Object.assign({}, profileData.goals, {
          goalMode: importedStudyPath,
          studyPath: importedStudyPath,
          studyAbroad: importedStudyPath === 'du-hoc' ? 'Có' : (profileData.goals.studyAbroad || 'Không')
        });
        if (typeof save === 'function') save('goals', gObj);
        else localStorage.setItem(NS_PREFIX + 'goals', JSON.stringify(gObj));
      }

      const importedAcad = (profileData.academicProfile && typeof profileData.academicProfile === 'object')
        ? Object.assign({}, profileData.academicProfile, { goalMode: importedStudyPath, studyPath: importedStudyPath })
        : (profileData.goals ? normalizeAcademicProfile(null, Object.assign({}, profileData.goals, { goalMode: importedStudyPath, studyPath: importedStudyPath })) : null);

      if (importedAcad) {
        const normImportedAcad = normalizeAcademicProfile(importedAcad, profileData.goals);
        if (typeof save === 'function') save('academicProfile', normImportedAcad);
        else {
          const ser = JSON.stringify(normImportedAcad);
          localStorage.setItem(NS_PREFIX + 'academicProfile', ser);
          localStorage.setItem(ACADEMIC_PROFILE_SNAKE_KEY, ser);
        }
      }

      if (Array.isArray(profileData.personalityAnswers)) {
        if (typeof save === 'function') save('personalityAnswers', profileData.personalityAnswers);
        else localStorage.setItem(NS_PREFIX + 'personalityAnswers', JSON.stringify(profileData.personalityAnswers));
      }

      if (profileData.personalityCustomAnswers) {
        if (typeof save === 'function') save('personalityCustomAnswers', profileData.personalityCustomAnswers);
        else localStorage.setItem(NS_PREFIX + 'personalityCustomAnswers', JSON.stringify(profileData.personalityCustomAnswers));
      }

      if (profileData.selfReflect) {
        if (typeof save === 'function') save('personalitySelfReflect', profileData.selfReflect);
        else localStorage.setItem(NS_PREFIX + 'personalitySelfReflect', JSON.stringify(profileData.selfReflect));
      }

      const importedMbti4 = normalizeMbti4(
        profileData.mbti4 ||
        (profileData.personality && profileData.personality.mbti4) ||
        profileData.mbtiType ||
        profileData.mbti
      );
      if (importedMbti4) {
        if (typeof save === 'function') save('mbti4', importedMbti4);
        else localStorage.setItem(NS_PREFIX + 'mbti4', JSON.stringify(importedMbti4));
      }

      const importedMbtiAxes = normalizeMbtiAxes(
        profileData.mbtiAxes ||
        (profileData.personality && profileData.personality.mbtiAxes)
      );
      if (importedMbtiAxes) {
        if (typeof save === 'function') save('mbtiAxes', importedMbtiAxes);
        else localStorage.setItem(NS_PREFIX + 'mbtiAxes', JSON.stringify(importedMbtiAxes));
      } else {
        if (typeof save === 'function') save('mbtiAxes', null);
        else localStorage.removeItem(NS_PREFIX + 'mbtiAxes');
      }

      if (profileData.mbtiType) {
        if (typeof save === 'function') save('mbtiType', profileData.mbtiType);
        else localStorage.setItem(NS_PREFIX + 'mbtiType', JSON.stringify(profileData.mbtiType));
      } else if (importedMbti4) {
        if (typeof save === 'function') save('mbtiType', importedMbti4);
        else localStorage.setItem(NS_PREFIX + 'mbtiType', JSON.stringify(importedMbti4));
      }

      if (profileData.riasecScores) {
        if (typeof save === 'function') save('riasecScores', profileData.riasecScores);
        else localStorage.setItem(NS_PREFIX + 'riasecScores', JSON.stringify(profileData.riasecScores));
      }

      const holland = profileData.hollandCode || profileData.holland || profileData.riasecTopCode;
      if (holland) {
        if (typeof save === 'function') save('riasecTopCode', holland);
        else localStorage.setItem(NS_PREFIX + 'riasecTopCode', JSON.stringify(holland));
      }

      if (typeof syncUnifiedProfile === 'function') {
        syncUnifiedProfile();
      }

      return true;
    } catch (err) {
      console.error('NS_ShareProfile.importProfile lỗi:', err);
      return false;
    }
  }

  window.NS_ShareProfile = {
    encode: encode,
    decode: decode,
    getProfileData: getProfileData,
    buildShareUrl: buildShareUrl,
    importProfile: importProfile,
    safeUtf8ToBase64: safeUtf8ToBase64,
    safeBase64ToUtf8: safeBase64ToUtf8
  };
})();

// ==========================================================================
// MODAL VÀ BANNER CHIA SẺ HỒ SƠ URL (SHARE MODAL & BANNER UI)
// ==========================================================================

function ensureShareProfileStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('nsShareProfileStyles')) return;
  const style = document.createElement('style');
  style.id = 'nsShareProfileStyles';
  style.textContent = `
    .ns-share-modal-backdrop {
      position: fixed; inset: 0;
      background: rgba(3, 7, 18, 0.78);
      backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
      z-index: 99999;
      display: flex; align-items: center; justify-content: center;
      padding: 16px;
      animation: nsShareFadeIn 0.22s ease-out;
    }
    .ns-share-modal-card {
      background: rgba(15, 23, 42, 0.96);
      border: 1px solid rgba(167, 139, 250, 0.4);
      border-radius: 20px;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.75), 0 0 40px rgba(124, 58, 237, 0.18);
      max-width: 620px; width: 100%;
      padding: 24px 26px; color: #f1f5f9; box-sizing: border-box;
      position: relative; max-height: 90vh; overflow-y: auto;
      animation: nsShareScaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes nsShareFadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes nsShareScaleIn { from { opacity: 0; transform: scale(0.96) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
    .ns-share-url-box {
      display: flex; align-items: center; gap: 8px;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 10px; padding: 6px 8px; margin-top: 6px;
    }
    .ns-share-url-input {
      flex: 1; background: transparent; border: none;
      color: #e2e8f0; font-size: 13px; font-family: monospace;
      outline: none; padding: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .ns-share-btn-copy {
      background: rgba(99, 102, 241, 0.25);
      border: 1px solid rgba(129, 140, 248, 0.4);
      color: #c7d2fe; padding: 6px 12px; border-radius: 6px;
      font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap;
      transition: all 0.2s;
    }
    .ns-share-btn-copy:hover {
      background: rgba(99, 102, 241, 0.45); color: #fff;
    }
    .ns-share-btn-open {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: #cbd5e1; padding: 6px 10px; border-radius: 6px;
      font-size: 12.5px; text-decoration: none; white-space: nowrap;
      transition: all 0.2s;
    }
    .ns-share-btn-open:hover {
      background: rgba(255, 255, 255, 0.18); color: #fff;
    }
    .ns-share-badge {
      display: inline-block; padding: 2px 8px; border-radius: 6px;
      font-size: 12px; font-weight: 600; background: rgba(99, 102, 241, 0.18);
      color: #a5b4fc; border: 1px solid rgba(99, 102, 241, 0.3);
    }
  `;
  document.head.appendChild(style);
}

function openShareProfileModal() {
  ensureShareProfileStyles();
  const profile = (window.NS_ShareProfile && window.NS_ShareProfile.getProfileData)
    ? window.NS_ShareProfile.getProfileData()
    : { name: 'Học sinh' };

  const ketquaUrl = window.NS_ShareProfile.buildShareUrl('ketqua.html', profile);
  const indexUrl = window.NS_ShareProfile.buildShareUrl('index.html', profile);

  // Sao chép tự động link kết quả vào clipboard
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(ketquaUrl).then(() => {
      if (typeof showToast === 'function') {
        showToast('📋 Đã tạo & sao chép link chia sẻ vào bộ nhớ tạm!', 'success');
      }
    }).catch(() => { });
  }

  // Tóm tắt thông tin hồ sơ
  const scoreKeys = profile.scores ? Object.keys(profile.scores).filter(k => profile.scores[k] !== '' && profile.scores[k] != null) : [];
  const scoreSummary = scoreKeys.length
    ? `${scoreKeys.length} môn học (${scoreKeys.map(k => `${k}: ${profile.scores[k]}`).slice(0, 3).join(', ')}${scoreKeys.length > 3 ? '...' : ''})`
    : 'Chưa nhập điểm số';

  const mbti4Code = normalizeMbti4(profile.mbti4 || (profile.personality && profile.personality.mbti4) || profile.mbtiType);
  const hollandSummary = profile.hollandCode
    ? `Mã Holland: <strong>${escapeHtml(profile.hollandCode)}</strong>${mbti4Code ? ` • MBTI: <strong>${escapeHtml(mbti4Code)}</strong>` : (profile.mbtiType && profile.mbtiType !== profile.hollandCode ? ` • MBTI: <strong>${escapeHtml(profile.mbtiType)}</strong>` : '')}`
    : (mbti4Code ? `MBTI: <strong>${escapeHtml(mbti4Code)}</strong>` : 'Chưa làm trắc nghiệm tính cách');

  const selectedHobbies = (profile.hobbies && profile.hobbies.selected) || profile.interests || [];
  const hobbiesSummary = selectedHobbies.length
    ? `${selectedHobbies.slice(0, 2).join(', ')}${selectedHobbies.length > 2 ? '...' : ''}`
    : (profile.customInterests || 'Chưa chọn sở thích');

  const goalSummary = (profile.goals && (profile.goals.dreamMajor || profile.goals.dreamCareer || (profile.goals.selected && profile.goals.selected[0])))
    || 'Chưa đặt mục tiêu';

  let modalEl = document.getElementById('nsShareProfileModal');
  if (modalEl) modalEl.remove();

  modalEl = document.createElement('div');
  modalEl.id = 'nsShareProfileModal';
  modalEl.className = 'ns-share-modal-backdrop';
  modalEl.innerHTML = `
    <div class="ns-share-modal-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px;">
        <div>
          <div style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: #a78bfa; font-weight: 700;">
            <span>🔗</span> URL Portable Profile
          </div>
          <h2 style="font-size: 1.25rem; font-weight: 800; margin: 4px 0 0; color: #fff;">Tạo link chia sẻ nhanh kết quả</h2>
        </div>
        <button type="button" onclick="closeShareProfileModal()" style="background: none; border: none; font-size: 22px; color: #94a3b8; cursor: pointer; padding: 4px 8px; line-height: 1; border-radius: 6px;" title="Đóng modal">✕</button>
      </div>

      <p style="font-size: 13.5px; color: #cbd5e1; margin: 0 0 16px; line-height: 1.5;">
        Dữ liệu hồ sơ của bạn được mã hóa an toàn chuẩn <strong>UTF-8 Base64</strong> trực tiếp trong đường link. Người nhận có thể mở xem trực tiếp mà không cần đăng nhập hay phụ thuộc máy chủ.
      </p>

      <!-- PREVIEW CARD -->
      <div style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 12px 16px; margin-bottom: 18px; font-size: 13px; line-height: 1.6;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 6px;">
          <span style="font-weight: 700; color: #38bdf8;">👤 ${escapeHtml(profile.name || 'Học sinh')}</span>
          <span class="ns-share-badge">${profile.grade ? `Lớp ${escapeHtml(profile.grade)}` : ''} ${profile.province ? `• ${escapeHtml(profile.province)}` : 'Hồ sơ THPT'}</span>
        </div>
        <div>📊 <strong>Điểm số:</strong> ${escapeHtml(scoreSummary)}</div>
        <div>🧠 <strong>Tính cách:</strong> ${hollandSummary}</div>
        <div>❤️ <strong>Sở thích:</strong> ${escapeHtml(hobbiesSummary)}</div>
        <div>🎯 <strong>Mục tiêu:</strong> ${escapeHtml(goalSummary)}</div>
      </div>

      <!-- LINK 1: KETQUA.HTML -->
      <div style="margin-bottom: 16px;">
        <label style="font-size: 13px; font-weight: 700; color: #a5b4fc; display: flex; align-items: center; justify-content: space-between;">
          <span>🎯 Link xem Kết quả phân tích &amp; Gợi ý trường (Khuyên dùng)</span>
          <span style="font-size: 11px; color: #10b981; font-weight: 600;">✨ Tối ưu gửi cho người xem</span>
        </label>
        <div class="ns-share-url-box">
          <input type="text" readonly value="${escapeHtml(ketquaUrl)}" id="shareUrlKetQuaInput" class="ns-share-url-input" onclick="this.select()" />
          <button type="button" class="ns-share-btn-copy" onclick="copyShareLinkInput('shareUrlKetQuaInput')">📋 Sao chép</button>
          <a href="${escapeHtml(ketquaUrl)}" target="_blank" class="ns-share-btn-open" title="Mở trong tab mới">↗ Mở thử</a>
        </div>
      </div>

      <!-- LINK 2: INDEX.HTML -->
      <div style="margin-bottom: 20px;">
        <label style="font-size: 13px; font-weight: 700; color: #94a3b8; display: block;">
          🏠 Link xem Tổng quan hồ sơ tại Trang chủ
        </label>
        <div class="ns-share-url-box">
          <input type="text" readonly value="${escapeHtml(indexUrl)}" id="shareUrlIndexInput" class="ns-share-url-input" onclick="this.select()" />
          <button type="button" class="ns-share-btn-copy" onclick="copyShareLinkInput('shareUrlIndexInput')">📋 Sao chép</button>
          <a href="${escapeHtml(indexUrl)}" target="_blank" class="ns-share-btn-open" title="Mở trong tab mới">↗ Mở thử</a>
        </div>
      </div>

      <!-- FOOTER ACTIONS -->
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 14px;">
        <div style="font-size: 12px; color: #94a3b8;">
          🔒 Portable URL: Người nhận có thể bấm "Nhập dữ liệu vào máy" để lưu.
        </div>
        <div style="display: flex; gap: 8px;">
          <button type="button" onclick="closeShareProfileModal()" class="btn secondary" style="font-size: 13px; padding: 7px 16px; border-radius: 8px;">Đóng</button>
          <button type="button" onclick="copyShareLinkInput('shareUrlKetQuaInput')" class="btn primary" style="font-size: 13px; padding: 7px 18px; border-radius: 8px;">📋 Sao chép link kết quả</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalEl);

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeShareProfileModal();
  });
}

function closeShareProfileModal() {
  const modalEl = document.getElementById('nsShareProfileModal');
  if (modalEl) modalEl.remove();
}

function copyShareLinkInput(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.select();
  input.setSelectionRange(0, 99999);
  const text = input.value;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      if (typeof showToast === 'function') {
        showToast('📋 Đã sao chép liên kết chia sẻ vào khay nhớ tạm!', 'success');
      } else {
        alert('Đã sao chép liên kết vào khay nhớ tạm!');
      }
    }).catch(() => {
      document.execCommand('copy');
      if (typeof showToast === 'function') showToast('📋 Đã sao chép liên kết!', 'success');
    });
  } else {
    document.execCommand('copy');
    if (typeof showToast === 'function') showToast('📋 Đã sao chép liên kết!', 'success');
  }
}

// ==========================================================================
// BANNER HỒ SƠ CHIA SẺ TRÊN TRANG CHỦ (INDEX.HTML SHARE BANNER)
// ==========================================================================

function initIndexSharedProfileBanner(sharedOverride = null) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const shared = sharedOverride || window._currentSharedProfile || ((window.NS_ShareProfile && window.NS_ShareProfile.decode)
    ? window.NS_ShareProfile.decode()
    : null);

  if (!shared) return;

  window._currentSharedProfile = shared;

  const studentName = (shared.name || (shared.info && shared.info.name) || 'Học sinh').trim();
  const searchParams = new URLSearchParams(window.location.search);
  const shareCode = searchParams.get('share') || window.NS_ShareProfile.encode(shared);
  const ketquaUrl = `ketqua.html?share=${encodeURIComponent(shareCode)}`;

  // Tóm tắt nhanh chi tiết hồ sơ
  const scoreKeys = shared.scores ? Object.keys(shared.scores).filter(k => shared.scores[k] !== '' && shared.scores[k] != null) : [];
  let scorePill = '';
  if (scoreKeys.length) {
    scorePill = `<span style="font-size: 11.5px; padding: 2px 7px; background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 6px; color: #38bdf8;">📊 ${scoreKeys.length} môn</span>`;
  }
  let hollandPill = '';
  if (shared.hollandCode) {
    hollandPill = `<span style="font-size: 11.5px; padding: 2px 7px; background: rgba(167, 139, 250, 0.15); border: 1px solid rgba(167, 139, 250, 0.3); border-radius: 6px; color: #a78bfa;">🧬 RIASEC: ${escapeHtml(shared.hollandCode)}</span>`;
  }
  const sharedMbti4 = normalizeMbti4(shared.mbti4 || (shared.personality && shared.personality.mbti4) || shared.mbtiType);
  let mbtiPill = '';
  if (sharedMbti4) {
    mbtiPill = `<span style="font-size: 11.5px; padding: 2px 7px; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.35); border-radius: 6px; color: #6ee7b7;">🧠 MBTI: ${escapeHtml(sharedMbti4)}</span>`;
  }

  // Tạo banner
  let banner = document.getElementById('nsSharedProfileBanner');
  if (banner) banner.remove();

  banner = document.createElement('div');
  banner.id = 'nsSharedProfileBanner';
  banner.className = 'ns-shared-profile-banner';
  banner.style.cssText = 'position: sticky; top: 0; z-index: 99; width: 100%; box-sizing: border-box; background: linear-gradient(135deg, rgba(30, 27, 75, 0.96) 0%, rgba(15, 23, 42, 0.98) 100%); border-bottom: 2px solid #818cf8; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); padding: 12px 4%; box-shadow: 0 8px 30px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; animation: nsShareFadeIn 0.3s ease-out;';

  banner.innerHTML = `
    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; color: #f1f5f9; font-size: 0.92rem;">
      <span style="font-size: 1.25rem;">🔗</span>
      <span style="font-weight: 500;">
        Đang xem hồ sơ chia sẻ của <strong style="color: #67e8f9; font-size: 0.98rem;">${escapeHtml(studentName)}</strong>
      </span>
      ${scorePill}
      ${mbtiPill}
      ${hollandPill}
      <span style="color: #64748b; margin: 0 2px;">—</span>
      <a href="${escapeHtml(ketquaUrl)}" class="share-banner-link" style="color: #38bdf8; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; display: inline-flex; align-items: center; gap: 4px; transition: 0.2s;" title="Xem đầy đủ phân tích nghề nghiệp">
        Xem phân tích chi tiết tại Kết quả &rarr;
      </a>
      <span style="color: #64748b; margin: 0 2px;">|</span>
      <button type="button" onclick="window.importSharedProfileToCurrentDevice()" class="share-banner-import-btn" style="background: linear-gradient(135deg, #059669, #10b981); color: #fff; border: 1px solid rgba(52, 211, 153, 0.4); border-radius: 8px; padding: 6px 14px; font-weight: 700; font-size: 0.82rem; cursor: pointer; transition: 0.2s; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.35);" title="Nhập dữ liệu hồ sơ này vào trình duyệt của bạn">
        📥 Nhập dữ liệu vào máy
      </button>
    </div>
    <div style="display: flex; align-items: center; gap: 8px;">
      <button type="button" onclick="window.dismissSharedProfileBanner()" style="background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.2); color: #cbd5e1; border-radius: 6px; padding: 5px 12px; font-size: 0.8rem; cursor: pointer; transition: 0.2s;" title="Đóng banner chia sẻ">
        ✕ Đóng
      </button>
    </div>
  `;

  const topbar = document.querySelector('.topbar');
  if (topbar && topbar.parentNode) {
    topbar.parentNode.insertBefore(banner, topbar.nextSibling);
  } else {
    document.body.insertBefore(banner, document.body.firstChild);
  }

  // Cập nhật tên hiển thị trên Hero Toolbar nếu có
  const nameEl = document.getElementById('homeProfileUsername');
  if (nameEl) {
    nameEl.innerHTML = `${escapeHtml(studentName)} <span style="font-size: 0.75rem; font-weight: normal; color: #38bdf8;">(Hồ sơ chia sẻ)</span>`;
  }
  const badgeEl = document.getElementById('homeUserBadge');
  if (badgeEl) {
    badgeEl.textContent = '🔗 Đang xem link chia sẻ';
    badgeEl.style.color = '#38bdf8';
    badgeEl.style.borderColor = 'rgba(56, 189, 248, 0.4)';
    badgeEl.style.background = 'rgba(56, 189, 248, 0.15)';
  }
}

function importSharedProfileToCurrentDevice() {
  const shared = window._currentSharedProfile || (window.NS_ShareProfile && window.NS_ShareProfile.decode ? window.NS_ShareProfile.decode() : null);
  if (!shared) {
    alert('Không tìm thấy dữ liệu hồ sơ chia sẻ để nhập.');
    return;
  }
  const studentName = (shared.name || (shared.info && shared.info.name) || 'Học sinh').trim();
  const ok = confirm(`Bạn có muốn nạp dữ liệu hồ sơ của "${studentName}" vào máy này? Dữ liệu hiện tại trên máy sẽ được cập nhật theo hồ sơ chia sẻ.`);
  if (!ok) return;

  const success = window.NS_ShareProfile.importProfile(shared);
  if (success) {
    if (typeof showToast === 'function') {
      showToast(`✅ Đã nạp thành công hồ sơ của "${studentName}" vào máy!`, 'success');
    }
    // Cập nhật banner thành thông báo thành công
    const banner = document.getElementById('nsSharedProfileBanner');
    if (banner) {
      banner.style.background = 'linear-gradient(135deg, rgba(6, 78, 59, 0.96) 0%, rgba(15, 23, 42, 0.98) 100%)';
      banner.style.borderBottomColor = '#10b981';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; color: #f1f5f9; font-size: 0.92rem;">
          <span style="font-size: 1.25rem;">✅</span>
          <span>Đã nạp thành công hồ sơ của <strong>${escapeHtml(studentName)}</strong> vào máy của bạn!</span>
          <span style="color: #64748b;">—</span>
          <a href="ketqua.html" class="share-banner-link" style="color: #6ee7b7; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; display: inline-flex; align-items: center; gap: 4px;">
            Xem kết quả phân tích &rarr;
          </a>
        </div>
        <div>
          <button type="button" onclick="window.dismissSharedProfileBanner()" style="background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.2); color: #cbd5e1; border-radius: 6px; padding: 5px 12px; font-size: 0.8rem; cursor: pointer;">
            ✕ Đóng
          </button>
        </div>
      `;
    }
    // Làm sạch URL
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    // Cập nhật lại UI trang chủ
    if (typeof renderHomeAuthState === 'function') renderHomeAuthState();
    if (typeof updateStepGateNavUI === 'function') updateStepGateNavUI();
    if (typeof renderIndexProgressBar === 'function') renderIndexProgressBar();
  } else {
    alert('Không thể nạp hồ sơ. Vui lòng thử lại.');
  }
}

function dismissSharedProfileBanner() {
  const banner = document.getElementById('nsSharedProfileBanner') || document.getElementById('sharedProfileNoticeBanner');
  if (banner) banner.remove();
  if (window.history && window.history.replaceState) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

/**
 * Tạo link chia sẻ kết quả di động (Portable Profile URL Base64)
 */
function generateShareableUrl(copyToClipboard = true) {
  try {
    const status = typeof getStepGateStatus === 'function' ? getStepGateStatus() : null;
    if (status && (!status.isMinRequired || status.completedCount < 3)) {
      const msg = `⚠️ Bạn cần hoàn thành các bước đánh giá năng lực (tối thiểu Thông tin, Điểm số, Tính cách) trước khi tạo link chia sẻ kết quả! Hiện bạn mới hoàn thành ${status.completedCount}/5 bước.`;
      if (typeof showToast === 'function') {
        showToast(msg, 'warning');
      } else {
        alert(msg);
      }
      return '';
    }

    const info = (typeof read === 'function' ? read('info') : null) || {};
    let studentName = '';
    if (info.name && info.name.trim()) studentName = info.name.trim();
    else if (typeof getCurrentUser === 'function') {
      const cu = getCurrentUser();
      if (cu && cu !== 'Học sinh') studentName = cu;
    }
    if (!studentName) studentName = 'Học sinh';

    const scores = (typeof read === 'function' ? read('scores') : null) || {};
    const hobbies = (typeof read === 'function' ? read('hobbies') : null) || { selected: [], custom: '' };
    const goals = (typeof read === 'function' ? read('goals') : null) || {};
    const savedAcademicProfile = (typeof read === 'function' ? read('academicProfile') : null) || {};
    const academicProfile = normalizeAcademicProfile(savedAcademicProfile, goals);
    let bookmarked = [];
    try {
      const rawBm = localStorage.getItem('ns_bookmarked_schools') || localStorage.getItem('ns_bookmarked_school_ids');
      if (rawBm) bookmarked = JSON.parse(rawBm);
    } catch (e) { }

    const userMbti4Info = typeof getUserMBTI4 === 'function' ? getUserMBTI4() : null;
    let mbti4 = userMbti4Info ? userMbti4Info.type : normalizeMbti4(typeof read === 'function' ? read('mbti4') : null);
    let mbtiAxes = normalizeMbtiAxes(typeof read === 'function' ? read('mbtiAxes') : null) || (userMbti4Info && userMbti4Info.axes) || null;
    let hollandCode = typeof read === 'function' ? read('riasecTopCode') : null;
    let mbtiType = typeof read === 'function' ? read('mbtiType') : null;
    const answers = (typeof read === 'function' ? read('personalityAnswers') : null) || [];
    const isLikertAnswers = Array.isArray(answers) && (
      answers.length > 12 ||
      answers.some(val => typeof val === 'number' && (val === 5 || (val >= 1 && val <= 5 && !answers.includes(0))))
    );

    if (!hollandCode && !isLikertAnswers && typeof computeMBTI === 'function' && Array.isArray(answers) && answers.length > 0) {
      try {
        const computed = computeMBTI(answers);
        if (computed) {
          if (computed.riasec && computed.riasec.topCode) hollandCode = computed.riasec.topCode;
          if (!mbti4 && computed.type) mbti4 = normalizeMbti4(computed.type);
          if (!mbtiType && computed.type) mbtiType = computed.type;
        }
      } catch (e) { }
    }

    const summaryData = {
      name: studentName,
      province: info.province || '',
      grade: info.grade || '',
      scores: scores,
      holland: hollandCode || 'RIA',
      hollandCode: hollandCode || 'RIA',
      riasecTopCode: hollandCode || 'RIA',
      mbti4: mbti4 || null,
      mbtiType: mbti4 || mbtiType || null,
      personality: {
        mbti4: mbti4 || null,
        riasecTopCode: hollandCode || 'RIA'
      },
      interests: Array.isArray(hobbies.selected) ? hobbies.selected : [],
      customInterests: hobbies.custom || '',
      goals: {
        dreamSchool: goals.dreamSchool || '',
        dreamMajor: goals.dreamMajor || '',
        dreamCareer: goals.dreamCareer || '',
        admissionMethods: goals.admissionMethods || [],
        gpaThpt: academicProfile.gpaThpt,
        expectedComboScore: academicProfile.expectedComboScore,
        ielts: academicProfile.ielts,
        sat: academicProfile.sat,
        studyAbroad: academicProfile.studyAbroad,
        studyAbroadDetail: goals.studyAbroadDetail || null
      },
      academicProfile: academicProfile,
      bookmarkedSchools: bookmarked,
      sharedAt: new Date().toISOString()
    };

    const jsonStr = JSON.stringify(summaryData);
    const base64String = btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (match, p1) => String.fromCharCode('0x' + p1)));

    let finalUrl = '';
    if (typeof window !== 'undefined' && window.location) {
      const href = window.location.href.split('?')[0].split('#')[0];
      const lastSlash = href.lastIndexOf('/');
      const baseDir = lastSlash !== -1 ? href.substring(0, lastSlash + 1) : href;
      finalUrl = `${baseDir}ketqua.html?share=${encodeURIComponent(base64String)}`;
    } else {
      finalUrl = `ketqua.html?share=${encodeURIComponent(base64String)}`;
    }

    if (copyToClipboard) {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(finalUrl).then(() => {
          if (typeof showToast === 'function') {
            showToast('✅ Đã tạo link chia sẻ kết quả! Bạn có thể gửi link này để người khác hoặc giám khảo xem trên thiết bị khác.', 'success');
          } else {
            alert('✅ Đã tạo link chia sẻ kết quả! Bạn có thể gửi link này để người khác hoặc giám khảo xem trên thiết bị khác.');
          }
        }).catch(() => {
          prompt('Sao chép link chia sẻ:', finalUrl);
        });
      } else {
        prompt('Sao chép link chia sẻ:', finalUrl);
      }
    }

    return finalUrl;
  } catch (err) {
    console.error('generateShareableUrl error:', err);
    return '';
  }
}

/**
 * Nạp dữ liệu chia sẻ nếu có param ?share=... trên ketqua.html (không ghi đè localStorage)
 */
function loadSharedProfileIfPresent() {
  if (typeof window === 'undefined' || !window.location) return null;
  try {
    const search = window.location.search;
    if (!search || !search.includes('share=')) return null;

    const params = new URLSearchParams(search);
    const b64 = params.get('share');
    if (!b64) return null;

    let cleanB64 = decodeURIComponent(b64).trim().replace(/-/g, '+').replace(/_/g, '/');
    while (cleanB64.length % 4 !== 0) {
      cleanB64 += '=';
    }

    const binary = atob(cleanB64);
    const jsonStr = decodeURIComponent(Array.prototype.map.call(binary, c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
    const data = JSON.parse(jsonStr);
    if (!data || typeof data !== 'object') return null;

    window.SHARED_PROFILE = data;
    window._currentSharedProfile = data;

    // ketqua.html đã tự có #sharedProfileBanner chuẩn nên không chèn thêm sharedProfileNoticeBanner nữa, tránh bị trùng lặp 2 banner cùng lúc.
    return data;
  } catch (err) {
    console.warn('loadSharedProfileIfPresent error:', err);
    return null;
  }
}

if (typeof window !== 'undefined') {
  window.safeNumber = safeNumber;
  window.safeString = safeString;
  window.normalizeMbti4 = normalizeMbti4;
  window.getUserMBTI4 = getUserMBTI4;
  window.generateShareableUrl = generateShareableUrl;
  window.loadSharedProfileIfPresent = loadSharedProfileIfPresent;
  window.updateHomeShareButtonState = updateHomeShareButtonState;
  window.openShareProfileModal = openShareProfileModal;
  window.closeShareProfileModal = closeShareProfileModal;
  window.copyShareLinkInput = copyShareLinkInput;
  window.initIndexSharedProfileBanner = initIndexSharedProfileBanner;
  window.importSharedProfileToCurrentDevice = importSharedProfileToCurrentDevice;
  window.dismissSharedProfileBanner = dismissSharedProfileBanner;
}

// ============================================================================
// THANH TIẾN TRÌNH 6 BƯỚC ĐỊNH HƯỚNG (PROGRESS BAR) CHO CÁC TRANG LÀM BÀI
// ============================================================================
(function initFlowProgressBarModule() {
  const FLOW_STEPS = [
    { file: 'thongtin.html', step: 1, title: 'Thông tin', icon: '👤' },
    { file: 'diemso.html', step: 2, title: 'Điểm số', icon: '📊' },
    { file: 'sothich.html', step: 3, title: 'Sở thích', icon: '🎨' },
    { file: 'tinhcach.html', step: 4, title: 'Tính cách', icon: '🧠' },
    { file: 'muctieu.html', step: 5, title: 'Mục tiêu', icon: '🎯' },
    { file: 'ketqua.html', step: 6, title: 'Kết quả', icon: '🌟' }
  ];

  function renderFlowProgressBar() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const path = (window.location.pathname || '').toLowerCase();
    const currentIdx = FLOW_STEPS.findIndex(s => path.endsWith('/' + s.file) || path.endsWith(s.file));
    if (currentIdx === -1) return;
    if (document.getElementById('nsFlowProgressBar')) return;

    const currentStep = FLOW_STEPS[currentIdx];
    const pct = Math.round(((currentIdx + 1) / FLOW_STEPS.length) * 100);

    const bar = document.createElement('nav');
    bar.id = 'nsFlowProgressBar';
    bar.className = 'ns-flow-progress-bar no-print';
    bar.setAttribute('aria-label', 'Tiến trình định hướng nghề nghiệp');

    bar.innerHTML = `
      <div class="ns-flow-top">
        <span class="ns-flow-label">🧭 Bước <strong>${currentStep.step}/${FLOW_STEPS.length}</strong>: ${currentStep.icon} ${currentStep.title}</span>
        <span class="ns-flow-pct">${pct}% hoàn thành</span>
      </div>
      <div class="ns-flow-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
        <div class="ns-flow-fill" style="width: ${pct}%;"></div>
      </div>
      <div class="ns-flow-steps">
        ${FLOW_STEPS.map((st, idx) => {
      const isCurrent = idx === currentIdx;
      const isDone = idx < currentIdx;
      const cls = isCurrent ? 'is-current' : (isDone ? 'is-done' : 'is-upcoming');
      return `<a href="${st.file}" class="ns-flow-pill ${cls}" data-step-file="${st.file}" title="Chuyển tới Bước ${st.step}: ${st.title}">
            <span class="ns-pill-num">${isDone ? '✓' : st.step}</span>
            <span class="ns-pill-text">${st.title}</span>
          </a>`;
    }).join('')}
      </div>
    `;

    // Gắn sự kiện bảo toàn dữ liệu trước khi chuyển bước
    bar.querySelectorAll('.ns-flow-pill').forEach(link => {
      link.addEventListener('click', function () {
        try {
          const activeEl = document.activeElement;
          if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'SELECT' || activeEl.tagName === 'TEXTAREA')) {
            activeEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (typeof syncUnifiedProfile === 'function') syncUnifiedProfile();
        } catch (e) { }
      });
    });

    const targetHost = document.querySelector('main') || document.querySelector('.container') || document.body;
    if (targetHost) {
      const firstHeader = targetHost.querySelector('header, .page-header, .topbar, .nav');
      if (firstHeader && firstHeader.parentNode === targetHost) {
        firstHeader.insertAdjacentElement('afterend', bar);
      } else {
        targetHost.insertBefore(bar, targetHost.firstChild);
      }
    }
  }

  if (typeof window !== 'undefined') {
    window.renderFlowProgressBar = renderFlowProgressBar;
    const initProgressAndIcons = () => {
      renderFlowProgressBar();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initProgressAndIcons);
    } else {
      initProgressAndIcons();
    }
  }
})();

// ============================================================================
// HỆ THỐNG LỌC TRƯỜNG ĐÀO TẠO THEO NGÀNH NGHIÊM NGẶT (3 BƯỚC: NGÀNH -> TỔ HỢP -> ĐIỂM CHUẨN)
// Cấm ghép bừa trường không đào tạo ngành hoặc khác khối chuyên ngành!
// ============================================================================
(function initStrictSchoolMajorMatcher() {
  const CAREER_STRICT_MAJOR_KEYWORDS = {
    'Hàng không & Hàng hải': ['hàng không', 'hàng hải', 'tàu biển', 'tàu thủy', 'quản lý hoạt động bay', 'kỹ thuật đóng tàu', 'vũ trụ', 'phi công'],
    'Y khoa / Dược học & Khoa học sức khỏe': ['y khoa', 'y đa khoa', 'dược học', 'răng hàm mặt', 'y học cổ truyền', 'y tế công cộng', 'bác sĩ', 'dược sĩ', 'y dự phòng'],
    'Điều dưỡng & Kỹ thuật Y sinh': ['điều dưỡng', 'kỹ thuật y sinh', 'hộ sinh', 'phục hồi chức năng', 'xét nghiệm y học', 'hình ảnh y học'],
    'Luật / Ngoại giao & Khoa học xã hội': ['luật', 'ngoại giao', 'quan hệ quốc tế', 'chính trị học', 'xã hội học', 'hành chính', 'đông phương học'],
    'Công an & Quân đội': ['công an', 'quân đội', 'an ninh', 'cảnh sát', 'quốc phòng', 'quân sự', 'biên phòng', 'hậu cần', 'phòng cháy'],
    'Sư phạm & Quản lý giáo dục': ['sư phạm', 'giáo dục tiểu học', 'giáo dục mầm non', 'quản lý giáo dục', 'giáo dục đặc biệt'],
    'Công nghệ thông tin & Lập trình phần mềm': ['công nghệ thông tin', 'cntt', 'kỹ thuật phần mềm', 'an toàn thông tin', 'hệ thống thông tin', 'mạng máy tính', 'tin học'],
    'Khoa học máy tính & Trí tuệ nhân tạo (AI)': ['khoa học máy tính', 'trí tuệ nhân tạo', 'khoa học dữ liệu', 'robotics', 'học máy', 'machine learning'],
    'Kỹ thuật / Cơ điện tử & Tự động hóa': ['cơ điện tử', 'tự động hóa', 'cơ khí', 'chế tạo máy', 'ô tô', 'kỹ thuật điều khiển', 'robot'],
    'Điện - Điện tử & Năng lượng tái tạo': ['điện - điện tử', 'kỹ thuật điện', 'điện tử viễn thông', 'vi mạch', 'bán dẫn', 'năng lượng tái tạo'],
    'Kiến trúc & Thiết kế nội thất': ['kiến trúc', 'nội thất', 'quy hoạch đô thị', 'cảnh quan'],
    'Xây dựng & Quản lý dự án': ['xây dựng', 'cầu đường', 'hạ tầng', 'kinh tế xây dựng', 'quản lý dự án'],
    'Kinh tế / Quản trị kinh doanh & Marketing': ['kinh tế', 'quản trị kinh doanh', 'marketing', 'thương mại điện tử', 'kinh doanh quốc tế', 'quản trị nhân lực'],
    'Tài chính - Ngân hàng & Kế toán - Kiểm toán': ['tài chính', 'ngân hàng', 'kế toán', 'kiểm toán', 'bảo hiểm', 'fintech'],
    'Logistics & Quản trị chuỗi cung ứng': ['logistics', 'chuỗi cung ứng', 'xuất nhập khẩu', 'kinh tế vận tải', 'khai thác vận tải'],
    'Nông nghiệp công nghệ cao & Công nghệ thực phẩm': ['nông nghiệp', 'công nghệ thực phẩm', 'thú y', 'lâm nghiệp', 'thủy sản', 'chăn nuôi', 'trồng trọt', 'công nghệ sinh học'],
    'Môi trường & Khoa học bền vững': ['môi trường', 'tài nguyên', 'khí hậu', 'quản lý đất đai'],
    'Tâm lý học & Dịch vụ tham vấn / Xã hội': ['tâm lý', 'công tác xã hội', 'tham vấn'],
    'Truyền thông / Báo chí & Quan hệ công chúng (PR)': ['truyền thông', 'báo chí', 'quan hệ công chúng', 'đa phương tiện'],
    'Thiết kế đồ họa / Mỹ thuật số & Đa phương tiện': ['thiết kế đồ họa', 'mỹ thuật', 'hội họa', 'thiết kế thời trang', 'hoạt hình', 'đồ họa'],
    'Âm nhạc, Biểu diễn & Nghệ thuật sân khấu': ['âm nhạc', 'thanh nhạc', 'nhạc cụ', 'sân khấu', 'điện ảnh', 'diễn viên', 'biểu diễn'],
    'Thể thao & Khoa học vận động': ['thể dục', 'thể thao', 'huấn luyện', 'giáo dục thể chất'],
    'Du lịch / Quản trị khách sạn & Dịch vụ F&B': ['du lịch', 'khách sạn', 'lữ hành', 'nhà hàng', 'ẩm thực'],
    'Ngôn ngữ học & Biên phiên dịch quốc tế': ['ngôn ngữ anh', 'ngôn ngữ trung', 'ngôn ngữ nhật', 'ngôn ngữ hàn', 'ngôn ngữ pháp', 'ngôn ngữ đức', 'ngôn ngữ nga', 'ngôn ngữ học', 'biên phiên dịch', 'tiếng anh thương mại']
  };

  function getKeywordsForCareer(careerName) {
    const cRaw = String(careerName || '').trim();
    if (!cRaw) return [];
    if (CAREER_STRICT_MAJOR_KEYWORDS[cRaw]) return CAREER_STRICT_MAJOR_KEYWORDS[cRaw];
    const cLow = cRaw.toLowerCase();
    for (const [k, kws] of Object.entries(CAREER_STRICT_MAJOR_KEYWORDS)) {
      if (k.toLowerCase() === cLow || k.toLowerCase().includes(cLow) || cLow.includes(k.toLowerCase().split('/')[0].trim())) {
        return kws;
      }
    }
    return cLow.split(/[\/&,()]+/).map(x => x.trim()).filter(x => x.length >= 3);
  }

  function getMajorName(m) {
    if (typeof m === 'string') return m.trim();
    if (m && typeof m === 'object') return String(m.majorName || m.name || '').trim();
    return '';
  }

  function strictMatchCareerMajor(majorItem, careerName) {
    if (majorItem && typeof majorItem === 'object' && majorItem.industryGroup) {
      const ig = String(majorItem.industryGroup).toLowerCase().trim();
      const cTarget = String(careerName || '').toLowerCase().trim();
      if (ig && cTarget && (ig === cTarget || ig.includes(cTarget) || cTarget.includes(ig.split('/')[0].trim()))) {
        return true;
      }
    }
    const mLow = getMajorName(majorItem).toLowerCase();
    const cLow = String(careerName || '').toLowerCase().trim();
    if (!mLow || !cLow) return false;
    // Loại bỏ các tên ngành quá chung chung không đủ căn cứ định danh
    if (/^(khoa học|kỹ thuật|kinh tế|công nghệ|xã hội|nghệ thuật)$/i.test(mLow)) return false;

    const kws = getKeywordsForCareer(careerName);
    return kws.some(kw => mLow.includes(kw));
  }

  function majorMatchesCombo(m, code, schFallbackCombos) {
    if (!code || code === 'CUSTOM') return true;
    if (m && typeof m === 'object' && Array.isArray(m.combinations) && m.combinations.length > 0) {
      return m.combinations.map(c => String(c).toUpperCase()).includes(code);
    }
    if (Array.isArray(schFallbackCombos) && schFallbackCombos.length > 0) {
      return schFallbackCombos.map(c => String(c).toUpperCase()).includes(code);
    }
    return true;
  }

  function schoolMatchesCombo(sch, comboCode, matchedMajors) {
    const code = String(comboCode || '').trim().toUpperCase();
    if (!code || code === 'CUSTOM') return true;
    const combos = Array.isArray(sch.combinations)
      ? sch.combinations
      : (Array.isArray(sch.toHop) ? sch.toHop : (Array.isArray(sch.applicableCombos) ? sch.applicableCombos : null));
    const benchCombos = (sch.benchmarks && Array.isArray(sch.benchmarks.comboBenchmarks))
      ? sch.benchmarks.comboBenchmarks.map(b => String(b.combo || '').toUpperCase())
      : [];

    if (Array.isArray(matchedMajors) && matchedMajors.length > 0) {
      const hasObjCombos = matchedMajors.some(m => m && typeof m === 'object' && Array.isArray(m.combinations) && m.combinations.length > 0);
      if (hasObjCombos) {
        return matchedMajors.some(m => majorMatchesCombo(m, code, combos));
      }
    }

    if (combos && combos.length > 0) {
      const upperCombos = combos.map(c => String(c).toUpperCase());
      return upperCombos.includes(code) || benchCombos.includes(code);
    }
    if (benchCombos.length > 0) {
      return benchCombos.includes(code);
    }
    return true;
  }

  function extractSchoolBenchmarkForCombo(sch, comboCode, matchedMajors) {
    const code = String(comboCode || '').trim().toUpperCase();
    if (Array.isArray(matchedMajors) && matchedMajors.length > 0) {
      const objMajors = matchedMajors.filter(m => m && typeof m === 'object' && Number.isFinite(Number(m.cutoffScore)));
      if (objMajors.length > 0) {
        const comboMatched = (code && code !== 'CUSTOM')
          ? objMajors.filter(m => Array.isArray(m.combinations) && m.combinations.map(c => String(c).toUpperCase()).includes(code))
          : objMajors;
        const pick = comboMatched.length > 0 ? comboMatched : objMajors;
        const avg = pick.reduce((sum, m) => sum + Number(m.cutoffScore), 0) / pick.length;
        return Number(avg.toFixed(1));
      }
    }
    if (sch.benchmarks && Array.isArray(sch.benchmarks.comboBenchmarks) && sch.benchmarks.comboBenchmarks.length) {
      const exact = sch.benchmarks.comboBenchmarks.find(b => String(b.combo || '').toUpperCase() === code);
      if (exact && Number.isFinite(Number(exact.score))) return Number(exact.score);
      const firstValid = sch.benchmarks.comboBenchmarks.find(b => Number.isFinite(Number(b.score)));
      if (firstValid) return Number(firstValid.score);
    }
    if (sch.score_range) {
      const nums = String(sch.score_range).match(/\d+(?:\.\d+)?/g);
      if (nums && nums.length) {
        const vals = nums.map(Number).filter(n => n >= 10 && n <= 30.5);
        if (vals.length) {
          return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
        }
      }
    }
    return null;
  }

  function filterSchoolsForCareerStrict(opts) {
    const o = opts || {};
    const careerName = o.careerName || '';
    const comboCode = o.comboCode || '';
    const codeUpper = String(comboCode || '').trim().toUpperCase();
    const userScore = (o.userScore != null && Number.isFinite(Number(o.userScore))) ? Number(o.userScore) : null;
    const province = String(o.province || '').toLowerCase().trim();
    const pool = Array.isArray(o.schools) ? o.schools : ((typeof window !== 'undefined' && Array.isArray(window.DEFAULT_SCHOOLS_DATA)) ? window.DEFAULT_SCHOOLS_DATA : []);

    // Bước 1: Lọc cứng theo Ngành đào tạo thực tế (BẮT BUỘC)
    const step1 = [];
    pool.forEach(sch => {
      if (!sch || typeof sch !== 'object') return;
      const majors = Array.isArray(sch.majors) ? sch.majors : (Array.isArray(sch.nganhDaoTao) ? sch.nganhDaoTao : []);
      const matchedMajors = majors.filter(m => strictMatchCareerMajor(m, careerName));
      if (matchedMajors.length > 0) {
        step1.push({ sch, matchedMajors });
      }
    });

    if (step1.length === 0) {
      return {
        schools: [],
        reachList: [],
        matchList: [],
        safetyList: [],
        emptyReason: `Chưa có trường đào tạo ngành "${careerName}" trong dữ liệu hệ thống.`
      };
    }

    // Bước 2: Lọc theo Tổ hợp môn xét tuyển của chính ngành đó
    const step2 = [];
    step1.forEach(item => {
      if (!schoolMatchesCombo(item.sch, comboCode, item.matchedMajors)) return;
      const schCombos = Array.isArray(item.sch.combinations) ? item.sch.combinations : [];
      const comboMatchedMajors = (codeUpper && codeUpper !== 'CUSTOM')
        ? item.matchedMajors.filter(m => majorMatchesCombo(m, codeUpper, schCombos))
        : item.matchedMajors;
      step2.push({
        sch: item.sch,
        matchedMajors: comboMatchedMajors.length > 0 ? comboMatchedMajors : item.matchedMajors
      });
    });

    if (step2.length === 0) {
      return {
        schools: [],
        reachList: [],
        matchList: [],
        safetyList: [],
        emptyReason: `Chưa có trường đào tạo ngành "${careerName}" xét tuyển tổ hợp ${comboCode}.`
      };
    }

    // Bước 3: So sánh điểm chuẩn (thang 30) & Phân tầng chiến thuật (Mục tiêu / Vừa sức / An toàn)
    const enriched = step2.map(item => {
      const sch = item.sch;
      const benchScore = extractSchoolBenchmarkForCombo(sch, comboCode, item.matchedMajors);
      const diff = (userScore !== null && benchScore !== null) ? Number((userScore - benchScore).toFixed(1)) : null;
      let tier = 'match';
      if (diff !== null) {
        if (diff < -1.0) tier = 'reach';
        else if (diff >= 1.5) tier = 'safety';
        else tier = 'match';
      } else if (benchScore !== null) {
        if (benchScore >= 26.5) tier = 'reach';
        else if (benchScore < 23.0) tier = 'safety';
        else tier = 'match';
      }

      const schProv = String(sch.province || sch.region || '').toLowerCase();
      const isDirectLocal = Boolean(province && schProv && (schProv.includes(province) || province.includes(schProv)));
      const firstNoteObj = item.matchedMajors.find(m => m && typeof m === 'object' && m.scoreNote);
      const majorCombos = Array.from(new Set(item.matchedMajors.flatMap(m => (m && typeof m === 'object' && Array.isArray(m.combinations)) ? m.combinations : [])));

      return {
        ...sch,
        majors: Array.isArray(sch.majors) ? sch.majors : (sch.nganhDaoTao || []),
        matchedMajorObjs: item.matchedMajors,
        matchedMajors: item.matchedMajors.map(getMajorName),
        majorCombinations: majorCombos.length > 0 ? majorCombos : (Array.isArray(sch.combinations) ? sch.combinations : []),
        scoreNote: firstNoteObj ? firstNoteObj.scoreNote : '',
        benchScore: benchScore !== null ? benchScore : 22.5,
        benchCombo: comboCode || (majorCombos[0]) || (Array.isArray(sch.combinations) && sch.combinations[0]) || 'A00',
        diff,
        tier,
        isDirectLocal,
        hasMajor: true
      };
    });

    enriched.sort((a, b) => {
      if (a.isDirectLocal !== b.isDirectLocal) return Number(b.isDirectLocal) - Number(a.isDirectLocal);
      if (a.matchedMajors.length !== b.matchedMajors.length) return b.matchedMajors.length - a.matchedMajors.length;
      return (b.benchScore || 0) - (a.benchScore || 0);
    });

    return {
      schools: enriched,
      reachList: enriched.filter(s => s.tier === 'reach'),
      matchList: enriched.filter(s => s.tier === 'match'),
      safetyList: enriched.filter(s => s.tier === 'safety'),
      emptyReason: ''
    };
  }

  if (typeof window !== 'undefined') {
    window.getMajorName = getMajorName;
    window.CAREER_STRICT_MAJOR_KEYWORDS = CAREER_STRICT_MAJOR_KEYWORDS;
    window.strictMatchCareerMajor = strictMatchCareerMajor;
    window.schoolMatchesCombo = schoolMatchesCombo;
    window.filterSchoolsForCareerStrict = filterSchoolsForCareerStrict;
  }
})();

