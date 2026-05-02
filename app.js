/**
 * app.js — U Homespace · Thử Thách 7 Ngày Gắn Kết
 * 
 * Cấu trúc:
 *  1. DỮ LIỆU NHIỆM VỤ         — Danh sách 7 ngày + thông tin từng card
 *  2. TRẠNG THÁI ỨNG DỤNG      — Đọc/ghi localStorage
 *  3. LOGIC STREAK              — Tính chuỗi ngày liên tiếp (VÔ TẬN)
 *  4. RENDER                   — Vẽ giao diện
 *  5. PET WIDGET               — Con thú cưng theo dõi streak
 *  6. CONFETTI                 — Hiệu ứng pháo giấy
 *  7. MODAL                    — Hiển thị hộp thoại
 *  8. RESET                    — Đặt lại tiến độ
 *  9. KHỞI TẠO                 — Chạy khi trang tải
 */

// ============================================================
// 1. DỮ LIỆU NHIỆM VỤ 7 NGÀY
// ============================================================

/**
 * Mỗi object đại diện cho 1 ngày trong thử thách.
 * - emoji      : Biểu tượng cảm xúc đại diện
 * - name       : Tiêu đề ngắn gọn
 * - desc       : Mô tả chi tiết hướng dẫn
 * - points     : Điểm thưởng khi hoàn thành
 * - accent     : Màu sắc riêng của card (CSS color)
 * - modalEmoji : Emoji riêng khi hiện modal chúc mừng
 * - modalMsg   : Thông điệp trong modal
 */
const TASKS = [
  {
    id: 1,
    emoji: "💬",
    name: "Nói 1 lời khen",
    desc: "Hãy dành tặng một lời khen chân thành cho một thành viên trong gia đình ngay hôm nay.",
    points: 10,
    accent: "#f4845f",       /* Cam san hô */
    modalEmoji: "💬",
    modalMsg: "Một lời khen ngọt ngào có thể thắp sáng cả một ngày của người thân!",
  },
  {
    id: 2,
    emoji: "🍽️",
    name: "Ăn cùng nhau",
    desc: "Cùng nhau ăn một bữa mà không ai dùng điện thoại — chỉ có tiếng cười và câu chuyện.",
    points: 15,
    accent: "#f7a263",       /* Cam nhạt */
    modalEmoji: "🍽️",
    modalMsg: "Bữa ăn không điện thoại — khoảnh khắc gia đình thực sự bắt đầu!",
  },
  {
    id: 3,
    emoji: "😮‍💨",
    name: "Chia sẻ điều stress",
    desc: "Chia sẻ thành thật với gia đình về 1 điều đang khiến bạn căng thẳng hoặc lo lắng.",
    points: 20,
    accent: "#88c9bf",       /* Xanh bạc hà */
    modalEmoji: "🤗",
    modalMsg: "Gánh nặng được chia sẻ sẽ nhẹ hơn một nửa — bạn thật dũng cảm!",
  },
  {
    id: 4,
    emoji: "🧹",
    name: "Cùng dọn nhà 15 phút",
    desc: "Tất cả cùng bắt tay vào dọn dẹp một góc nhỏ trong nhà trong 15–20 phút.",
    points: 20,
    accent: "#f7c59f",       /* Vàng mật ong */
    modalEmoji: "✨",
    modalMsg: "Cùng làm — cùng vui! Ngôi nhà sạch sẽ, lòng người nhẹ nhàng.",
  },
  {
    id: 5,
    emoji: "📖",
    name: "Kể kỷ niệm vui",
    desc: "Kể lại một kỷ niệm vui của gia đình hoặc tuổi thơ — hãy để tiếng cười vang lên!",
    points: 20,
    accent: "#e07070",       /* Đỏ nhẹ */
    modalEmoji: "😄",
    modalMsg: "Ký ức đẹp là kho báu vô giá của gia đình — cảm ơn bạn đã gìn giữ!",
  },
  {
    id: 6,
    emoji: "🎮",
    name: "Chơi trò chơi cùng nhau",
    desc: "Cùng chơi một trò chơi ngắn: cờ caro, đoán chữ, bốc thăm câu hỏi vui...",
    points: 25,
    accent: "#b39ddb",       /* Tím oải hương */
    modalEmoji: "🎉",
    modalMsg: "Vui vẻ cùng gia đình — đây là ký ức bạn sẽ nhớ mãi!",
  },
  {
    id: 7,
    emoji: "🙏",
    name: "Viết lời cảm ơn",
    desc: "Hãy nói hoặc viết một lời cảm ơn chân thành tới từng người thân trong gia đình.",
    points: 30,
    accent: "#f9a8d4",       /* Hồng pastel */
    modalEmoji: "🏆",
    modalMsg: "TUYỆT VỜI! Bạn đã hoàn thành thử thách 7 ngày! Gia đình bạn thật hạnh phúc! 🎊",
  },
];

// Cột mốc huy hiệu: hoàn thành bao nhiêu ngày thì nhận badge nào
const BADGE_MILESTONES = [1, 4, 7];

// Điểm thưởng khi đạt cột mốc (cộng thêm vào điểm nhiệm vụ)
const BADGE_BONUS_POINTS = { 1: 5, 4: 15, 7: 50 };

// ============================================================
// PET IMAGE MAPPING
// ============================================================

/**
 * Bảng ánh xạ ảnh pet theo mốc streak.
 * Streak được nhóm theo chu kỳ 28 ngày (7×4), lặp vô tận.
 * Công thức: nhóm = Math.ceil(streakInCycle / 7), cycle streak = ((streak-1) % 28) + 1
 *
 * Mốc ảnh:
 *   1–7   → Streak7
 *   8–14  → Streak14
 *   15–21 → Streak21
 *   22–28 → Streak28
 *   rồi lặp lại từ Streak7
 *
 * Mỗi mốc có 2 biến thể: Happy (đúng giờ) và Sad (quá 20h chưa tick)
 */
const PET_IMAGES = [
  { minStreak: 1,  maxStreak: 7,  happy: './assets/Streak7_Happy.png',  sad: './assets/Streak7_Sad.png'  },
  { minStreak: 8,  maxStreak: 14, happy: './assets/Streak14_Happy.png', sad: './assets/Streak14_Sad.png' },
  { minStreak: 15, maxStreak: 21, happy: './assets/Streak21_Happy.png', sad: './assets/Streak21_Sad.png' },
  { minStreak: 22, maxStreak: 28, happy: './assets/Streak28_Happy.png', sad: './assets/Streak28_Sad.png' },
];

/**
 * Tin nhắn bong bóng của pet theo trạng thái
 */
const PET_BUBBLES_HAPPY = [
  'Cố lên! 💪', 'Gia đình yêu thương! 🏠', 'Tuyệt vời! ⭐',
  'Bạn làm rất tốt! 🎉', 'Tiếp tục nhé! 🔥', 'Hôm nay cũng vui nhé! 😊',
];
const PET_BUBBLES_SAD = [
  'Mình nhớ bạn... 😢', 'Gia đình đang đợi! 🏠', 'Đừng bỏ cuộc nhé! 🥺',
  'Hoàn thành đi nào! ⏰', 'Chuỗi sắp đứt rồi! 😰',
];

/**
 * Tính streak trong chu kỳ 28 ngày (1–28), sau đó lặp lại.
 * Ví dụ: streak=29 → inCycle=1, streak=35 → inCycle=7
 * @param {number} streak - Tổng streak hiện tại
 * @returns {number} 1–28
 */
function getStreakInCycle(streak) {
  if (streak <= 0) return 0;
  return ((streak - 1) % 28) + 1;
}

/**
 * Lấy object ảnh pet phù hợp với streak hiện tại.
 * @param {number} streak - Tổng streak
 * @returns {{ happy: string, sad: string } | null}
 */
function getPetImageSet(streak) {
  if (streak <= 0) return null;
  const inCycle = getStreakInCycle(streak);
  return PET_IMAGES.find(p => inCycle >= p.minStreak && inCycle <= p.maxStreak) || PET_IMAGES[0];
}

/**
 * Kiểm tra xem pet có ở trạng thái SAD không.
 * Sad khi: có streak > 0, nhưng lần complete cuối cách đây > 20h VÀ chưa có complete hôm nay.
 * @returns {boolean}
 */
function isPetSad() {
  if (!appState.lastCompleteTimestamp || appState.streak === 0) return false;
  const HOURS_20 = 20 * 60 * 60 * 1000;
  return (Date.now() - appState.lastCompleteTimestamp) > HOURS_20;
}

// ============================================================
// 2. TRẠNG THÁI ỨNG DỤNG — localStorage
// ============================================================

/**
 * Cấu trúc dữ liệu lưu trong localStorage (key: 'uHomespace_challenge'):
 * {
 *   startDate: string (ISO date, ngày bắt đầu thử thách),
 *   completedDays: number[] (mảng id ngày đã hoàn thành, ví dụ [1, 2, 3]),
 *   streak: number (số ngày streak hiện tại),
 *   totalPoints: number,
 *   lastCompleteTimestamp: number (timestamp ms của lần complete gần nhất),
 * }
 */

const STORAGE_KEY = 'uHomespace_challenge';

/** Đọc trạng thái từ localStorage, trả về object mặc định nếu chưa có */
function loadState() {
  // Trạng thái mặc định ban đầu
  const defaultState = {
    startDate: null,
    completedDays: [],
    streak: 0,
    totalPoints: 0,
    lastCompleteTimestamp: null,
    emotionMap: { bo: {}, me: {}, con: {} },
    emotionStreak: 0,
    lastEmotionDateStr: null,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { 
        ...defaultState, 
        ...parsed,
        emotionMap: parsed.emotionMap || defaultState.emotionMap
      };
    }
  } catch (e) {
    console.warn('Không đọc được dữ liệu localStorage:', e);
  }
  return defaultState;
}

/** Ghi trạng thái vào localStorage */
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Không ghi được dữ liệu localStorage:', e);
  }
}

// Biến trạng thái toàn cục
let appState = loadState();

// ============================================================
// 3. LOGIC STREAK (CHUỖI NGÀY LIÊN TIẾP)
// ============================================================

/**
 * Lấy ngày bắt đầu là "ngày tương đối" thứ mấy trong chu kỳ 7 ngày (1-based).
 * Streak là VÔ TẬN — sau ngày 7 sẽ quay lại ngày 1 của chu kỳ mới.
 *
 * Ví dụ:
 *   Bắt đầu 01/05, hôm nay 03/05 → dayOffset=2 → hiển thị ngày 3
 *   Bắt đầu 01/05, hôm nay 08/05 → dayOffset=7 → hiển thị ngày 1 (chu kỳ 2)
 *
 * @returns {number} 1–7 (luôn trong phạm vi nhiệm vụ)
 */
function getCurrentDayIndex() {
  if (!appState.startDate) return 1;
  const start = new Date(appState.startDate);
  const today = new Date();
  // Chỉ tính ngày (không tính giờ)
  const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffDays = Math.floor((todayMidnight - startMidnight) / (1000 * 60 * 60 * 24));
  // Dùng modulo 7 để lặp lại chu kỳ vô tận: 0→1, 7→1, 14→1...
  return (diffDays % 7) + 1;
}

/**
 * Lấy tổng số ngày đã trôi qua kể từ ngày bắt đầu (không bị mod).
 * Dùng để hiển thị lộ trình tổng thể nếu cần.
 * @returns {number}
 */
function getTotalDaysElapsed() {
  if (!appState.startDate) return 0;
  const start = new Date(appState.startDate);
  const today = new Date();
  const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.floor((todayMidnight - startMidnight) / (1000 * 60 * 60 * 24));
}

/**
 * Kiểm tra và cập nhật streak khi người dùng vừa hoàn thành 1 ngày.
 * Quy tắc:
 *  - Nếu đây là lần đầu (completedDays rỗng) → streak = 1
 *  - Nếu lần complete trước cách đây ≤ 48h → streak tăng 1
 *  - Nếu cách đây > 48h → streak reset về 1 (ngày hiện tại tính là 1)
 * 
 * @param {number} now - Timestamp hiện tại (ms)
 */
function updateStreak(now) {
  const last = appState.lastCompleteTimestamp;
  const HOURS_48 = 48 * 60 * 60 * 1000;

  if (!last) {
    // Lần đầu tiên hoàn thành
    appState.streak = 1;
  } else {
    const diff = now - last;
    if (diff <= HOURS_48) {
      // Chuỗi tiếp tục, tăng streak
      appState.streak += 1;
    } else {
      // Đứt chuỗi, reset
      appState.streak = 1;
    }
  }
  appState.lastCompleteTimestamp = now;
}

/**
 * Kiểm tra xem streak có bị reset không (gọi khi trang tải lại).
 * Nếu lần complete cuối cách đây > 48h và streak > 0 → reset streak về 0.
 */
function checkStreakExpiry() {
  if (!appState.lastCompleteTimestamp || appState.streak === 0) return;
  const now = Date.now();
  const diff = now - appState.lastCompleteTimestamp;
  const HOURS_48 = 48 * 60 * 60 * 1000;
  if (diff > HOURS_48) {
    appState.streak = 0;
    saveState(appState);
  }
}

// ============================================================
// 4. RENDER — Vẽ giao diện
// ============================================================

/** Cập nhật số Streak hiển thị ở header */
function renderStreak() {
  const el = document.getElementById('streak-count');
  const badge = document.getElementById('streak-badge');
  el.textContent = appState.streak;

  // Màu sắc theo mức streak
  if (appState.streak >= 7) {
    badge.style.background = 'linear-gradient(135deg, #fff9c4, #fff)';
    badge.style.borderColor = '#f9a825';
  } else if (appState.streak >= 4) {
    badge.style.background = 'linear-gradient(135deg, #e8f5e9, #fff)';
    badge.style.borderColor = '#66bb6a';
  } else {
    badge.style.background = '';
    badge.style.borderColor = '';
  }
}

/** Cập nhật thanh Progress Bar */
function renderProgress() {
  const done = appState.completedDays.length;
  const pct = Math.round((done / 7) * 100);

  const fill = document.getElementById('progress-fill');
  const pctEl = document.getElementById('progress-pct');
  const track = document.getElementById('progress-track');

  fill.style.width = pct + '%';
  pctEl.textContent = pct + '%';
  track.setAttribute('aria-valuenow', pct);
}

/** Cập nhật tổng điểm */
function renderPoints() {
  const el = document.getElementById('total-points');
  const current = parseInt(el.textContent) || 0;
  const target = appState.totalPoints;

  // Animate số đếm lên
  if (current === target) return;
  const step = Math.ceil((target - current) / 12);
  let val = current;
  const timer = setInterval(() => {
    val = Math.min(val + step, target);
    el.textContent = val;
    if (val >= target) clearInterval(timer);
  }, 40);
}

/** Render badges (huy hiệu) */
function renderBadges() {
  const done = appState.completedDays.length;
  BADGE_MILESTONES.forEach(milestone => {
    const card = document.getElementById(`badge-${milestone}`);
    if (!card) return;
    if (done >= milestone) {
      if (!card.classList.contains('unlocked')) {
        card.classList.remove('locked');
        card.classList.add('unlocked', 'just-unlocked');
        // Xoá animation class sau khi chạy xong
        setTimeout(() => card.classList.remove('just-unlocked'), 800);
      }
    } else {
      card.classList.add('locked');
      card.classList.remove('unlocked');
    }
  });
}

/**
 * Render danh sách 7 card nhiệm vụ.
 * - Ngày đã qua và chưa hoàn thành: hiện nhưng mờ (future style)
 * - Ngày hiện tại: sáng, có nút "Hoàn thành"
 * - Ngày đã hoàn thành: check xanh, nút đổi màu
 * - Ngày tương lai chưa tới: mờ, nút khoá
 */
function renderTasks() {
  const grid = document.getElementById('tasks-grid');
  const currentDay = getCurrentDayIndex();
  grid.innerHTML = '';

  TASKS.forEach(task => {
    const isCompleted = appState.completedDays.includes(task.id);
    const isToday    = task.id === currentDay;
    const isFuture   = task.id > currentDay;
    const isPast     = task.id < currentDay;

    // Xác định class trạng thái card
    let cardClass = 'task-card';
    if (isCompleted) cardClass += ' completed';
    else if (isToday) cardClass += ' today';
    else if (isFuture) cardClass += ' future';
    // isPast và chưa hoàn thành: không có class đặc biệt (vẫn hiện rõ để user biết bỏ lỡ)

    // Nút hoàn thành: xác định nhãn và class
    let btnLabel = '✅ Hoàn thành';
    let btnClass = 'btn-complete';
    let btnDisabled = false;

    if (isCompleted) {
      btnLabel   = '✔️ Đã xong!';
      btnClass  += ' done';
      btnDisabled = true;
    } else if (isFuture) {
      btnLabel   = '🔒 Chưa đến ngày';
      btnClass  += ' locked-btn';
      btnDisabled = true;
    }

    // Tạo HTML cho card
    const card = document.createElement('div');
    card.className = cardClass;
    card.style.setProperty('--card-accent', task.accent);
    card.setAttribute('data-day', task.id);

    card.innerHTML = `
      <!-- Nhãn "Hôm nay" (chỉ hiện khi là ngày hiện tại) -->
      <span class="task-today-badge">Hôm nay</span>

      <!-- Số ngày kèm checkmark -->
      <p class="task-day-num">
        <span class="task-check">✓</span>
        Ngày ${task.id}
      </p>

      <!-- Icon -->
      <span class="task-emoji">${task.emoji}</span>

      <!-- Tiêu đề & mô tả -->
      <h3 class="task-name">${task.name}</h3>
      <p class="task-desc">${task.desc}</p>

      <!-- Điểm thưởng -->
      <p class="task-points">🏅 +${task.points} điểm</p>

      <!-- Nút hoàn thành -->
      <button
        id="btn-day-${task.id}"
        class="${btnClass}"
        ${btnDisabled ? 'disabled' : ''}
        onclick="completeTask(${task.id})"
        aria-label="Hoàn thành ngày ${task.id}: ${task.name}"
      >${btnLabel}</button>
    `;

    grid.appendChild(card);
  });
}

/** Cập nhật toàn bộ giao diện */
function renderAll() {
  renderStreak();
  renderProgress();
  renderPoints();
  renderBadges();
  renderTasks();
  renderPet();   /* Cập nhật pet widget */
  renderEmotionMap(); /* Cập nhật bản đồ cảm xúc */
}

// ============================================================
// 5. PET WIDGET — Render và cập nhật con thú cưng
// ============================================================

// ID của interval kiểm tra trạng thái sad (chạy liên tục)
let petCheckInterval = null;

/**
 * Chọn ngẫu nhiên một phần tử trong mảng
 * @param {Array} arr
 * @returns {*}
 */
function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Render (cập nhật) toàn bộ pet widget dựa trên appState hiện tại.
 * Được gọi sau mỗi lần thay đổi trạng thái.
 */
function renderPet() {
  const widget    = document.getElementById('pet-widget');
  const imgEl     = document.getElementById('pet-img');
  const labelEl   = document.getElementById('pet-streak-label');
  const bubbleEl  = document.getElementById('pet-bubble');

  // Nếu chưa có streak (streak = 0, chưa bắt đầu) → ẩn widget
  if (appState.streak <= 0) {
    widget.classList.remove('visible', 'sad', 'just-appeared');
    return;
  }

  // Lấy bộ ảnh phù hợp với streak hiện tại
  const imageSet = getPetImageSet(appState.streak);
  if (!imageSet) return;

  // Xác định trạng thái happy / sad
  const sad = isPetSad();

  // Cập nhật ảnh
  const newSrc = sad ? imageSet.sad : imageSet.happy;
  if (imgEl.src !== newSrc) {
    // Fade nhẹ khi đổi ảnh
    imgEl.style.opacity = '0';
    setTimeout(() => {
      imgEl.src = newSrc;
      imgEl.style.opacity = '1';
      imgEl.style.transition = 'opacity 0.35s ease';
    }, 200);
  }

  // Cập nhật class trạng thái
  if (sad) {
    widget.classList.add('sad');
  } else {
    widget.classList.remove('sad');
  }

  // Cập nhật nhãn streak bên dưới
  const inCycle = getStreakInCycle(appState.streak);
  // Hiện cả streak tổng và vị trí trong chu kỳ
  labelEl.textContent = `🔥 ${appState.streak} ngày`;

  // Cập nhật tin nhắn bong bóng
  const bubbleMsg = sad
    ? randomFrom(PET_BUBBLES_SAD)
    : randomFrom(PET_BUBBLES_HAPPY);
  bubbleEl.textContent = bubbleMsg;

  // Hiện widget lần đầu với animation
  if (!widget.classList.contains('visible')) {
    widget.classList.add('visible', 'just-appeared');
    // Xoá class just-appeared sau khi animation xong
    setTimeout(() => widget.classList.remove('just-appeared'), 600);
  } else {
    widget.classList.add('visible');
  }
}

/**
 * Bắt đầu vòng lặp kiểm tra định kỳ trạng thái pet.
 * Cứ mỗi 60 giây kiểm tra xem có chuyển sang sad không.
 */
function startPetTimer() {
  if (petCheckInterval) clearInterval(petCheckInterval);
  petCheckInterval = setInterval(() => {
    renderPet();
  }, 60 * 1000);  /* Kiểm tra mỗi 1 phút */
}

/**
 * Hiện bong bóng tạm thời (3 giây) khi user bấm vào pet.
 */
function triggerPetBubble() {
  const widget = document.getElementById('pet-widget');
  const bubbleEl = document.getElementById('pet-bubble');
  const sad = isPetSad();

  // Đổi tin nhắn mỗi lần bấm
  bubbleEl.textContent = sad
    ? randomFrom(PET_BUBBLES_SAD)
    : randomFrom(PET_BUBBLES_HAPPY);

  // Hiện bong bóng, rồi ẩn sau 3 giây
  widget.classList.add('show-bubble');
  setTimeout(() => widget.classList.remove('show-bubble'), 3000);
}

// Gán sự kiện click vào pet widget
document.getElementById('pet-widget').addEventListener('click', triggerPetBubble);

// ============================================================
// 5b. PET COLLECTION — Bộ sưu tập pet (view only)
// ============================================================

/**
 * Dữ liệu mô tả từng pet trong bộ sưu tập.
 * Tên, emoji đặc trưng và mốc streak cần đạt để mở khóa.
 */
const PET_COLLECTION_DATA = [
  {
    id: 'shiba',
    name: 'Shiba Inu',
    emoji: '🐕',
    minStreak: 1,
    maxStreak: 7,
    desc: 'Người bạn trung thành đầu tiên',
    happy: './assets/Streak7_Happy.png',
    sad:   './assets/Streak7_Sad.png',
  },
  {
    id: 'cat',
    name: 'Mèo Cam',
    emoji: '🐱',
    minStreak: 8,
    maxStreak: 14,
    desc: 'Tinh nghịch & đáng yêu',
    happy: './assets/Streak14_Happy.png',
    sad:   './assets/Streak14_Sad.png',
  },
  {
    id: 'pig',
    name: 'Heo Hồng',
    emoji: '🐷',
    minStreak: 15,
    maxStreak: 21,
    desc: 'Dễ thương và ngọt ngào',
    happy: './assets/Streak21_Happy.png',
    sad:   './assets/Streak21_Sad.png',
  },
  {
    id: 'penguin',
    name: 'Chim Cánh Cụt',
    emoji: '🐧',
    minStreak: 22,
    maxStreak: 28,
    desc: 'Phần thưởng kiên trì tuyệt vời nhất!',
    happy: './assets/Streak28_Happy.png',
    sad:   './assets/Streak28_Sad.png',
  },
];

/**
 * Render bộ sưu tập 4 pet vào #pet-collection-grid.
 * Logic xác định trạng thái:
 *  - current  : pet đang được dùng (streak nằm trong range của pet này)
 *  - unlocked : pet đã từng được dùng (streak đã vượt qua range ít nhất 1 lần)
 *              Vì streak lặp vô tận, ta dùng maxStreak đã đạt bao giờ chưa.
 *  - locked   : chưa đạt minStreak bao giờ
 */
function renderPetCollection() {
  const grid = document.getElementById('pet-collection-grid');
  if (!grid) return;

  const streak = appState.streak;
  // Streak trong chu kỳ hiện tại (1-28)
  const inCycle = getStreakInCycle(streak);
  // Streak TỔNG đã đạt tối đa (dùng streak vì nó tăng liên tục; không bị reset về 0 khi sang chu kỳ mới)
  // Thực ra streak là tổng streak, nên ta dùng trực tiếp nó để biết pet nào đã "trải qua"
  const totalEverReached = streak; // Ví dụ: streak=20 → đã qua nhóm 1-7, 8-14, đang ở 15-21

  grid.innerHTML = '';

  PET_COLLECTION_DATA.forEach(pet => {
    // Xác định trạng thái của pet này
    let state;
    if (inCycle >= pet.minStreak && inCycle <= pet.maxStreak) {
      // Pet này đang được dùng trong chu kỳ hiện tại
      state = streak > 0 ? 'current' : 'locked';
    } else if (totalEverReached >= pet.maxStreak) {
      // Đã vượt qua range của pet này trong lịch sử
      state = 'unlocked';
    } else {
      // Chưa đến range của pet này
      state = 'locked';
    }

    // Chọn ảnh hiển thị:
    // - current: dùng ảnh happy/sad tùy isPetSad()
    // - unlocked: dùng ảnh happy
    // - locked: dùng ảnh happy (bị làm mờ bởi CSS)
    const showSad  = (state === 'current') && isPetSad();
    const imgSrc   = showSad ? pet.sad : pet.happy;

    // Nhãn mốc streak
    let milestoneLabel;
    if (state === 'current')  milestoneLabel = `🔥 Ngày ${pet.minStreak}–${pet.maxStreak}`;
    else if (state === 'unlocked') milestoneLabel = `✅ Đã mở khóa`;
    else milestoneLabel = `🔒 Đạt ${pet.minStreak} ngày streak`;

    // Tạo card
    const card = document.createElement('div');
    card.className = `pet-coll-card ${state}`;
    card.setAttribute('data-pet-id', pet.id);
    card.title = state === 'locked'
      ? `Mở khóa khi đạt ${pet.minStreak} ngày streak!`
      : `${pet.name} — ${pet.desc}`;

    card.innerHTML = `
      <!-- Nhãn "Hiện tại" (chỉ hiện khi current) -->
      <span class="pet-coll-badge-current">Hiện tại ✨</span>

      <!-- Nhãn "Đã sở hữu" (chỉ hiện khi unlocked) -->
      <span class="pet-coll-badge-owned">Đã có 🎀</span>

      <!-- Ảnh pet -->
      <img
        class="pet-coll-img"
        src="${imgSrc}"
        alt="${pet.name}"
        draggable="false"
      />

      <!-- Tên pet -->
      <p class="pet-coll-name">${pet.emoji} ${pet.name}</p>

      <!-- Mô tả ngắn -->
      <p class="pet-coll-milestone">${milestoneLabel}</p>

      <!-- Lớp phủ khoá (chỉ render khi locked) -->
      ${state === 'locked' ? `
        <div class="pet-coll-locked-overlay">
          <span class="pet-coll-lock-icon">🔒</span>
          <span class="pet-coll-lock-text">Streak ${pet.minStreak}+ ngày</span>
        </div>
      ` : ''}
    `;

    grid.appendChild(card);
  });
}

// ============================================================
// 6. XỬ LÝ SỰ KIỆN — Hoàn thành nhiệm vụ
// ============================================================

/**
 * Được gọi khi người dùng bấm nút "Hoàn thành" ở một ngày.
 * @param {number} dayId - ID ngày (1-7)
 */
function completeTask(dayId) {
  // Kiểm tra xem đã hoàn thành chưa (tránh double-click)
  if (appState.completedDays.includes(dayId)) return;

  const task = TASKS.find(t => t.id === dayId);
  if (!task) return;

  const now = Date.now();

  // ── Khởi tạo startDate nếu đây là ngày đầu tiên ──
  if (!appState.startDate) {
    appState.startDate = new Date().toISOString();
  }

  // ── Đánh dấu ngày đã hoàn thành ──
  appState.completedDays.push(dayId);

  // ── Cộng điểm nhiệm vụ ──
  appState.totalPoints += task.points;

  // ── Cập nhật Streak ──
  updateStreak(now);

  // ── Kiểm tra cột mốc huy hiệu, cộng thêm điểm bonus ──
  const done = appState.completedDays.length;
  let badgeBonus = 0;
  let badgeUnlocked = null;
  if (BADGE_MILESTONES.includes(done)) {
    badgeBonus = BADGE_BONUS_POINTS[done] || 0;
    appState.totalPoints += badgeBonus;
    badgeUnlocked = done;
  }

  // ── Lưu vào localStorage ──
  saveState(appState);

  // ── Cập nhật giao diện ──
  renderAll();

  // ── Hiệu ứng rung cho Streak badge ──
  const streakBadge = document.getElementById('streak-badge');
  streakBadge.classList.remove('pulse');
  void streakBadge.offsetWidth; // Trigger reflow để reset animation
  streakBadge.classList.add('pulse');

  // ── Hiệu ứng Confetti nếu là ngày cuối (ngày 7) ──
  if (dayId === 7) {
    launchConfetti();
  }

  // ── Hiện Modal chúc mừng ──
  let modalMsg = task.modalMsg;
  let modalTitle = 'Tuyệt vời! 🎊';
  let totalPointsMsg = `+${task.points} điểm`;

  if (badgeBonus > 0) {
    totalPointsMsg += ` + ${badgeBonus} điểm thưởng huy hiệu!`;
  }

  if (dayId === 7) {
    modalTitle = 'Bạn đã chiến thắng! 🏆';
  }

  showModal(task.modalEmoji, modalTitle, modalMsg, totalPointsMsg);
}

// ============================================================
// 6. CONFETTI — Hiệu ứng pháo giấy (Canvas-based)
// ============================================================

let confettiAnimId = null;
let confettiParticles = [];

/**
 * Cấu hình một hạt confetti
 * @returns {Object} particle object
 */
function createParticle(canvas) {
  // Màu sắc pastel của U Homespace
  const colors = [
    '#f4845f', '#88c9bf', '#f7c59f', '#e07070',
    '#f9a8d4', '#b39ddb', '#fde68a', '#6ee7b7',
  ];
  return {
    x: Math.random() * canvas.width,
    y: -10,
    r: Math.random() * 7 + 4,            /* Bán kính */
    d: Math.random() * 40 + 10,          /* Độ sâu / density */
    color: colors[Math.floor(Math.random() * colors.length)],
    tilt: Math.floor(Math.random() * 10) - 10,
    tiltAngle: 0,
    tiltAngleIncrement: Math.random() * 0.07 + 0.05,
    velocity: Math.random() * 3 + 2,     /* Tốc độ rơi */
    shape: Math.random() < 0.5 ? 'circle' : 'rect',
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.2,
  };
}

/** Vẽ 1 hạt confetti */
function drawParticle(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.fillStyle = p.color;
  ctx.globalAlpha = 0.85;

  if (p.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
  }
  ctx.restore();
}

/** Vòng lặp animation confetti */
function animateConfetti(canvas, ctx) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confettiParticles.forEach((p, i) => {
    p.y += p.velocity;
    p.x += Math.sin(p.tiltAngle) * 2;
    p.tiltAngle += p.tiltAngleIncrement;
    p.rotation += p.rotationSpeed;

    drawParticle(ctx, p);

    // Nếu hạt rơi ra ngoài màn hình → tạo lại ở trên cùng
    if (p.y > canvas.height + 20) {
      confettiParticles[i] = createParticle(canvas);
    }
  });

  confettiAnimId = requestAnimationFrame(() => animateConfetti(canvas, ctx));
}

/**
 * Bắt đầu hiệu ứng confetti, tự động dừng sau 5 giây.
 */
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const ctx = canvas.getContext('2d');

  // Tạo 150 hạt confetti
  confettiParticles = Array.from({ length: 150 }, () => createParticle(canvas));

  // Hủy animation cũ nếu còn
  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

  animateConfetti(canvas, ctx);

  // Dừng sau 5 giây
  setTimeout(() => {
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiParticles = [];
  }, 5500);
}

// ============================================================
// 7. MODAL — Hộp thoại chúc mừng
// ============================================================

/**
 * Hiện modal chúc mừng
 * @param {string} emoji       - Emoji lớn phía trên
 * @param {string} title       - Tiêu đề
 * @param {string} body        - Nội dung
 * @param {string} pointsText  - Chuỗi điểm thưởng
 */
function showModal(emoji, title, body, pointsText) {
  document.getElementById('modal-emoji').textContent  = emoji;
  document.getElementById('modal-title').textContent  = title;
  document.getElementById('modal-body').textContent   = body;
  document.getElementById('modal-points').textContent = pointsText;

  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
}

/** Đóng modal */
function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');
}

// Bấm bên ngoài modal để đóng
document.getElementById('modal-overlay').addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});

// Phím Escape để đóng modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ============================================================
// 8. RESET — Bắt đầu lại từ đầu
// ============================================================

/**
 * Xác nhận và reset toàn bộ tiến độ.
 * Gọi từ nút "Bắt đầu lại từ đầu" trong HTML.
 */
function confirmReset() {
  const confirmed = window.confirm(
    '⚠️ Bạn có chắc muốn bắt đầu lại từ đầu không?\n\nToàn bộ tiến độ, điểm số và huy hiệu sẽ bị xóa!'
  );
  if (!confirmed) return;

  // Reset trạng thái về mặc định
  appState = {
    startDate: null,
    completedDays: [],
    streak: 0,
    totalPoints: 0,
    lastCompleteTimestamp: null,
    emotionMap: { bo: {}, me: {}, con: {} },
    emotionStreak: 0,
    lastEmotionDateStr: null,
  };
  saveState(appState);

  // Reset điểm hiển thị về 0 trước khi render (để tránh animate từ giá trị cũ)
  document.getElementById('total-points').textContent = '0';

  renderAll();
}

// ============================================================
// 9. BẢN ĐỒ CẢM XÚC (EMOTION MAP)
// ============================================================

/**
 * Chuyển đổi giữa các tab
 */
function switchTab(tabId) {
  // Bỏ active tất cả các tab
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

  // Bật active tab được chọn
  document.getElementById(tabId).classList.add('active');
  document.getElementById(`btn-${tabId}`).classList.add('active');

  // Render lại nếu chuyển sang emotion
  if (tabId === 'tab-emotion') {
    renderEmotionMap();
  }
}

/**
 * Ánh xạ màu sắc theo cảm xúc và mức độ
 */
function getEmotionColor(emotion, intensity) {
  if (emotion === 'tuc_gian') {
    if (intensity === 'manh' || intensity === 'trung_binh') return 'red';
    return 'orange'; // Nhẹ
  }
  if (emotion === 'met_moi') return 'orange';
  if (emotion === 'binh_thuong') return 'darkblue';
  if (emotion === 'vui') return 'lightblue';
  return 'darkblue';
}

/**
 * Hiển thị chữ tiếng Việt tương ứng cho Cảm xúc
 */
function getEmotionText(emotion, intensity) {
  const mapE = {
    vui: 'Vui vẻ',
    binh_thuong: 'Bình thường',
    met_moi: 'Mệt mỏi',
    tuc_gian: 'Tức giận'
  };
  const mapI = { nhe: 'Nhẹ', trung_binh: 'Trung bình', manh: 'Mạnh' };
  return `${mapE[emotion] || emotion} (${mapI[intensity] || intensity})`;
}

/**
 * Hiển thị emoji tương ứng cho Cảm xúc
 */
function getEmotionEmoji(emotion) {
  const mapE = { vui: '😊', binh_thuong: '😐', met_moi: '😫', tuc_gian: '😠' };
  return mapE[emotion] || '😐';
}

/**
 * Xử lý khi nộp form cảm xúc
 */
function submitEmotion(event) {
  event.preventDefault();
  
  const form = document.getElementById('emotion-form');
  const formData = new FormData(form);
  
  let member = formData.get('member');
  const emotion = formData.get('emotion');
  const intensity = formData.get('intensity');
  const note = document.getElementById('emotion-note').value.trim();
  const isAnonymous = formData.get('isAnonymous') === 'on';

  if (!emotion || !intensity) {
    alert("Vui lòng chọn cảm xúc và mức độ.");
    return;
  }
  
  if (isAnonymous) {
    member = "Người ẩn danh";
  } else if (!member) {
    alert("Vui lòng nhập tên của bạn hoặc chọn Ẩn danh.");
    return;
  }

  // Lấy chuỗi ngày YYYY-MM-DD theo múi giờ địa phương
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const date = String(today.getDate()).padStart(2, '0');
  const dateStr = `${year}-${month}-${date}`;

  // Cập nhật dữ liệu
  if (!appState.emotionMap[member]) appState.emotionMap[member] = {};
  
  appState.emotionMap[member][dateStr] = {
    emotion,
    intensity,
    note,
    timestamp: Date.now()
  };

  // Logic cộng điểm Streak cảm xúc
  // Nếu đã cập nhật hôm nay rồi thì không tính thêm streak
  if (appState.lastEmotionDateStr !== dateStr) {
    appState.lastEmotionDateStr = dateStr;
    appState.emotionStreak += 1;
    
    if (appState.emotionStreak % 7 === 0) {
      // Đạt chuỗi 7 ngày
      const bonus = 30;
      appState.totalPoints += bonus;
      setTimeout(() => {
        alert(`🎉 Chúc mừng! Bạn đã cập nhật cảm xúc liên tục ${appState.emotionStreak} ngày.\nBạn được thưởng thêm ${bonus} điểm!`);
      }, 500);
    }
  }

  saveState(appState);
  renderAll();

  // Reset form sau khi lưu
  form.reset();
  alert("Lưu cảm xúc thành công!");
}

/**
 * Render Lưới Bản đồ cảm xúc 14 ngày gần nhất
 */
function renderEmotionMap() {
  const grid = document.getElementById('emotion-grid');
  if (!grid) return;

  // Lấy danh sách thành viên từ dữ liệu
  const memberNames = Object.keys(appState.emotionMap);
  if (memberNames.length === 0) {
    grid.innerHTML = '<p style="text-align: center; color: #888; grid-column: 1/-1;">Chưa có dữ liệu cảm xúc nào. Hãy là người đầu tiên chia sẻ nhé!</p>';
    return;
  }

  const members = memberNames.map(name => {
    let icon = '🧒';
    if (name.toLowerCase() === 'bố') icon = '🧔';
    if (name.toLowerCase() === 'mẹ') icon = '👩';
    if (name === 'Người ẩn danh') icon = '🕵️';
    return { name, icon };
  });

  // Khởi tạo danh sách 14 ngày gần nhất
  const daysList = [];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const date = String(d.getDate()).padStart(2, '0');
    
    daysList.push({
      dateStr: `${year}-${month}-${date}`,
      display: `${date}/${month}`
    });
  }

  // Bắt đầu vẽ nội dung
  let html = '';

  // 1. Hàng Tiêu đề Ngày
  html += `<div class="emotion-day-header empty"></div>`; // Ô trống trên cùng bên trái
  daysList.forEach(day => {
    html += `<div class="emotion-day-header">${day.display}</div>`;
  });

  // 2. Từng dòng cho mỗi thành viên
  members.forEach(m => {
    // Cột Avatar
    html += `
      <div class="emotion-member-col">
        <span class="emotion-avatar">${m.icon}</span>
        <span class="emotion-name">${m.name}</span>
      </div>
    `;

    // Các cột ngày của thành viên này
    daysList.forEach(day => {
      const data = appState.emotionMap[m.name]?.[day.dateStr];
      if (data) {
        const colorClass = `color-${getEmotionColor(data.emotion, data.intensity)}`;
        const emoji = getEmotionEmoji(data.emotion);
        // Dùng JSON.stringify an toàn để đưa data vào onclick
        const escapedMember = m.name.replace(/'/g, "\\'");
        
        html += `
          <div class="emotion-box ${colorClass}" onclick="showEmotionDetail('${escapedMember}', '${day.dateStr}', '${day.display}')">
            ${emoji}
          </div>
        `;
      } else {
        html += `<div class="emotion-box empty"></div>`;
      }
    });
  });

  grid.innerHTML = html;
  
  // Đảm bảo cuộn về phía phải (ngày mới nhất) khi hiển thị
  const wrapper = document.querySelector('.emotion-grid-wrapper');
  if (wrapper) {
    wrapper.scrollLeft = wrapper.scrollWidth;
  }
}

/**
 * Hiển thị Modal chi tiết cảm xúc
 */
function showEmotionDetail(memberName, dateStr, displayDate) {
  const data = appState.emotionMap[memberName]?.[dateStr];
  if (!data) return;

  const modal = document.getElementById('emotion-modal-overlay');
  const emojiEl = document.getElementById('emotion-modal-emoji');
  const titleEl = document.getElementById('emotion-modal-title');
  const subtitleEl = document.getElementById('emotion-modal-subtitle');
  const noteEl = document.getElementById('emotion-modal-note');
  const card = document.getElementById('emotion-modal-card');

  const textDetail = getEmotionText(data.emotion, data.intensity);
  const color = getEmotionColor(data.emotion, data.intensity);

  emojiEl.textContent = getEmotionEmoji(data.emotion);
  titleEl.textContent = `${memberName} (${displayDate})`;
  subtitleEl.textContent = `Trạng thái: ${textDetail}`;
  
  if (data.note) {
    noteEl.textContent = `"${data.note}"`;
    noteEl.style.color = "var(--clr-text)";
    noteEl.style.fontStyle = "italic";
  } else {
    noteEl.textContent = "Không có ghi chú.";
    noteEl.style.color = "#999";
    noteEl.style.fontStyle = "normal";
  }

  // Đổi màu viền theo cảm xúc
  let borderColor = "var(--clr-primary)";
  if (color === 'red') borderColor = "#ff6b6b";
  if (color === 'orange') borderColor = "#ffa94d";
  if (color === 'darkblue') borderColor = "#4dabf7";
  if (color === 'lightblue') borderColor = "#a5d8ff";
  
  document.querySelector('.emotion-modal-note-box').style.borderLeftColor = borderColor;

  modal.classList.add('show');
}

/**
 * Đóng Modal chi tiết cảm xúc
 */
function closeEmotionModal() {
  document.getElementById('emotion-modal-overlay').classList.remove('show');
}

// ============================================================
// 10. KHỞI TẠO — Chạy khi DOM sẵn sàng
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // Kiểm tra streak có bị hết hạn không (nếu user không dùng > 48h)
  checkStreakExpiry();

  // Khởi tạo startDate nếu đã có completedDays từ lần trước
  // (trường hợp user đã dùng nhưng chưa có startDate → set hôm nay)
  if (appState.completedDays.length > 0 && !appState.startDate) {
    appState.startDate = new Date().toISOString();
    saveState(appState);
  }

  // Render toàn bộ UI (bao gồm cả pet widget)
  renderAll();

  // Bắt đầu vòng lặp kiểm tra trạng thái pet mỗi phút
  startPetTimer();

  console.log(
    '%c🏠 U Homespace — Thử thách 7 ngày gắn kết',
    'color: #f4845f; font-size: 16px; font-weight: bold;'
  );
  console.log('Dữ liệu hiện tại:', appState);
  console.log(`Pet streak cycle: ${getStreakInCycle(appState.streak)}/28`);
});

// Xử lý resize để confetti canvas khớp kích thước màn hình
window.addEventListener('resize', () => {
  const canvas = document.getElementById('confetti-canvas');
  if (confettiAnimId) {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
});
