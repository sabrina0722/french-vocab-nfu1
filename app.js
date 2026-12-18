// 法语速记 · 新大学法语1（前6单元）核心引擎
(function () {
  'use strict';

  const STORAGE_KEY = 'nfu1_french_vocab_state_v1';
  const ACCENT_CHARS = ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'ô', 'œ', 'ù', 'û', 'î', 'ï', '\''];
  const SRS_INTERVALS = [0, 1, 2, 4, 7, 15]; // days by level (Lv0..Lv5)

  // Sabrina 14 curated photo cards with framing & French encouragement quotes
  const SABRINA_CARDS = [
    { id: 5, file: './assets/sabrina/zdf5.jpg', pos: '62% 24%', title: '落日游乐园', quote: '« Bonjour ! 今天也要像黄金时刻一样闪耀 ✨ »' },
    { id: 1, file: './assets/sabrina/zdf1.jpg', pos: '46% 24%', title: '冬日蓝围巾', quote: '« En hiver, on étudie ensemble au chaud ! »' },
    { id: 7, file: './assets/sabrina/zdf7.jpg', pos: '52% 25%', title: '海风比耶', quote: '« Très bien ! 期末前 6 单元一定稳稳过 ✌️ »' },
    { id: 3, file: './assets/sabrina/zdf3.jpg', pos: '50% 26%', title: '暮色微光', quote: '« Chaque mot appris compte. 每天进步一点点！ »' },
    { id: 4, file: './assets/sabrina/zdf4.jpg', pos: '50% 22%', title: '晴空江畔', quote: '« Quel beau temps pour apprendre le français ! »' },
    { id: 6, file: './assets/sabrina/zdf6.jpg', pos: '50% 24%', title: '元气笑颜', quote: '« Formidable ! 你的法语越来越棒啦 ✨ »' },
    { id: 10, file: './assets/sabrina/zdf10.jpg', pos: '52% 22%', title: '俏皮眨眼', quote: '« Ce n\'est pas grave ! 记错了也没关系，再看一眼 😉 »' },
    { id: 8, file: './assets/sabrina/zdf8.jpg', pos: '50% 28%', title: '蔚蓝天空', quote: '« Le ciel est tout bleu, courage ! »' },
    { id: 11, file: './assets/sabrina/zdf11.jpg', pos: '48% 24%', title: '雪山远眺', quote: '« Plus haut, plus loin ! 冲刺期末 90+ 🏔 »' },
    { id: 2, file: './assets/sabrina/zdf2.jpg', pos: '50% 34%', title: '静谧午后', quote: '« Un petit pas par jour, un grand succès à l\'examen. »' },
    { id: 9, file: './assets/sabrina/zdf9.jpg', pos: '45% 24%', title: '海岛微风', quote: '« Bravo ! 考完法语就去享受假期吧 🌴 »' },
    { id: 12, file: './assets/sabrina/zdf12.jpg', pos: '52% 24%', title: '树影斑驳', quote: '« La persévérance paie toujours ! 坚持就是胜利 »' },
    { id: 13, file: './assets/sabrina/zdf13.jpg', pos: '54% 28%', title: '雨天小花', quote: '« Même quand il pleut, on garde le sourire 🌼 »' },
    { id: 14, file: './assets/sabrina/zdf14.jpg', pos: '58% 28%', title: '双倍比耶', quote: '« Mission accomplie ! 今日打卡圆满完成 🎉 »' }
  ];

  const CHEER_GOOD = [
    { file: './assets/sabrina/zdf6.jpg', text: '« Très bien ! » 这词稳稳拿下，继续冲 ✨' },
    { file: './assets/sabrina/zdf7.jpg', text: '« Formidable ! » 答对啦，给你比个耶 ✌️' },
    { file: './assets/sabrina/zdf4.jpg', text: '« Super ! » 记忆力开挂了，期末稳稳的！' },
    { file: './assets/sabrina/zdf11.jpg', text: '« Bravo ! » 离拿下前 6 单元又近了一步 🏔' },
    { file: './assets/sabrina/zdf14.jpg', text: '« Génial ! » 节奏超棒，保持这个手感！' }
  ];

  const CHEER_COMFORT = [
    { file: './assets/sabrina/zdf10.jpg', text: '« Ce n\'est pas grave ! » 错一遍印象更深，待会儿回炉 😉' },
    { file: './assets/sabrina/zdf1.jpg', text: '« Courage ! » 别急，看眼音标和例句我陪你记住它～' },
    { file: './assets/sabrina/zdf2.jpg', text: '« Pas de souci ! » 刚接触很正常，多见两次就熟啦' },
    { file: './assets/sabrina/zdf12.jpg', text: '« Doucement ! » 慢慢来，记住这个小贴士下次必对 ✨' }
  ];

  const CHEER_IDLE = [
    { file: './assets/sabrina/zdf5.jpg', text: '« Allez ! » Sabrina 陪你拿下这一轮法语词 ✨' },
    { file: './assets/sabrina/zdf3.jpg', text: '« Bon courage ! » 听准发音再选，稳扎稳打～' },
    { file: './assets/sabrina/zdf8.jpg', text: '« C\'est parti ! » 专心背完这一组去点亮打卡吧！' }
  ];

  // Combine built-in words
  const BASE_WORDS = [...(window.VOCAB_L1_L3 || []), ...(window.VOCAB_L4_L6 || [])];
  const UNITS = window.VOCAB_UNITS || [];

  // Default persisted state
  function createDefaultState() {
    return {
      settings: {
        dailyNewGoal: 25,
        defaultMode: 'quiz', // quiz | card | spell
        speechRate: 0.82,
        autoSpeak: true,
        sabrinaMode: true,
        heroCardId: 5,
        previewAllGallery: false
      },
      // wordId -> { level: 0..5, nextDue: 'YYYY-MM-DD', wrongCount: 0, rightCount: 0, fav: false, learnedDate: 'YYYY-MM-DD' }
      progress: {},
      // 'YYYY-MM-DD' -> { newCount: 0, reviewCount: 0, answers: 0, completed: false, goalNew: 25 }
      dailyLogs: {},
      customWords: []
    };
  }

  let state = loadState();
  let selectedMode = state.settings.defaultMode || 'quiz';
  let listFilter = 'all'; // all | 1..6 | fav | wrong
  let maskZh = false;
  let maskFr = false;
  let expandedWordIds = new Set();
  let calDate = new Date();
  let selectedCalDay = todayStr();

  // Active study session state
  let session = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        settings: { ...createDefaultState().settings, ...(parsed.settings || {}) },
        progress: parsed.progress || {},
        dailyLogs: parsed.dailyLogs || {},
        customWords: parsed.customWords || []
      };
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('存储空间不足，建议导出备份');
    }
  }

  function getAllWords() {
    return [...BASE_WORDS, ...state.customWords];
  }

  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateCN(dateStr) {
    const [y, m, d] = dateStr.split('-');
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    const wk = ['日', '一', '二', '三', '四', '五', '六'][dt.getDay()];
    return `${Number(m)}月${Number(d)}日 · 星期${wk}`;
  }

  function getWordProg(id) {
    return state.progress[id] || {
      level: 0,
      nextDue: null,
      wrongCount: 0,
      rightCount: 0,
      fav: false,
      learnedDate: null
    };
  }

  function ensureTodayLog() {
    const t = todayStr();
    if (!state.dailyLogs[t]) {
      state.dailyLogs[t] = {
        newCount: 0,
        reviewCount: 0,
        answers: 0,
        completed: false,
        goalNew: state.settings.dailyNewGoal
      };
    }
    state.dailyLogs[t].goalNew = state.settings.dailyNewGoal;
    return state.dailyLogs[t];
  }

  function getDueReviewWords(unitFilter = null) {
    const t = todayStr();
    return getAllWords().filter((w) => {
      if (unitFilter && w.unit !== unitFilter) return false;
      const p = state.progress[w.id];
      return p && p.level > 0 && p.nextDue && p.nextDue <= t;
    });
  }

  function getUnlearnedWords(unitFilter = null) {
    return getAllWords().filter((w) => {
      if (unitFilter && w.unit !== unitFilter) return false;
      const p = state.progress[w.id];
      return !p || p.level === 0;
    });
  }

  function evaluateDailyCompletion() {
    const log = ensureTodayLog();
    const unlearnedTotal = getUnlearnedWords().length;
    const dueLeft = getDueReviewWords().length;
    const targetNew = Math.min(state.settings.dailyNewGoal, log.newCount + unlearnedTotal);
    const metNew = log.newCount >= targetNew;
    const metRev = dueLeft === 0 || log.reviewCount >= 20;
    if ((log.newCount > 0 || log.reviewCount > 0) && metNew && metRev) {
      log.completed = true;
    }
    saveState();
    return log.completed;
  }

  function computeStreak() {
    let streak = 0;
    const todayLog = state.dailyLogs[todayStr()];
    let offset = todayLog && todayLog.completed ? 0 : -1;
    while (true) {
      const ds = todayStr(offset);
      if (state.dailyLogs[ds] && state.dailyLogs[ds].completed) {
        streak++;
        offset--;
      } else {
        break;
      }
    }
    return streak;
  }

  function posClass(pos) {
    if (!pos) return 'pos-other';
    if (pos.includes('n.f')) return 'pos-f';
    if (pos.includes('n.m') || pos === 'n.pr.') return 'pos-m';
    if (pos.startsWith('v.')) return 'pos-v';
    return 'pos-other';
  }

  // ==================== OFFICIAL FRENCH AUDIO ENGINE ====================
  const BUILTIN_ID_RE = /^(l[1-6]_\d+|bon_courage)$/;
  let cachedFrVoice = null;
  let activeSpeakBtn = null;

  function pickFrenchVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    cachedFrVoice =
      voices.find((v) => v.lang === 'fr-FR' && /Thomas|Amelie|Audrey|Google|Natural|Online/i.test(v.name)) ||
      voices.find((v) => v.lang === 'fr-FR') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('fr')) ||
      null;
    return cachedFrVoice;
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = pickFrenchVoice;
    pickFrenchVoice();
  }

  function cleanTextForAudio(text) {
    return String(text || '')
      .replace(/,\s*e\b/g, '')
      .replace(/\(.*?\)/g, '')
      .replace(/\s*\+\s*inf\.?/gi, '')
      .replace(/\bqn\b/gi, '')
      .replace(/\s*\/\s*/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function clearSpeakVisual() {
    if (activeSpeakBtn) {
      activeSpeakBtn.classList.remove('speaking');
      activeSpeakBtn = null;
    }
  }

  function speakViaWebSpeech(text, rate) {
    if (!('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(cleanTextForAudio(text));
      u.lang = 'fr-FR';
      u.rate = rate;
      const v = cachedFrVoice || pickFrenchVoice();
      if (v) u.voice = v;
      u.onend = clearSpeakVisual;
      u.onerror = clearSpeakVisual;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  function speakFrench(text, rateOverride = null, wordId = null, triggerBtn = null) {
    const rate = Math.max(0.65, Math.min(1.15, Number(rateOverride || state.settings.speechRate || 0.85)));
    const player = document.getElementById('frAudioPlayer');

    clearSpeakVisual();
    if (triggerBtn) {
      activeSpeakBtn = triggerBtn;
      triggerBtn.classList.add('speaking');
    }

    // Build prioritized official French MP3 URL list:
    // 1. Local pre-bundled official MP3 (instant, works offline & in WeChat/iOS/Android)
    // 2. Official Youdao French Dictionary stream (online, for examples & custom words)
    const urls = [];
    if (wordId && BUILTIN_ID_RE.test(wordId)) {
      urls.push(`./assets/audio/${wordId}.mp3`);
    }
    const cleaned = cleanTextForAudio(text);
    if (cleaned) {
      urls.push(`https://dict.youdao.com/dictvoice?le=fr&type=2&audio=${encodeURIComponent(cleaned)}`);
    }

    if (!player || !urls.length) {
      speakViaWebSpeech(text, rate);
      return;
    }

    let idx = 0;
    const tryNext = () => {
      if (idx >= urls.length) {
        if (!speakViaWebSpeech(text, rate)) {
          clearSpeakVisual();
        }
        return;
      }
      const src = urls[idx++];
      player.onended = clearSpeakVisual;
      player.onerror = () => tryNext();
      try {
        player.pause();
        player.src = src;
        player.playbackRate = rate;
        const p = player.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            // If blocked by browser autoplay (not a media decode error), don't loop into WebSpeech
            if (err && err.name === 'NotAllowedError') {
              clearSpeakVisual();
            } else {
              tryNext();
            }
          });
        }
      } catch (e) {
        tryNext();
      }
    };

    tryNext();
  }

  // ==================== TOAST ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  // ==================== SABRINA THEME ENGINE ====================
  let lightboxCardId = null;

  function getCardById(id) {
    return SABRINA_CARDS.find((c) => c.id === id) || SABRINA_CARDS[0];
  }

  function getUnlockedCardCount() {
    const words = getAllWords();
    const learned = words.filter((w) => getWordProg(w.id).level >= 1).length;
    const doneDays = Object.values(state.dailyLogs).filter((l) => l.completed).length;
    return Math.min(SABRINA_CARDS.length, 1 + Math.floor(learned / 15) + doneDays);
  }

  function applySabrinaTheme() {
    const on = state.settings.sabrinaMode !== false;
    const hero = document.getElementById('heroCard');
    hero.classList.toggle('has-sabrina', on);

    const card = getCardById(state.settings.heroCardId || 5);
    const bgImg = document.getElementById('heroBgImg');
    if (bgImg) {
      bgImg.src = card.file;
      bgImg.style.objectPosition = card.pos || '50% 25%';
    }
    const quoteEl = document.getElementById('heroSabrinaQuote');
    if (quoteEl) quoteEl.textContent = card.quote;

    const sub = document.getElementById('headerSub');
    if (sub) sub.textContent = on ? '✨ Sabrina 陪学中 · Leçon 1 – 6' : '期末锁定范围：Leçon 1 – Leçon 6';

    const compBar = document.getElementById('companionBar');
    if (compBar) compBar.classList.toggle('hidden', !on);

    const galPanel = document.getElementById('sabrinaGalleryPanel');
    if (galPanel) galPanel.classList.toggle('hidden', !on);

    renderCoverPicker();
  }

  function cycleHeroCover() {
    const idx = SABRINA_CARDS.findIndex((c) => c.id === (state.settings.heroCardId || 5));
    const next = SABRINA_CARDS[(idx + 1) % SABRINA_CARDS.length];
    state.settings.heroCardId = next.id;
    state.settings.sabrinaMode = true;
    const toggle = document.getElementById('setSabrinaMode');
    if (toggle) toggle.checked = true;
    saveState();
    applySabrinaTheme();
    showToast(`✨ 已切换封面：${next.title}`);
  }

  function updateCompanion(mood, comboCount = 0) {
    if (state.settings.sabrinaMode === false) return;
    const bar = document.getElementById('companionBar');
    const ava = document.getElementById('companionAvatar');
    const txt = document.getElementById('companionText');
    const comboEl = document.getElementById('comboBadge');
    if (!bar || !ava || !txt) return;

    bar.classList.remove('mood-good', 'mood-comfort');
    let pick;
    if (mood === 'good') {
      bar.classList.add('mood-good');
      pick = CHEER_GOOD[Math.floor(Math.random() * CHEER_GOOD.length)];
      if (comboCount >= 3) {
        txt.textContent = `« Incroyable ! » 连续答对 ${comboCount} 题了，Sabrina 给你点赞 🔥`;
      } else {
        txt.textContent = pick.text;
      }
    } else if (mood === 'comfort') {
      bar.classList.add('mood-comfort');
      pick = CHEER_COMFORT[Math.floor(Math.random() * CHEER_COMFORT.length)];
      txt.textContent = pick.text;
    } else {
      pick = CHEER_IDLE[Math.floor(Math.random() * CHEER_IDLE.length)];
      txt.textContent = pick.text;
    }
    ava.src = pick.file;

    if (comboEl) {
      comboEl.classList.toggle('hidden', comboCount < 2);
      comboEl.textContent = `🔥 ${comboCount} 连击`;
    }
  }

  function renderSabrinaGallery() {
    const grid = document.getElementById('sabrinaGalleryGrid');
    const desc = document.getElementById('galleryProgressDesc');
    const btnToggle = document.getElementById('btnToggleUnlockAll');
    if (!grid) return;

    const unlockedCount = getUnlockedCardCount();
    const previewAll = !!state.settings.previewAllGallery;
    if (desc) {
      desc.textContent = previewAll
        ? `已开启全部预览（当前真实解锁 ${unlockedCount} / ${SABRINA_CARDS.length}）`
        : `已解锁 ${unlockedCount} / ${SABRINA_CARDS.length} 张 · 每学 15 词或打卡解锁新明信片`;
    }
    if (btnToggle) {
      btnToggle.textContent = previewAll ? '🔒 恢复进度锁' : '🔓 全部预览';
      btnToggle.classList.toggle('active', previewAll);
    }

    grid.innerHTML = '';
    SABRINA_CARDS.forEach((card, idx) => {
      const isUnlocked = previewAll || idx < unlockedCount;
      const isHero = (state.settings.heroCardId || 5) === card.id;
      const tile = document.createElement('div');
      tile.className = `gal-tile ${isUnlocked ? '' : 'locked'} ${isHero ? 'is-hero' : ''}`;
      tile.innerHTML = `
        <img src="${card.file}" alt="${card.title}" style="object-position:${card.pos || '50% 22%'}" />
        ${isHero ? '<span class="gal-badge-cur">封面</span>' : ''}
        ${!isUnlocked ? `<div class="gal-lock"><span>🔒</span><span>#${idx + 1}</span></div>` : ''}
      `;
      tile.addEventListener('click', () => {
        if (!isUnlocked) {
          showToast(`再学 ${Math.max(1, (idx) * 15 - getAllWords().filter(w => getWordProg(w.id).level >= 1).length)} 词或点右上角「全部预览」解锁`);
          return;
        }
        openLightbox(card);
      });
      grid.appendChild(tile);
    });
  }

  function renderCoverPicker() {
    const strip = document.getElementById('coverPickerStrip');
    if (!strip) return;
    const curId = state.settings.heroCardId || 5;
    strip.innerHTML = '';
    SABRINA_CARDS.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cover-thumb ${card.id === curId ? 'active' : ''}`;
      btn.title = card.title;
      btn.innerHTML = `<img src="${card.file}" alt="${card.title}" style="object-position:${card.pos || '50% 22%'}" />`;
      btn.addEventListener('click', () => {
        state.settings.heroCardId = card.id;
        state.settings.sabrinaMode = true;
        const toggle = document.getElementById('setSabrinaMode');
        if (toggle) toggle.checked = true;
        saveState();
        applySabrinaTheme();
        renderSabrinaGallery();
        showToast(`首页封面已更换为「${card.title}」✨`);
      });
      strip.appendChild(btn);
    });
  }

  function openLightbox(card) {
    lightboxCardId = card.id;
    document.getElementById('lbTitle').textContent = `✨ ${card.title}`;
    document.getElementById('lbImg').src = card.file;
    document.getElementById('lbQuote').textContent = card.quote;
    document.getElementById('lightboxModal').classList.remove('hidden');
  }

  // ==================== RENDER HOME ====================
  function renderHome() {
    applySabrinaTheme();
    const words = getAllWords();
    const log = ensureTodayLog();
    const dueWords = getDueReviewWords();
    const unlearned = getUnlearnedWords();
    const streak = computeStreak();

    document.querySelector('#headerStreak span').textContent = streak;
    document.getElementById('todayDateLabel').textContent = formatDateCN(todayStr());

    const goalNew = Math.min(state.settings.dailyNewGoal, log.newCount + unlearned.length);
    const totalRevToday = log.reviewCount + dueWords.length;
    const totalTasks = Math.max(1, goalNew + totalRevToday);
    const doneTasks = Math.min(totalTasks, log.newCount + log.reviewCount);
    const pct = Math.round((doneTasks / totalTasks) * 100);

    // Update Hero Ring
    const circ = 2 * Math.PI * 33;
    const offset = circ * (1 - pct / 100);
    document.getElementById('heroRingFg').style.strokeDashoffset = offset.toFixed(2);
    document.getElementById('heroPercent').textContent = `${pct}%`;

    const statusEl = document.getElementById('todayStatusBadge');
    if (log.completed) {
      statusEl.textContent = '✓ 今日打卡已完成';
      statusEl.classList.add('done');
    } else {
      const rem = Math.max(0, goalNew - log.newCount) + dueWords.length;
      statusEl.textContent = rem > 0 ? `今日还差 ${rem} 词完成打卡` : '再学 1 轮即可点亮今日打卡';
      statusEl.classList.remove('done');
    }

    document.getElementById('statNewText').textContent = `${log.newCount} / ${goalNew}`;
    document.getElementById('barNew').style.width = `${goalNew ? Math.min(100, (log.newCount / goalNew) * 100) : 100}%`;

    document.getElementById('statRevText').textContent = `${log.reviewCount} / ${totalRevToday}`;
    document.getElementById('barRev').style.width = `${totalRevToday ? Math.min(100, (log.reviewCount / totalRevToday) * 100) : 100}%`;

    const remNew = Math.max(0, state.settings.dailyNewGoal - log.newCount);
    const nextBatchRev = Math.min(dueWords.length, 20);
    const nextBatchNew = Math.min(unlearned.length, remNew > 0 ? remNew : 15);
    document.getElementById('btnStartSub').textContent =
      nextBatchRev + nextBatchNew > 0
        ? `本轮计划：复习 ${nextBatchRev} 词 + 新学 ${nextBatchNew} 词`
        : '前 6 单元已全部学完！点击随机巩固';

    // Mode chips
    document.querySelectorAll('.mode-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === selectedMode);
    });

    // Special decks
    const favCount = words.filter((w) => getWordProg(w.id).fav).length;
    const wrongCount = words.filter((w) => getWordProg(w.id).wrongCount > 0 && getWordProg(w.id).level < 4).length;
    document.getElementById('deckDueCount').textContent = `${dueWords.length} 词待复`;
    document.getElementById('deckFavCount').textContent = `${favCount} 词收藏`;
    document.getElementById('deckWrongCount').textContent = `${wrongCount} 词待攻`;

    // Mastered total
    const masteredTotal = words.filter((w) => getWordProg(w.id).level >= 1).length;
    document.getElementById('totalMasteredMeta').textContent = `已学 ${masteredTotal} / ${words.length}`;

    // Render 6 units grid
    const grid = document.getElementById('unitGrid');
    grid.innerHTML = '';
    UNITS.forEach((u) => {
      const uWords = words.filter((w) => w.unit === u.id);
      const uLearned = uWords.filter((w) => getWordProg(w.id).level >= 1).length;
      const uDue = getDueReviewWords(u.id).length;
      const uPct = uWords.length ? Math.round((uLearned / uWords.length) * 100) : 0;

      const card = document.createElement('div');
      card.className = 'unit-card';
      card.innerHTML = `
        <div>
          <div class="unit-top">
            <span class="unit-badge">${u.code}</span>
            <span class="unit-pct">${uPct}%</span>
          </div>
          <div class="unit-fr">${u.fr}</div>
          <div class="unit-zh">${u.zh}</div>
        </div>
        <div>
          <div class="unit-bar-track"><div class="unit-bar-fill" style="width:${uPct}%"></div></div>
          <div class="unit-foot">
            <span>已学 ${uLearned}/${uWords.length}</span>
            <span>${uDue > 0 ? '待复 ' + uDue : '去背词 →'}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => startUnitSession(u.id));
      grid.appendChild(card);
    });
  }

  // ==================== RENDER WORD LIST ====================
  function renderFilterBar() {
    const bar = document.getElementById('unitFilterBar');
    const all = getAllWords();
    const shortLabels = { 1: '问候', 2: '时间', 3: '问路', 4: '意见', 5: '家庭', 6: '天气' };
    const favCnt = all.filter((w) => getWordProg(w.id).fav).length;
    const wrongCnt = all.filter((w) => getWordProg(w.id).wrongCount > 0).length;
    const items = [
      { key: 'all', label: `全部 (${all.length})` },
      { key: 'fav', label: `⭐ 生词 (${favCnt})` },
      { key: 'wrong', label: `⚠ 错词 (${wrongCnt})` },
      ...UNITS.map((u) => {
        const cnt = all.filter((w) => w.unit === u.id).length;
        return { key: String(u.id), label: `L${u.id} ${shortLabels[u.id] || u.zh} (${cnt})` };
      })
    ];
    bar.innerHTML = '';
    items.forEach((it) => {
      const btn = document.createElement('button');
      btn.className = `filter-pill ${listFilter === it.key ? 'active' : ''}`;
      btn.textContent = it.label;
      btn.addEventListener('click', () => {
        listFilter = it.key;
        renderFilterBar();
        renderWordList();
      });
      bar.appendChild(btn);
    });
  }

  function renderWordList() {
    const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
    document.getElementById('btnClearSearch').classList.toggle('hidden', !q);

    const list = getAllWords().filter((w) => {
      const p = getWordProg(w.id);
      if (listFilter === 'fav' && !p.fav) return false;
      if (listFilter === 'wrong' && !(p.wrongCount > 0)) return false;
      if (/^[1-6]$/.test(listFilter) && w.unit !== Number(listFilter)) return false;
      if (q) {
        const hay = `${w.word} ${w.meaning} ${w.ipa} ${w.tip || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById('listCountLabel').textContent = `共 ${list.length} 词`;
    const container = document.getElementById('wordListContainer');
    container.innerHTML = '';

    if (!list.length) {
      container.innerHTML = '<div style="text-align:center;color:#94a3b8;padding:36px 0;font-size:13px;">当前筛选下暂无词条</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((w) => {
      const p = getWordProg(w.id);
      const isExp = expandedWordIds.has(w.id);
      const row = document.createElement('div');
      row.className = 'word-row';

      let dots = '';
      for (let i = 1; i <= 5; i++) {
        dots += `<span class="lv-dot ${p.level >= i ? 'on' : ''}"></span>`;
      }

      row.innerHTML = `
        <div class="word-row-top">
          <div class="word-row-main">
            <div class="word-fr-line">
              <span class="word-fr ${maskFr && !isExp ? 'masked-blur' : ''}">${w.word}</span>
              <span class="pos-tag ${posClass(w.pos)}">${w.pos}</span>
              ${w.ipa ? `<span class="word-ipa">${w.ipa}</span>` : ''}
            </div>
            <div class="word-zh ${maskZh && !isExp ? 'masked-blur' : ''}">${w.meaning}</div>
          </div>
          <div class="word-row-actions">
            <button class="mini-icon-btn btn-row-speak" title="朗读">🔊</button>
            <button class="mini-icon-btn btn-row-fav ${p.fav ? 'fav-on' : ''}" title="收藏">${p.fav ? '★' : '☆'}</button>
          </div>
        </div>
        <div class="word-row-meta">
          <span>Leçon ${w.unit} · ${w.src || '单词表'}${p.wrongCount > 0 ? ` · 错${p.wrongCount}次` : ''}</span>
          <div class="lv-dots" title="熟练度 Lv.${p.level}/5">${dots}</div>
        </div>
        ${isExp ? `
          <div class="word-row-expand">
            ${w.example ? `<div class="ex-fr">${w.example}</div><div class="ex-zh">${w.exampleZh || ''}</div>` : ''}
            ${w.tip ? `<div class="ex-tip">💡 ${w.tip}</div>` : ''}
          </div>
        ` : ''}
      `;

      row.querySelector('.word-row-main').addEventListener('click', () => {
        if (expandedWordIds.has(w.id)) expandedWordIds.delete(w.id);
        else expandedWordIds.add(w.id);
        renderWordList();
      });

      row.querySelector('.btn-row-speak').addEventListener('click', (e) => {
        e.stopPropagation();
        speakFrench(w.word, null, w.id, e.currentTarget);
      });

      row.querySelector('.btn-row-fav').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(w.id);
        renderWordList();
        renderHome();
      });

      frag.appendChild(row);
    });
    container.appendChild(frag);
  }

  function toggleFav(wordId) {
    const p = getWordProg(wordId);
    p.fav = !p.fav;
    state.progress[wordId] = p;
    saveState();
    showToast(p.fav ? '已加入生词本 ⭐' : '已移出生词本');
  }

  // ==================== RENDER STATS & CALENDAR ====================
  function renderStats() {
    const words = getAllWords();
    const streak = computeStreak();
    const totalDoneDays = Object.values(state.dailyLogs).filter((l) => l.completed).length;
    const learned = words.filter((w) => getWordProg(w.id).level >= 1).length;
    const mastered = words.filter((w) => getWordProg(w.id).level >= 4).length;

    document.getElementById('stStreak').textContent = streak;
    document.getElementById('stTotalDays').textContent = totalDoneDays;
    document.getElementById('stLearned').textContent = learned;
    document.getElementById('stMastered').textContent = mastered;

    renderCalendar();
    renderSabrinaGallery();

    // Level distribution
    const buckets = [
      { label: '未学习（Lv.0）', count: words.filter((w) => getWordProg(w.id).level === 0).length, color: '#94a3b8' },
      { label: '初识记忆（Lv.1–2）', count: words.filter((w) => { const l = getWordProg(w.id).level; return l >= 1 && l <= 2; }).length, color: '#f59e0b' },
      { label: '巩固强化（Lv.3）', count: words.filter((w) => getWordProg(w.id).level === 3).length, color: '#3b82f6' },
      { label: '已熟记掌握（Lv.4–5）', count: mastered, color: '#10b981' }
    ];
    const lb = document.getElementById('levelBars');
    lb.innerHTML = buckets.map((b) => {
      const pct = words.length ? Math.round((b.count / words.length) * 100) : 0;
      return `
        <div class="level-row">
          <div class="level-row-head"><span>${b.label}</span><strong>${b.count} 词 (${pct}%)</strong></div>
          <div class="level-track"><div class="level-fill" style="width:${pct}%;background:${b.color}"></div></div>
        </div>
      `;
    }).join('');

    // Per unit progress
    const up = document.getElementById('unitProgressList');
    up.innerHTML = UNITS.map((u) => {
      const uw = words.filter((w) => w.unit === u.id);
      const ul = uw.filter((w) => getWordProg(w.id).level >= 1).length;
      const pct = uw.length ? Math.round((ul / uw.length) * 100) : 0;
      return `
        <div class="level-row">
          <div class="level-row-head"><span><strong>${u.code}</strong> · ${u.zh}</span><strong>${ul} / ${uw.length} (${pct}%)</strong></div>
          <div class="level-track"><div class="level-fill" style="width:${pct}%;background:linear-gradient(90deg,#1e3a6e,#10b981)"></div></div>
        </div>
      `;
    }).join('');
  }

  function renderCalendar() {
    const year = calDate.getFullYear();
    const month = calDate.getMonth();
    document.getElementById('calMonthTitle').textContent = `${year}年${month + 1}月`;

    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = todayStr();

    const grid = document.getElementById('calGrid');
    grid.innerHTML = '';

    for (let i = 0; i < startOffset; i++) {
      const empty = document.createElement('div');
      empty.className = 'cal-day empty';
      grid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const log = state.dailyLogs[ds];
      const cell = document.createElement('div');
      let cls = 'cal-day';
      if (log && log.completed) cls += ' done';
      else if (log && (log.newCount > 0 || log.reviewCount > 0)) cls += ' partial';
      if (ds === today) cls += ' today';
      if (ds === selectedCalDay) cls += ' selected';
      cell.className = cls;
      cell.textContent = d;
      cell.addEventListener('click', () => {
        selectedCalDay = ds;
        renderCalendar();
    renderSabrinaGallery();
      });
      grid.appendChild(cell);
    }

    // Detail box
    const det = document.getElementById('calDetailBox');
    const log = state.dailyLogs[selectedCalDay];
    if (log && (log.newCount > 0 || log.reviewCount > 0)) {
      det.innerHTML = `<strong>${formatDateCN(selectedCalDay)}</strong> · ${log.completed ? '✅ 已完成打卡' : '⏳ 已学习未满额'}<br>新学 <strong>${log.newCount}</strong> 词 · 复习 <strong>${log.reviewCount}</strong> 词 · 累计自测 <strong>${log.answers || 0}</strong> 次`;
    } else {
      det.innerHTML = `<strong>${formatDateCN(selectedCalDay)}</strong> · 暂无学习记录`;
    }
  }

  // ==================== STUDY SESSION ENGINE ====================
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startDailySession() {
    const log = ensureTodayLog();
    const due = shuffle(getDueReviewWords()).slice(0, 25);
    const remNew = Math.max(0, state.settings.dailyNewGoal - log.newCount);
    const needNew = remNew > 0 ? remNew : 15;
    const fresh = getUnlearnedWords().slice(0, needNew);

    let queue = [
      ...due.map((w) => ({ word: w, isNew: false, requeued: false })),
      ...fresh.map((w) => ({ word: w, isNew: true, requeued: false }))
    ];

    if (!queue.length) {
      // All learned & none due -> random consolidation
      const pool = shuffle(getAllWords()).slice(0, 20);
      queue = pool.map((w) => ({ word: w, isNew: false, requeued: false }));
      showToast('全部词条已学完，开启随机巩固！');
    }

    launchSession('今日智能学习', queue);
  }

  function startUnitSession(unitId) {
    const u = UNITS.find((x) => x.id === unitId);
    const due = getDueReviewWords(unitId);
    const fresh = getUnlearnedWords(unitId).slice(0, state.settings.dailyNewGoal);
    let queue = [
      ...due.map((w) => ({ word: w, isNew: false, requeued: false })),
      ...fresh.map((w) => ({ word: w, isNew: true, requeued: false }))
    ];
    if (!queue.length) {
      const uWords = shuffle(getAllWords().filter((w) => w.unit === unitId)).slice(0, 25);
      queue = uWords.map((w) => ({ word: w, isNew: false, requeued: false }));
      showToast(`${u.code} 已学完，进入整单元强化复习`);
    }
    launchSession(`${u.code} · ${u.zh}`, queue);
  }

  function startSpecialSession(type) {
    const words = getAllWords();
    let list = [];
    let title = '';
    if (type === 'due') {
      list = shuffle(getDueReviewWords());
      title = '到期复习专练';
      if (!list.length) return showToast('太棒了！今天没有待复习词条');
    } else if (type === 'fav') {
      list = shuffle(words.filter((w) => getWordProg(w.id).fav));
      title = '生词本强化';
      if (!list.length) return showToast('生词本还是空的，点 ☆ 收藏难词吧');
    } else if (type === 'wrong') {
      list = shuffle(words.filter((w) => getWordProg(w.id).wrongCount > 0 && getWordProg(w.id).level < 4));
      title = '易错词攻坚';
      if (!list.length) return showToast('目前没有待攻克的易错词！');
    }
    const queue = list.slice(0, 30).map((w) => ({
      word: w,
      isNew: getWordProg(w.id).level === 0,
      requeued: false
    }));
    launchSession(title, queue);
  }

  function launchSession(title, queue) {
    session = {
      title,
      mode: selectedMode,
      queue,
      initialTotal: queue.length,
      doneUniqueIds: new Set(),
      newDone: 0,
      revDone: 0,
      totalAnswers: 0,
      correctAnswers: 0,
      combo: 0,
      currentItem: null,
      answeredCurrent: false,
      currentResult: null
    };
    document.getElementById('studySessionTitle').textContent = title;
    document.getElementById('studyOverlay').classList.remove('hidden');
    applySabrinaTheme();
    updateCompanion('idle', 0);
    updateRateToggleLabel();
    nextStudyItem();
  }

  function updateRateToggleLabel() {
    const r = Number(state.settings.speechRate);
    document.getElementById('btnStudyRateToggle').textContent = r <= 0.85 ? '慢' : '标';
  }

  function nextStudyItem() {
    if (!session || session.queue.length === 0) {
      finishSession();
      return;
    }

    session.currentItem = session.queue.shift();
    session.answeredCurrent = false;
    session.currentResult = null;

    const { word, requeued } = session.currentItem;
    const prog = getWordProg(word.id);

    // Progress bar
    const doneCnt = session.doneUniqueIds.size;
    const pct = Math.min(100, Math.round((doneCnt / Math.max(1, session.initialTotal)) * 100));
    document.getElementById('studyProgFill').style.width = `${pct}%`;
    document.getElementById('studyCounter').textContent = `剩余 ${session.queue.length + 1} 词`;

    // Tags & Header
    document.getElementById('swUnit').textContent = `Leçon ${word.unit}`;
    const posEl = document.getElementById('swPos');
    posEl.textContent = word.pos || '词';
    posEl.className = `pill-pos ${posClass(word.pos)}`;
    document.getElementById('swSrc').textContent = word.src || '单词表';
    document.getElementById('swRequeue').classList.toggle('hidden', !requeued);

    const favBtn = document.getElementById('btnStudyFavToggle');
    favBtn.textContent = prog.fav ? '★' : '☆';
    favBtn.classList.toggle('fav-on', !!prog.fav);

    // Reset areas
    document.getElementById('areaQuiz').classList.add('hidden');
    document.getElementById('areaCardRate').classList.add('hidden');
    document.getElementById('areaSpell').classList.add('hidden');
    document.getElementById('areaDetail').classList.add('hidden');
    document.getElementById('spellPrompt').classList.add('hidden');
    document.getElementById('swWord').classList.remove('hidden');
    document.getElementById('swIpa').classList.remove('hidden');

    document.getElementById('swWord').textContent = word.word;
    document.getElementById('swIpa').textContent = word.ipa || '';

    if (session.mode === 'quiz') {
      setupQuizMode(word);
    } else if (session.mode === 'card') {
      setupCardRateMode();
    } else {
      setupSpellMode(word);
    }

    if (state.settings.autoSpeak) {
      // Call synchronously inside user gesture chain so iOS Safari / Android never block audio!
      speakFrench(word.word, null, word.id, document.getElementById('btnSpeakWord'));
    }
  }

  function setupQuizMode(target) {
    document.getElementById('areaQuiz').classList.remove('hidden');
    document.getElementById('btnQuizForgot').classList.remove('hidden');

    const all = getAllWords().filter((w) => w.id !== target.id && w.meaning !== target.meaning);
    // Prefer same unit or same pos for realistic distractors
    const samePool = all.filter((w) => w.unit === target.unit || w.pos === target.pos);
    const distractors = shuffle(samePool.length >= 3 ? samePool : all).slice(0, 3);
    const choices = shuffle([target, ...distractors]);

    const box = document.getElementById('quizOptions');
    box.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    choices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.dataset.id = ch.id;
      btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${ch.meaning}</span>`;
      btn.addEventListener('click', () => {
        if (session.answeredCurrent) return;
        const isCorrect = ch.id === target.id;
        box.querySelectorAll('.quiz-opt').forEach((b) => {
          if (b.dataset.id === target.id) b.classList.add('correct');
          else if (b === btn && !isCorrect) b.classList.add('wrong');
        });
        document.getElementById('btnQuizForgot').classList.add('hidden');
        recordAnswer(isCorrect ? 'good' : 'unknown');
        revealDetail(target, false);
      });
      box.appendChild(btn);
    });
  }

  function setupCardRateMode() {
    document.getElementById('areaCardRate').classList.remove('hidden');
  }

  function setupSpellMode(target) {
    document.getElementById('swWord').classList.add('hidden');
    document.getElementById('swIpa').classList.add('hidden');
    document.getElementById('spellPrompt').classList.remove('hidden');
    document.getElementById('spellZh').textContent = target.meaning;
    document.getElementById('spellHint').textContent = `音标：${target.ipa || '无'} · 词性：${target.pos}`;

    document.getElementById('areaSpell').classList.remove('hidden');
    const inp = document.getElementById('spellInput');
    inp.value = '';
    inp.disabled = false;
    document.getElementById('btnSpellCheck').disabled = false;
    document.getElementById('spellFeedback').classList.add('hidden');
    document.getElementById('btnSpellSkip').classList.remove('hidden');
    setTimeout(() => inp.focus(), 100);
  }

  function normalizeStrict(s) {
    return s.toLowerCase().trim().replace(/[’‘`]/g, '\'').replace(/\s+/g, ' ');
  }

  function stripAccents(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
  }

  function buildAcceptableAnswers(wordStr) {
    // Support textbook formats: "enchanté, e", "premier, ère", "un (une)", "bon, bonne", "un ami / une amie"
    const rawParts = wordStr.split(/[\/,]/).map((s) => s.trim()).filter(Boolean);
    const set = new Set();
    set.add(normalizeStrict(wordStr));
    rawParts.forEach((part, idx) => {
      const cleanParen = part.replace(/\(.*?\)/g, '').trim();
      // Only add non-suffix standalone parts (first token always valid; later tokens valid if length >= 3)
      if (idx === 0 || cleanParen.length >= 3) {
        if (part) set.add(normalizeStrict(part));
        if (cleanParen) set.add(normalizeStrict(cleanParen));
        const noArt = cleanParen.replace(/^(un|une|le|la|les)\s+|^l'/i, '').trim();
        if (noArt.length >= 2) set.add(normalizeStrict(noArt));
      }
    });
    return [...set];
  }

  function checkSpelling() {
    if (!session || session.answeredCurrent) return;
    const target = session.currentItem.word;
    const rawVal = document.getElementById('spellInput').value;
    const user = normalizeStrict(rawVal);
    if (!user) {
      showToast('请先输入法语拼写');
      return;
    }

    const accepted = buildAcceptableAnswers(target.word);
    const fb = document.getElementById('spellFeedback');
    fb.classList.remove('hidden', 'ok', 'warn', 'err');

    document.getElementById('spellInput').disabled = true;
    document.getElementById('btnSpellCheck').disabled = true;
    document.getElementById('btnSpellSkip').classList.add('hidden');
    document.getElementById('swWord').classList.remove('hidden');
    document.getElementById('swIpa').classList.remove('hidden');

    if (accepted.includes(user)) {
      fb.className = 'spell-feedback ok';
      fb.textContent = '✓ 拼写与音符完全正确！';
      recordAnswer('good');
    } else if (accepted.some((a) => stripAccents(a) === stripAccents(user))) {
      fb.className = 'spell-feedback warn';
      fb.textContent = `⚠ 字母对了，但法语音符有差异！标准写法：${target.word}`;
      recordAnswer('fuzzy');
    } else {
      fb.className = 'spell-feedback err';
      fb.textContent = `✕ 拼写有误，正确答案：${target.word}`;
      recordAnswer('unknown');
    }
    revealDetail(target, false);
  }

  function recordAnswer(quality) {
    // quality: 'good' | 'fuzzy' | 'unknown'
    session.answeredCurrent = true;
    session.currentResult = quality;
    session.totalAnswers++;

    const { word, isNew, requeued } = session.currentItem;
    const prog = getWordProg(word.id);
    const log = ensureTodayLog();
    log.answers = (log.answers || 0) + 1;

    if (quality === 'good') {
      session.correctAnswers++;
      session.combo = (session.combo || 0) + 1;
      updateCompanion('good', session.combo);
      prog.rightCount = (prog.rightCount || 0) + 1;
      if (!requeued) {
        prog.level = Math.min(5, (prog.level || 0) + 1);
      } else {
        prog.level = Math.max(1, prog.level || 1);
      }
      const interval = SRS_INTERVALS[prog.level] || 1;
      prog.nextDue = todayStr(interval);
      if (!prog.learnedDate) prog.learnedDate = todayStr();

      if (!session.doneUniqueIds.has(word.id)) {
        session.doneUniqueIds.add(word.id);
        if (isNew) {
          session.newDone++;
          log.newCount++;
        } else {
          session.revDone++;
          log.reviewCount++;
        }
      }
    } else if (quality === 'fuzzy') {
      session.combo = 0;
      updateCompanion('comfort', 0);
      prog.level = Math.max(1, prog.level || 1);
      prog.nextDue = todayStr(1);
      // Requeue 2-3 cards later for in-session consolidation
      const insertPos = Math.min(session.queue.length, 3);
      session.queue.splice(insertPos, 0, { word, isNew, requeued: true });
    } else {
      // unknown
      session.combo = 0;
      updateCompanion('comfort', 0);
      prog.wrongCount = (prog.wrongCount || 0) + 1;
      prog.level = Math.min(1, prog.level || 0);
      prog.nextDue = todayStr(0);
      // Requeue 2 cards later
      const insertPos = Math.min(session.queue.length, 2);
      session.queue.splice(insertPos, 0, { word, isNew, requeued: true });
    }

    state.progress[word.id] = prog;
    evaluateDailyCompletion();
    saveState();
  }

  function revealDetail(word, allowOops) {
    document.getElementById('areaDetail').classList.remove('hidden');
    document.getElementById('detMeaning').textContent = word.meaning;
    document.getElementById('detExFr').textContent = word.example || '（暂无例句）';
    document.getElementById('detExZh').textContent = word.exampleZh || '';

    const tipBox = document.getElementById('detTipBox');
    if (word.tip) {
      tipBox.classList.remove('hidden');
      document.getElementById('detTip').textContent = word.tip;
    } else {
      tipBox.classList.add('hidden');
    }

    document.getElementById('btnMarkOops').classList.toggle('hidden', !allowOops);
    document.getElementById('btnNextWord').textContent =
      session.queue.length === 0 ? '完成本轮 🎉' : '下一个 →';
  }

  function finishSession() {
    document.getElementById('studyOverlay').classList.add('hidden');
    const completedToday = evaluateDailyCompletion();
    const acc = session.totalAnswers
      ? Math.round((session.correctAnswers / session.totalAnswers) * 100)
      : 100;

    document.getElementById('csNew').textContent = session.newDone;
    document.getElementById('csRev').textContent = session.revDone;
    document.getElementById('csAcc').textContent = `${acc}%`;

    const sabOn = state.settings.sabrinaMode !== false;
    const posterWrap = document.getElementById('celebPosterWrap');
    const iconEl = document.getElementById('celebIcon');
    if (posterWrap && iconEl) {
      posterWrap.classList.toggle('hidden', !sabOn);
      iconEl.classList.toggle('hidden', sabOn);
      if (sabOn) {
        const unlocked = getUnlockedCardCount();
        const pickCard = SABRINA_CARDS[Math.min(SABRINA_CARDS.length - 1, Math.max(0, (unlocked - 1 + Math.floor(Math.random() * 3)) % SABRINA_CARDS.length))];
        const pImg = document.getElementById('celebPosterImg');
        pImg.src = pickCard.file;
        pImg.style.objectPosition = pickCard.pos || '50% 22%';
        document.getElementById('celebPosterTag').textContent = `✨ Sabrina 明信片 · ${pickCard.title}`;
        document.getElementById('celebSub').textContent = pickCard.quote;
      }
    }

    const banner = document.getElementById('celebCheckinBanner');
    if (completedToday) {
      document.getElementById('celebIcon').textContent = '🏆';
      document.getElementById('celebTitle').textContent = '今日打卡任务已达标！';
      banner.textContent = `🔥 已连续打卡 ${computeStreak()} 天 · 日历绿点已点亮！`;
      banner.style.background = '#ecfdf5';
      banner.style.color = '#065f46';
    } else {
      const log = ensureTodayLog();
      const rem = Math.max(0, state.settings.dailyNewGoal - log.newCount) + getDueReviewWords().length;
      document.getElementById('celebIcon').textContent = '🎉';
      document.getElementById('celebTitle').textContent = '本轮学习完成！';
      banner.textContent = rem > 0 ? `距离点亮今日打卡还差 ${rem} 词，继续加油！` : '本轮状态极佳，继续冲刺！';
      banner.style.background = '#fffbeb';
      banner.style.color = '#92400e';
    }

    document.getElementById('completeModal').classList.remove('hidden');
    session = null;
    renderHome();
    renderStats();
  }

  // ==================== ACCENT KEYBOARD HELPER ====================
  function mountAccentBar(containerId, inputId) {
    const bar = document.getElementById(containerId);
    bar.innerHTML = '';
    ACCENT_CHARS.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'accent-key';
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        const inp = document.getElementById(inputId);
        if (inp.disabled) return;
        const start = inp.selectionStart ?? inp.value.length;
        const end = inp.selectionEnd ?? inp.value.length;
        inp.value = inp.value.slice(0, start) + ch + inp.value.slice(end);
        inp.focus();
        inp.setSelectionRange(start + ch.length, start + ch.length);
      });
      bar.appendChild(btn);
    });
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-view').forEach((v) => v.classList.remove('active'));
        document.getElementById(`view-${tab}`).classList.add('active');
        if (tab === 'home') renderHome();
        if (tab === 'list') { renderFilterBar(); renderWordList(); }
        if (tab === 'stats') renderStats();
      });
    });

    // Mode quick chips on home
    document.querySelectorAll('.mode-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMode = btn.dataset.mode;
        renderHome();
      });
    });

    document.getElementById('btnStartDaily').addEventListener('click', startDailySession);
    document.getElementById('btnStudyReviewOnly').addEventListener('click', () => startSpecialSession('due'));
    document.getElementById('btnStudyFav').addEventListener('click', () => startSpecialSession('fav'));
    document.getElementById('btnStudyWrong').addEventListener('click', () => startSpecialSession('wrong'));

    // Study controls
    document.getElementById('btnExitStudy').addEventListener('click', () => {
      document.getElementById('studyOverlay').classList.add('hidden');
      session = null;
      renderHome();
      renderStats();
    });

    document.getElementById('btnStudyRateToggle').addEventListener('click', () => {
      state.settings.speechRate = Number(state.settings.speechRate) <= 0.85 ? 0.96 : 0.80;
      document.getElementById('setSpeechRate').value = state.settings.speechRate <= 0.85 ? '0.82' : '0.96';
      saveState();
      updateRateToggleLabel();
      showToast(state.settings.speechRate <= 0.85 ? '已切换为慢速发音' : '已切换为标准语速');
      if (session && session.currentItem) {
        const w = session.currentItem.word;
        speakFrench(w.word, null, w.id, document.getElementById('btnSpeakWord'));
      }
    });

    document.getElementById('btnStudyFavToggle').addEventListener('click', () => {
      if (!session || !session.currentItem) return;
      const id = session.currentItem.word.id;
      toggleFav(id);
      const fav = getWordProg(id).fav;
      const btn = document.getElementById('btnStudyFavToggle');
      btn.textContent = fav ? '★' : '☆';
      btn.classList.toggle('fav-on', fav);
    });

    document.getElementById('btnSpeakWord').addEventListener('click', (e) => {
      if (session && session.currentItem) {
        const w = session.currentItem.word;
        speakFrench(w.word, null, w.id, e.currentTarget);
      }
    });

    document.getElementById('btnSpeakExample').addEventListener('click', (e) => {
      if (session && session.currentItem && session.currentItem.word.example) {
        speakFrench(session.currentItem.word.example, null, null, e.currentTarget);
      }
    });

    // Quiz forgot
    document.getElementById('btnQuizForgot').addEventListener('click', () => {
      if (!session || session.answeredCurrent) return;
      const target = session.currentItem.word;
      document.querySelectorAll('#quizOptions .quiz-opt').forEach((b) => {
        if (b.dataset.id === target.id) b.classList.add('correct');
      });
      document.getElementById('btnQuizForgot').classList.add('hidden');
      recordAnswer('unknown');
      revealDetail(target, false);
    });

    // Card 3-button rating
    document.getElementById('btnRateUnknown').addEventListener('click', () => {
      if (!session || session.answeredCurrent) return;
      document.getElementById('areaCardRate').classList.add('hidden');
      recordAnswer('unknown');
      revealDetail(session.currentItem.word, false);
    });
    document.getElementById('btnRateFuzzy').addEventListener('click', () => {
      if (!session || session.answeredCurrent) return;
      document.getElementById('areaCardRate').classList.add('hidden');
      recordAnswer('fuzzy');
      revealDetail(session.currentItem.word, false);
    });
    document.getElementById('btnRateKnown').addEventListener('click', () => {
      if (!session || session.answeredCurrent) return;
      document.getElementById('areaCardRate').classList.add('hidden');
      recordAnswer('good');
      revealDetail(session.currentItem.word, true);
    });

    // Oops button (undo "known" -> requeue)
    document.getElementById('btnMarkOops').addEventListener('click', () => {
      if (!session || !session.currentItem) return;
      const { word, isNew } = session.currentItem;
      const p = getWordProg(word.id);
      p.level = Math.max(0, (p.level || 1) - 1);
      p.wrongCount = (p.wrongCount || 0) + 1;
      state.progress[word.id] = p;
      session.queue.splice(Math.min(session.queue.length, 2), 0, { word, isNew, requeued: true });
      saveState();
      showToast('已重新加入本轮回炉队列');
      nextStudyItem();
    });

    // Spell mode
    document.getElementById('btnSpellCheck').addEventListener('click', checkSpelling);
    document.getElementById('spellInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (!session.answeredCurrent) checkSpelling();
        else nextStudyItem();
      }
    });
    document.getElementById('btnSpellSkip').addEventListener('click', () => {
      if (!session || session.answeredCurrent) return;
      const target = session.currentItem.word;
      document.getElementById('spellInput').disabled = true;
      document.getElementById('btnSpellCheck').disabled = true;
      document.getElementById('btnSpellSkip').classList.add('hidden');
      document.getElementById('swWord').classList.remove('hidden');
      document.getElementById('swIpa').classList.remove('hidden');
      const fb = document.getElementById('spellFeedback');
      fb.className = 'spell-feedback err';
      fb.classList.remove('hidden');
      fb.textContent = `正确答案：${target.word}`;
      recordAnswer('unknown');
      revealDetail(target, false);
    });

    document.getElementById('btnNextWord').addEventListener('click', nextStudyItem);

    document.getElementById('btnCloseComplete').addEventListener('click', () => {
      document.getElementById('completeModal').classList.add('hidden');
    });

    // Word list search & masks
    document.getElementById('searchInput').addEventListener('input', renderWordList);
    document.getElementById('btnClearSearch').addEventListener('click', () => {
      document.getElementById('searchInput').value = '';
      renderWordList();
    });
    document.getElementById('btnMaskZh').addEventListener('click', (e) => {
      maskZh = !maskZh;
      e.currentTarget.classList.toggle('active', maskZh);
      renderWordList();
    });
    document.getElementById('btnMaskFr').addEventListener('click', (e) => {
      maskFr = !maskFr;
      e.currentTarget.classList.toggle('active', maskFr);
      renderWordList();
    });

    // Calendar navigation
    document.getElementById('calPrev').addEventListener('click', () => {
      calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1);
      renderCalendar();
    renderSabrinaGallery();
    });
    document.getElementById('calNext').addEventListener('click', () => {
      calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1);
      renderCalendar();
    renderSabrinaGallery();
    });

    // Sabrina Theme Controls
    document.getElementById('btnSwapHeroBg').addEventListener('click', (e) => {
      e.stopPropagation();
      cycleHeroCover();
    });
    document.getElementById('btnAvatarCheer').addEventListener('click', () => {
      cycleHeroCover();
      speakFrench('Bon courage !', 0.92, 'bon_courage');
    });
    document.getElementById('btnToggleUnlockAll').addEventListener('click', () => {
      state.settings.previewAllGallery = !state.settings.previewAllGallery;
      saveState();
      renderSabrinaGallery();
      showToast(state.settings.previewAllGallery ? '已解锁全部 14 张图鉴预览 ✨' : '已恢复按学习进度解锁');
    });
    document.getElementById('btnCloseLightbox').addEventListener('click', () => {
      document.getElementById('lightboxModal').classList.add('hidden');
    });
    document.getElementById('lightboxModal').addEventListener('click', (e) => {
      if (e.target.id === 'lightboxModal') {
        document.getElementById('lightboxModal').classList.add('hidden');
      }
    });
    document.getElementById('btnSetAsHero').addEventListener('click', () => {
      if (!lightboxCardId) return;
      state.settings.heroCardId = lightboxCardId;
      state.settings.sabrinaMode = true;
      const toggle = document.getElementById('setSabrinaMode');
      if (toggle) toggle.checked = true;
      saveState();
      applySabrinaTheme();
      renderSabrinaGallery();
      document.getElementById('lightboxModal').classList.add('hidden');
      showToast('已设为首页专属封面 ✨');
    });

    // Settings
    const sNew = document.getElementById('setDailyNew');
    const sMode = document.getElementById('setDefaultMode');
    const sRate = document.getElementById('setSpeechRate');
    const sAuto = document.getElementById('setAutoSpeak');
    const sSab = document.getElementById('setSabrinaMode');

    sNew.value = String(state.settings.dailyNewGoal);
    sMode.value = state.settings.defaultMode;
    sRate.value = String(state.settings.speechRate);
    sAuto.checked = !!state.settings.autoSpeak;
    if (sSab) {
      sSab.checked = state.settings.sabrinaMode !== false;
      sSab.addEventListener('change', () => {
        state.settings.sabrinaMode = sSab.checked;
        saveState();
        applySabrinaTheme();
        showToast(sSab.checked ? '已开启 Sabrina 女神陪学 ✨' : '已切换至低调纯色专注模式');
      });
    }

    sNew.addEventListener('change', () => {
      state.settings.dailyNewGoal = Number(sNew.value);
      evaluateDailyCompletion();
      saveState();
      renderHome();
      showToast(`每日新学目标已设为 ${sNew.value} 词`);
    });
    sMode.addEventListener('change', () => {
      state.settings.defaultMode = sMode.value;
      selectedMode = sMode.value;
      saveState();
      renderHome();
      showToast('默认记忆模式已更新');
    });
    sRate.addEventListener('change', () => {
      state.settings.speechRate = Number(sRate.value);
      saveState();
      showToast('朗读语速已更新');
    });
    sAuto.addEventListener('change', () => {
      state.settings.autoSpeak = sAuto.checked;
      saveState();
    });

    // Add Custom Word Modal
    document.getElementById('btnOpenAddModal').addEventListener('click', () => {
      document.getElementById('addWordModal').classList.remove('hidden');
    });
    document.getElementById('btnCloseAddModal').addEventListener('click', () => {
      document.getElementById('addWordModal').classList.add('hidden');
    });
    document.getElementById('addWordForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fr = document.getElementById('addFr').value.trim();
      const zh = document.getElementById('addZh').value.trim();
      if (!fr || !zh) return;
      const newWord = {
        id: 'custom_' + Date.now(),
        unit: Number(document.getElementById('addUnit').value),
        word: fr,
        pos: document.getElementById('addPos').value.trim() || 'n.',
        ipa: document.getElementById('addIpa').value.trim(),
        meaning: zh,
        example: document.getElementById('addEx').value.trim(),
        exampleZh: '',
        tip: document.getElementById('addTip').value.trim(),
        src: '自添'
      };
      state.customWords.push(newWord);
      saveState();
      e.target.reset();
      document.getElementById('addWordModal').classList.add('hidden');
      renderWordList();
      renderHome();
      showToast(`已添加到 Leçon ${newWord.unit} 词库！`);
    });

    // Export / Import / Reset
    document.getElementById('btnExportData').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `法语速记备份_${todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('备份文件已下载');
    });

    document.getElementById('btnImportData').addEventListener('click', () => {
      document.getElementById('importFileInput').click();
    });

    document.getElementById('importFileInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (!imported || typeof imported !== 'object' || !imported.progress) {
            throw new Error('invalid');
          }
          state = {
            settings: { ...createDefaultState().settings, ...(imported.settings || {}) },
            progress: imported.progress || {},
            dailyLogs: imported.dailyLogs || {},
            customWords: imported.customWords || []
          };
          saveState();
          renderHome();
          renderWordList();
          renderStats();
          showToast('学习进度已成功恢复！');
        } catch (err) {
          showToast('备份文件格式不正确');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnResetProgress').addEventListener('click', () => {
      if (!confirm('确定清空全部学习进度与打卡记录吗？（自添生词也会清空，建议先导出备份）')) return;
      state = createDefaultState();
      saveState();
      renderHome();
      renderWordList();
      renderStats();
      showToast('已重置全部学习数据');
    });
  }

  // ==================== INIT ====================
  function init() {
    mountAccentBar('accentBar', 'spellInput');
    mountAccentBar('addAccentBar', 'addFr');
    bindEvents();
    renderFilterBar();
    renderHome();

    // Register Service Worker for offline PWA
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
