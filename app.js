// DAILY · Minimalist Mobile PWA
// 100% JSON backup compatible with Desktop DAILY v2.0.0 ({ state, settings })

(() => {
  'use strict';

  const STORAGE_KEYS = {
    state: 'daily_mobile_state_v1',
    settings: 'daily_mobile_settings_v1',
    demoMode: 'daily_mobile_demo_mode_v1'
  };

  const THEME_COLORS = {
    frost: '#F6F4F0',
    obsidian: '#0B0B0E'
  };

  // === DATE UTILITIES ===
  function formatDateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getTodayKey() {
    return formatDateKey(new Date());
  }

  function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateKey(d);
  }

  function getDateDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return formatDateKey(d);
  }

  function diffDays(fromStr, toStr) {
    if (!fromStr) return 99;
    const a = new Date(`${fromStr}T00:00:00`);
    const b = new Date(`${toStr}T00:00:00`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
    return Math.max(0, Math.round((b - a) / 86400000));
  }

  function getEditorialDateParts() {
    const now = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayNum = now.getDate();
    const mod10 = dayNum % 10;
    const mod100 = dayNum % 100;
    let suffix = 'th';
    if (mod10 === 1 && mod100 !== 11) suffix = 'st';
    else if (mod10 === 2 && mod100 !== 12) suffix = 'nd';
    else if (mod10 === 3 && mod100 !== 13) suffix = 'rd';
    return { weekday: days[now.getDay()], day: `${dayNum}${suffix}` };
  }

  function getCurrentWeekDates() {
    const now = new Date();
    const day = now.getDay();
    const diffToMon = (day + 6) % 7;
    const mon = new Date(now);
    mon.setDate(now.getDate() - diffToMon);
    const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const result = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      result.push({
        key: formatDateKey(d),
        label: labels[i],
        short: `${d.getMonth() + 1}/${d.getDate()}`
      });
    }
    return result;
  }

  function getLast28DaysMatrix() {
    const week = getCurrentWeekDates();
    const thisMon = new Date(`${week[0].key}T00:00:00`);
    const startMon = new Date(thisMon);
    startMon.setDate(thisMon.getDate() - 21);
    const cells = [];
    for (let i = 0; i < 28; i++) {
      const d = new Date(startMon);
      d.setDate(startMon.getDate() + i);
      cells.push({
        key: formatDateKey(d),
        short: `${d.getMonth() + 1}/${d.getDate()}`
      });
    }
    return cells;
  }

  // === URL & REWARD HELPERS ===
  function isCustomScheme(url) {
    return /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(url) && !/^https?:\/\//i.test(url);
  }

  function normalizeUrl(raw) {
    const u = (raw || '').trim();
    if (!u) return '';
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(u)) return u;
    return `https://${u}`;
  }

  function formatRewardNum(n) {
    const val = Math.round((Number(n) || 0) * 1000) / 1000;
    return String(val);
  }

  // === DEFAULT & DEMO DATA ===
  function createDefaultState() {
    const today = getTodayKey();
    return {
      lastDate: today,
      streak: 0,
      lastStreakDate: '',
      history: {},
      sites: [
        {
          id: 'site_workbuddy',
          name: 'WorkBuddy',
          url: 'workbuddy://',
          note: '每日签到领额度',
          checkedToday: false,
          checkedDates: [],
          trackKeepAlive: false,
          keepAliveDays: 3,
          lastUsedAt: today,
          rewardPerCheck: 0,
          totalReward: 0
        },
        {
          id: 'site_voice',
          name: '云端配音工坊',
          url: 'https://example.com',
          note: '编辑替换为你的常用站点',
          checkedToday: false,
          checkedDates: [],
          trackKeepAlive: false,
          keepAliveDays: 5,
          lastUsedAt: today,
          rewardPerCheck: 100,
          totalReward: 0
        },
        {
          id: 'site_relay',
          name: 'API 中转站 A',
          url: 'https://example.com',
          note: '每日签到领额度',
          checkedToday: false,
          checkedDates: [],
          trackKeepAlive: false,
          keepAliveDays: 3,
          lastUsedAt: today,
          rewardPerCheck: 0.5,
          totalReward: 3.5
        },
        {
          id: 'site_cosmos',
          name: 'Cosmos 灵感库',
          url: 'https://www.cosmos.so',
          note: '每日审美充能',
          checkedToday: false,
          checkedDates: [],
          trackKeepAlive: false,
          keepAliveDays: 7,
          lastUsedAt: today,
          rewardPerCheck: 0,
          totalReward: 0
        }
      ]
    };
  }

  function createDemoState() {
    const today = getTodayKey();
    const history = {};
    const pattern = [4, 4, 3, 4, 2, 4, 4, 4, 1, 4, 4, 3, 4, 4, 2, 4, 4, 4, 3, 4, 4, 4, 2, 4, 4, 3, 4];
    for (let i = 1; i <= pattern.length; i++) {
      history[getDateDaysAgo(i)] = { done: pattern[i - 1], total: 4 };
    }
    history[today] = { done: 2, total: 4 };

    return {
      lastDate: today,
      streak: 14,
      lastStreakDate: today,
      history,
      sites: [
        {
          id: 'demo_1',
          name: 'WorkBuddy',
          url: 'workbuddy://',
          note: '一键唤起客户端签到',
          checkedToday: true,
          lastCheckedAt: today,
          checkedDates: [getDateDaysAgo(3), getDateDaysAgo(2), getDateDaysAgo(1), today],
          trackKeepAlive: false,
          keepAliveDays: 3,
          lastUsedAt: today,
          rewardPerCheck: 20,
          totalReward: 280
        },
        {
          id: 'demo_2',
          name: '云端配音工坊',
          url: 'https://example.com',
          note: '领每日配音字符',
          checkedToday: false,
          checkedDates: [getDateDaysAgo(2), getDateDaysAgo(1)],
          trackKeepAlive: false,
          keepAliveDays: 5,
          lastUsedAt: today,
          rewardPerCheck: 100,
          totalReward: 1200
        },
        {
          id: 'demo_3',
          name: '主力节点 · Relay',
          url: 'https://example.com',
          note: '领每日免费额度',
          checkedToday: false,
          checkedDates: [getDateDaysAgo(4), getDateDaysAgo(1)],
          trackKeepAlive: false,
          keepAliveDays: 3,
          lastUsedAt: today,
          rewardPerCheck: 1,
          totalReward: 14
        },
        {
          id: 'demo_4',
          name: 'Cosmos 灵感库',
          url: 'https://www.cosmos.so',
          note: '每日审美充能',
          checkedToday: true,
          lastCheckedAt: today,
          checkedDates: [getDateDaysAgo(5), getDateDaysAgo(3), getDateDaysAgo(1), today],
          trackKeepAlive: false,
          keepAliveDays: 7,
          lastUsedAt: today,
          rewardPerCheck: 0,
          totalReward: 0
        }
      ]
    };
  }

  // === APPLICATION STATE ===
  let settings = {
    theme: 'frost', // 'frost' | 'obsidian'
    viewMode: 'deck', // 'deck' | 'list'
    privacyMask: false,
    autoCheckOnClose: true,
    posYPercent: 50,
    hiddenDomains: []
  };

  let realState = null;
  let demoState = null;
  let isDemoMode = false;
  let justCheckedId = null;
  let activeSheet = null; // null | { type: 'site' | 'add' | 'edit' | 'heatmap' | 'settings', siteId?: string }
  let pendingDeleteSiteId = null;
  let toastTimer = null;

  // === DOM REFS ===
  const deviceStage = document.getElementById('deviceStage');
  const appRoot = document.getElementById('appRoot');
  const metaThemeColor = document.getElementById('metaThemeColor');
  const demoBadge = document.getElementById('demoBadge');
  const privacyBadge = document.getElementById('privacyBadge');
  const dateWeekday = document.getElementById('dateWeekday');
  const dateDay = document.getElementById('dateDay');
  const btnViewMode = document.getElementById('btnViewMode');
  const btnPrivacy = document.getElementById('btnPrivacy');
  const btnTheme = document.getElementById('btnTheme');
  const btnSettings = document.getElementById('btnSettings');
  const streakText = document.getElementById('streakText');
  const countText = document.getElementById('countText');
  const progressFill = document.getElementById('progressFill');
  const cardsViewport = document.getElementById('cardsViewport');
  const btnAddSite = document.getElementById('btnAddSite');
  const btnNextUnchecked = document.getElementById('btnNextUnchecked');
  const weekStrip = document.getElementById('weekStrip');
  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const bottomSheet = document.getElementById('bottomSheet');
  const sheetHandleZone = document.getElementById('sheetHandleZone');
  const sheetBody = document.getElementById('sheetBody');
  const toastEl = document.getElementById('toast');
  const iosHapticLabel = document.getElementById('iosHapticLabel');
  const importFileInput = document.getElementById('importFileInput');

  function getActiveState() {
    return isDemoMode ? demoState : realState;
  }

  // === DUAL-PLATFORM HAPTIC FEEDBACK (Android Vibration + iOS 17.4/18+ Native Switch Taptic) ===
  function triggerHaptic(type = 'light') {
    try {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

      if (!isIOS && typeof navigator.vibrate === 'function') {
        const patterns = {
          light: 10,
          threshold: 8,
          medium: 16,
          success: [14, 48, 22]
        };
        navigator.vibrate(patterns[type] || 10);
        return;
      }

      // iOS 17.4+/18+ Safari native Taptic Engine via hidden <input type="checkbox" switch>
      if (iosHapticLabel) {
        iosHapticLabel.click();
        if (type === 'success') {
          setTimeout(() => {
            try { iosHapticLabel.click(); } catch {}
          }, 95);
        }
      }
    } catch {
      // Graceful silent degradation on unsupported browsers
    }
  }

  // === TOAST ===
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2000);
  }

  // === STORAGE & MIDNIGHT ROLLOVER ===
  function syncHistoryForToday(targetState) {
    if (!targetState) return;
    const today = getTodayKey();
    if (!targetState.history || typeof targetState.history !== 'object') {
      targetState.history = {};
    }
    const sites = targetState.sites || [];
    const doneCount = sites.filter((s) => s.checkedToday).length;
    targetState.history[today] = { done: doneCount, total: sites.length };
  }

  function applyMidnightRollover(targetState) {
    if (!targetState || !Array.isArray(targetState.sites)) return false;
    const today = getTodayKey();
    let changed = false;

    if (targetState.lastDate !== today) {
      targetState.sites.forEach((s) => {
        s.checkedToday = false;
      });
      targetState.lastDate = today;
      if (
        targetState.lastStreakDate &&
        targetState.lastStreakDate !== getYesterdayKey() &&
        targetState.lastStreakDate !== today
      ) {
        targetState.streak = 0;
      }
      changed = true;
    }

    if (!targetState.history || typeof targetState.history !== 'object') {
      targetState.history = {};
      changed = true;
    }
    return changed;
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {}
  }

  function saveState() {
    const st = getActiveState();
    syncHistoryForToday(st);
    if (!isDemoMode) {
      try {
        localStorage.setItem(STORAGE_KEYS.state, JSON.stringify(realState));
      } catch {}
    }
  }

  function loadData() {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEYS.settings);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed && typeof parsed === 'object') {
          settings = { ...settings, ...parsed };
        }
      }
    } catch {}

    try {
      const savedDemo = localStorage.getItem(STORAGE_KEYS.demoMode);
      isDemoMode = savedDemo === 'true';
    } catch {
      isDemoMode = false;
    }

    try {
      const savedState = localStorage.getItem(STORAGE_KEYS.state);
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed && Array.isArray(parsed.sites)) {
          realState = parsed;
        }
      }
    } catch {}

    if (!realState || !Array.isArray(realState.sites)) {
      realState = createDefaultState();
    }
    demoState = createDemoState();

    applyMidnightRollover(realState);
    syncHistoryForToday(realState);
    saveState();
  }

  // === CHECK-IN & STREAK LOGIC ===
  function updateStreak(targetState) {
    const today = getTodayKey();
    if (targetState.lastStreakDate !== today) {
      targetState.streak = targetState.lastStreakDate === getYesterdayKey()
        ? (targetState.streak || 0) + 1
        : 1;
      targetState.lastStreakDate = today;
    }
  }

  function setSiteChecked(site, checked) {
    const st = getActiveState();
    const today = getTodayKey();
    const prevChecked = Boolean(site.checkedToday);
    const wasAllDone = (st.sites || []).length > 0 && st.sites.every((s) => s.checkedToday);

    site.checkedToday = checked;
    if (!Array.isArray(site.checkedDates)) site.checkedDates = [];
    const reward = Number(site.rewardPerCheck) || 0;

    if (checked) {
      justCheckedId = site.id;
      setTimeout(() => {
        if (justCheckedId === site.id) justCheckedId = null;
      }, 480);

      site.lastCheckedAt = today;
      if (!prevChecked && reward > 0) {
        site.totalReward = Math.round(((Number(site.totalReward) || 0) + reward) * 1000) / 1000;
      }
      if (!site.checkedDates.includes(today)) {
        site.checkedDates.push(today);
        if (site.checkedDates.length > 60) {
          site.checkedDates = site.checkedDates.slice(-60);
        }
      }
      updateStreak(st);

      const nowAllDone = (st.sites || []).length > 0 && st.sites.every((s) => s.checkedToday);
      if (!wasAllDone && nowAllDone) {
        triggerHaptic('success');
        showToast('今日已全部签完');
      } else {
        triggerHaptic('medium');
      }
    } else {
      if (prevChecked && reward > 0) {
        site.totalReward = Math.max(0, Math.round(((Number(site.totalReward) || 0) - reward) * 1000) / 1000);
      }
      site.checkedDates = site.checkedDates.filter((d) => d !== today);
      triggerHaptic('light');
    }

    saveState();
  }

  function getHeatLevel(dateKey) {
    const st = getActiveState();
    const rec = st?.history?.[dateKey];
    if (!rec || !rec.done || !rec.total) return 0;
    const ratio = rec.done / rec.total;
    if (ratio >= 1) return 3;
    if (ratio >= 0.5) return 2;
    return 1;
  }


  // === SWIPE-LEFT DAMPED CHECK-IN ===
  function attachSwipeGesture(wrapperEl, cardEl, revealTextEl, site) {
    const THRESHOLD = 72;
    let startX = 0;
    let startY = 0;
    let currentOffset = 0;
    let pointerId = null;
    let directionLocked = null; // null | 'horizontal' | 'vertical'
    let crossedThreshold = false;
    let didSwipe = false;

    const resetPosition = () => {
      wrapperEl.classList.remove('swiping', 'swipe-ready');
      cardEl.style.transform = '';
      currentOffset = 0;
      directionLocked = null;
      crossedThreshold = false;
      pointerId = null;
    };

    cardEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('.thumb-check-btn')) return;

      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      currentOffset = 0;
      directionLocked = null;
      crossedThreshold = false;
      didSwipe = false;
    });

    cardEl.addEventListener('pointermove', (e) => {
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!directionLocked) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.15 && dx < 0) {
          directionLocked = 'horizontal';
          didSwipe = true;
          wrapperEl.classList.add('swiping');
          try { cardEl.setPointerCapture(e.pointerId); } catch {}
        } else {
          directionLocked = 'vertical';
          pointerId = null;
          return;
        }
      }

      if (directionLocked !== 'horizontal') return;
      e.preventDefault();

      // Rubber-band damping past threshold for tactile resistance
      const rawLeft = Math.min(0, dx);
      let damped = rawLeft;
      if (Math.abs(rawLeft) > THRESHOLD) {
        const extra = Math.abs(rawLeft) - THRESHOLD;
        damped = -(THRESHOLD + Math.round(extra * 0.34));
      }
      currentOffset = Math.round(Math.max(-132, damped));
      cardEl.style.transform = `translate3d(${currentOffset}px, 0px, 0px)`;

      const readyNow = Math.abs(currentOffset) >= THRESHOLD;
      if (readyNow !== crossedThreshold) {
        crossedThreshold = readyNow;
        wrapperEl.classList.toggle('swipe-ready', readyNow);
        if (readyNow) {
          triggerHaptic('threshold');
          revealTextEl.textContent = site.checkedToday ? '松手取消' : '松手打卡';
        } else {
          revealTextEl.textContent = site.checkedToday ? '左滑取消' : '左滑打卡';
        }
      }
    });

    const finishSwipe = (e) => {
      if (pointerId !== e.pointerId) return;
      const wasReady = crossedThreshold;
      try { cardEl.releasePointerCapture(e.pointerId); } catch {}

      if (directionLocked === 'horizontal') {
        resetPosition();
        if (wasReady) {
          setSiteChecked(site, !site.checkedToday);
          render();
        }
        // Prevent synthetic click right after a horizontal drag
        setTimeout(() => { didSwipe = false; }, 120);
      } else {
        pointerId = null;
      }
    };

    cardEl.addEventListener('pointerup', finishSwipe);
    cardEl.addEventListener('pointercancel', () => {
      if (pointerId !== null) resetPosition();
      didSwipe = false;
    });

    cardEl.addEventListener('click', (e) => {
      if (didSwipe) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.target.closest('.thumb-check-btn')) return;
      triggerHaptic('light');
      openSheet({ type: 'site', siteId: site.id });
    });
  }

  // === MAIN RENDER ===
  function renderHeaderIcons() {
    const isDeck = settings.viewMode !== 'list';
    btnViewMode.classList.toggle('active', isDeck);
    btnViewMode.innerHTML = isDeck
      ? '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="6" rx="2"/><path d="M5.5 14h13a1.5 1.5 0 0 1 1.5 1.5v1A1.5 1.5 0 0 1 18.5 18h-13A1.5 1.5 0 0 1 4 16.5v-1A1.5 1.5 0 0 1 5.5 14Z"/></svg>'
      : '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="5" y1="7" x2="19" y2="7"/><line x1="5" y1="12" x2="19" y2="12"/><line x1="5" y1="17" x2="19" y2="17"/></svg>';

    btnPrivacy.classList.toggle('active', Boolean(settings.privacyMask));

    btnTheme.innerHTML = settings.theme === 'obsidian'
      ? '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/></svg>'
      : '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    btnSettings.classList.toggle('active', activeSheet?.type === 'settings');
  }

  function renderWeekStrip() {
    const today = getTodayKey();
    weekStrip.innerHTML = '';
    getCurrentWeekDates().forEach((d) => {
      const wrap = document.createElement('div');
      wrap.className = `week-cell-wrap${d.key === today ? ' today' : ''}`;

      const lv = getHeatLevel(d.key);
      const cell = document.createElement('div');
      cell.className = `heat-cell${lv ? ` lv${lv}` : ''}`;

      const lbl = document.createElement('span');
      lbl.className = 'week-label';
      lbl.textContent = d.label;

      wrap.appendChild(cell);
      wrap.appendChild(lbl);
      weekStrip.appendChild(wrap);
    });
  }

  function syncActiveCardClass() {
    const activeId = activeSheet && activeSheet.type === 'site' ? activeSheet.siteId : null;
    cardsViewport.querySelectorAll('.deck-card, .list-card').forEach((el) => {
      el.classList.toggle('active', Boolean(activeId && el.dataset.siteId === activeId));
    });
  }

  function renderCards() {
    const st = getActiveState();
    const sites = st.sites || [];
    const isDeck = settings.viewMode !== 'list';

    cardsViewport.innerHTML = '';

    if (sites.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = '<p>还没有打卡项目<br/>点击下方「+ 添加站点 / App」或在设置中导入电脑版备份</p>';
      cardsViewport.appendChild(empty);
      return;
    }

    const container = document.createElement('div');
    container.className = isDeck ? 'deck-stack' : 'site-list';

    const sorted = sites.slice().sort((a, b) => Number(a.checkedToday) - Number(b.checkedToday));
    const activeId = activeSheet && activeSheet.type === 'site' ? activeSheet.siteId : null;

    sorted.forEach((site, idx) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'swipe-item';
      wrapper.style.zIndex = String(idx + 1);

      // Left-swipe reveal layer
      const reveal = document.createElement('div');
      reveal.className = 'swipe-reveal';
      const revealIcon = document.createElement('span');
      revealIcon.textContent = site.checkedToday ? '↺' : '✓';
      const revealText = document.createElement('span');
      revealText.textContent = site.checkedToday ? '左滑取消' : '左滑打卡';
      reveal.appendChild(revealIcon);
      reveal.appendChild(revealText);

      // Card surface
      const card = document.createElement('div');
      card.className = `${isDeck ? 'deck-card' : 'list-card'}${site.checkedToday ? ' checked' : ''}${activeId === site.id ? ' active' : ''}`;
      card.dataset.siteId = site.id;

      const main = document.createElement('div');
      main.className = 'card-main';

      const topLine = document.createElement('div');
      topLine.className = 'card-top-line';

      if (isDeck) {
        const num = document.createElement('span');
        num.className = 'card-num';
        num.textContent = String(idx + 1).padStart(2, '0');
        topLine.appendChild(num);
      }

      const name = document.createElement('span');
      name.className = 'card-name';
      name.textContent = site.name;
      topLine.appendChild(name);

      if (Number(site.totalReward) > 0) {
        const chip = document.createElement('span');
        chip.className = 'reward-chip';
        chip.textContent = `+${formatRewardNum(site.totalReward)}`;
        topLine.appendChild(chip);
      }

      const subLine = document.createElement('div');
      subLine.className = 'card-sub-line';

      const note = document.createElement('span');
      note.className = 'card-note';
      if (site.checkedToday) {
        note.textContent = '今日已签 ✓';
      } else if (site.note && !settings.privacyMask) {
        note.textContent = site.note;
      } else if (normalizeUrl(site.url)) {
        note.textContent = isCustomScheme(normalizeUrl(site.url)) ? '点击唤起客户端' : '点卡片操作 · 左滑或点右侧打卡';
      } else {
        note.textContent = '纯手动打卡项';
      }
      subLine.appendChild(note);

      main.appendChild(topLine);
      main.appendChild(subLine);

      // Right-side thumb check button
      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'thumb-check-btn';
      checkBtn.setAttribute('aria-label', site.checkedToday ? `取消 ${site.name} 今日打卡` : `标记 ${site.name} 今日已签`);

      const ring = document.createElement('span');
      ring.className = `check-ring${justCheckedId === site.id ? ' rippling' : ''}`;
      ring.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      checkBtn.appendChild(ring);

      checkBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setSiteChecked(site, !site.checkedToday);
        render();
      });

      card.appendChild(main);
      card.appendChild(checkBtn);

      wrapper.appendChild(reveal);
      wrapper.appendChild(card);

      attachSwipeGesture(wrapper, card, revealText, site);
      container.appendChild(wrapper);
    });

    cardsViewport.appendChild(container);
  }

  function render() {
    const st = getActiveState();
    const sites = st.sites || [];
    const total = sites.length;
    const done = sites.filter((s) => s.checkedToday).length;
    const allDone = total > 0 && done === total;

    // Theme & dynamic theme-color
    const theme = settings.theme === 'obsidian' ? 'obsidian' : 'frost';
    deviceStage.setAttribute('data-theme', theme);
    appRoot.setAttribute('data-theme', theme);
    appRoot.setAttribute('data-all-done', String(allDone));
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', THEME_COLORS[theme]);
    }

    // Editorial Date & Badges
    const { weekday, day } = getEditorialDateParts();
    dateWeekday.textContent = weekday;
    dateDay.textContent = day;
    demoBadge.classList.toggle('hidden', !isDemoMode);
    privacyBadge.classList.toggle('hidden', !settings.privacyMask);

    // Progress
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    streakText.innerHTML = `<span>连签 ${st.streak || 0} 天</span>${allDone ? '<span class="all-done-tag">今日已清空</span>' : ''}`;
    countText.innerHTML = `<strong>${done}</strong> / ${total}`;
    progressFill.style.width = `${pct}%`;

    // Next unchecked CTA button state
    const hasNextWeb = sites.some((s) => !s.checkedToday && normalizeUrl(s.url));
    btnNextUnchecked.disabled = !hasNextWeb;

    renderHeaderIcons();
    renderCards();
    renderWeekStrip();

    if (activeSheet) {
      renderSheetContent();
    }
  }

  // === BOTTOM SHEET CONTROLLER ===
  function openSheet(config) {
    activeSheet = config;
    pendingDeleteSiteId = null;
    renderSheetContent();
    sheetBackdrop.classList.add('open');
    sheetBackdrop.setAttribute('aria-hidden', 'false');
    bottomSheet.classList.add('open');
    bottomSheet.setAttribute('aria-hidden', 'false');
    bottomSheet.style.transform = '';
    syncActiveCardClass();
    renderHeaderIcons();
  }

  function closeSheet() {
    activeSheet = null;
    pendingDeleteSiteId = null;
    sheetBackdrop.classList.remove('open');
    sheetBackdrop.setAttribute('aria-hidden', 'true');
    bottomSheet.classList.remove('open', 'dragging');
    bottomSheet.setAttribute('aria-hidden', 'true');
    bottomSheet.style.transform = '';
    syncActiveCardClass();
    renderHeaderIcons();
  }

  // Pull down handle to dismiss Bottom Sheet
  (() => {
    let startY = 0;
    let dragY = 0;
    let dragging = false;

    sheetHandleZone.addEventListener('pointerdown', (e) => {
      if (!activeSheet) return;
      dragging = true;
      startY = e.clientY;
      dragY = 0;
      bottomSheet.classList.add('dragging');
      try { sheetHandleZone.setPointerCapture(e.pointerId); } catch {}
    });

    sheetHandleZone.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      dragY = Math.max(0, Math.round(e.clientY - startY));
      bottomSheet.style.transform = `translate3d(0px, ${dragY}px, 0px)`;
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      bottomSheet.classList.remove('dragging');
      try { sheetHandleZone.releasePointerCapture(e.pointerId); } catch {}
      if (dragY > 86) {
        triggerHaptic('light');
        closeSheet();
      } else {
        bottomSheet.style.transform = '';
      }
    };

    sheetHandleZone.addEventListener('pointerup', endDrag);
    sheetHandleZone.addEventListener('pointercancel', endDrag);
  })();

  function renderSheetContent() {
    if (!activeSheet) return;
    sheetBody.innerHTML = '';

    if (activeSheet.type === 'site') {
      renderSiteActionSheet(activeSheet.siteId);
    } else if (activeSheet.type === 'add' || activeSheet.type === 'edit') {
      renderSiteFormSheet(activeSheet.type === 'edit' ? activeSheet.siteId : null);
    } else if (activeSheet.type === 'heatmap') {
      renderHeatmapSheet();
    } else if (activeSheet.type === 'settings') {
      renderSettingsSheet();
    }
  }

  function renderSiteActionSheet(siteId) {
    const st = getActiveState();
    const site = (st.sites || []).find((s) => s.id === siteId);
    if (!site) {
      closeSheet();
      return;
    }

    const today = getTodayKey();
    const normalizedUrl = normalizeUrl(site.url);
    const isApp = isCustomScheme(normalizedUrl);

    // Header
    const head = document.createElement('div');
    head.className = 'sheet-head';

    const titleWrap = document.createElement('div');
    const titleEl = document.createElement('div');
    titleEl.className = 'sheet-title';
    titleEl.textContent = site.name;
    titleWrap.appendChild(titleEl);

    if (site.note && !settings.privacyMask) {
      const subEl = document.createElement('div');
      subEl.className = 'sheet-subtitle';
      subEl.textContent = site.note;
      titleWrap.appendChild(subEl);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sheet-close-btn';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', '关闭');
    closeBtn.addEventListener('click', closeSheet);

    head.appendChild(titleWrap);
    head.appendChild(closeBtn);
    sheetBody.appendChild(head);

    // Meta pills (reward + last check-in)
    const metaRow = document.createElement('div');
    metaRow.className = 'sheet-meta-row';

    const totalRew = Number(site.totalReward) || 0;
    const perRew = Number(site.rewardPerCheck) || 0;
    if (totalRew > 0 || perRew > 0) {
      const rewChip = document.createElement('span');
      rewChip.className = 'reward-chip';
      rewChip.textContent = perRew > 0
        ? `累计 +${formatRewardNum(totalRew)}（每次 +${formatRewardNum(perRew)}）`
        : `累计 +${formatRewardNum(totalRew)}`;
      metaRow.appendChild(rewChip);
    }

    if (site.lastCheckedAt) {
      const lastPill = document.createElement('span');
      lastPill.className = 'idle-pill';
      const checkGap = diffDays(site.lastCheckedAt, today);
      lastPill.textContent = checkGap === 0 ? '今日已签到' : `上次签到：${checkGap} 天前`;
      metaRow.appendChild(lastPill);
    }

    if (metaRow.childNodes.length > 0) {
      sheetBody.appendChild(metaRow);
    }

    // Per-site 7-day check-in strip
    const subWeek = document.createElement('div');
    subWeek.className = 'sub-week';
    const siteDates = new Set(Array.isArray(site.checkedDates) ? site.checkedDates : []);
    if (site.checkedToday) siteDates.add(today);
    getCurrentWeekDates().forEach((d) => {
      const wrap = document.createElement('div');
      wrap.className = 'sub-day-wrap';
      const box = document.createElement('span');
      box.className = `sub-day-box${siteDates.has(d.key) ? ' hit' : ''}`;
      const lbl = document.createElement('span');
      lbl.className = 'sub-day-lbl';
      lbl.textContent = d.label;
      wrap.appendChild(box);
      wrap.appendChild(lbl);
      subWeek.appendChild(wrap);
    });
    sheetBody.appendChild(subWeek);

    const divider = document.createElement('div');
    divider.className = 'sheet-divider';
    sheetBody.appendChild(divider);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'sheet-actions';

    if (normalizedUrl) {
      const goLink = document.createElement('a');
      goLink.className = 'sheet-action primary';
      goLink.href = normalizedUrl;
      if (!isApp) {
        goLink.target = '_blank';
        goLink.rel = 'noopener noreferrer';
      }
      goLink.innerHTML = isApp
        ? '<span>唤起对应 App</span><span>↗</span>'
        : '<span>去签到</span><span>↗</span>';
      goLink.addEventListener('click', () => {
        triggerHaptic('light');
      });
      actions.appendChild(goLink);
    }

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = `sheet-action${!normalizedUrl ? ' primary' : ' accent'}`;
    toggleBtn.innerHTML = site.checkedToday
      ? '<span>取消今日已签</span><span>↺</span>'
      : '<span>标记今日已签</span><span>✓</span>';
    toggleBtn.addEventListener('click', () => {
      setSiteChecked(site, !site.checkedToday);
      closeSheet();
      render();
    });
    actions.appendChild(toggleBtn);


    const row = document.createElement('div');
    row.className = 'sheet-action-row';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'sheet-action';
    editBtn.innerHTML = '<span>编辑站点 / App</span><span>✎</span>';
    editBtn.addEventListener('click', () => {
      triggerHaptic('light');
      openSheet({ type: 'edit', siteId: site.id });
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'sheet-action danger';
    const isConfirming = pendingDeleteSiteId === site.id;
    delBtn.innerHTML = isConfirming
      ? '<span>确认删除？</span><span>×</span>'
      : '<span>删除</span><span>×</span>';
    delBtn.addEventListener('click', () => {
      if (pendingDeleteSiteId !== site.id) {
        pendingDeleteSiteId = site.id;
        triggerHaptic('light');
        renderSheetContent();
        return;
      }
      st.sites = st.sites.filter((s) => s.id !== site.id);
      saveState();
      triggerHaptic('medium');
      closeSheet();
      showToast('已删除站点');
      render();
    });

    row.appendChild(editBtn);
    row.appendChild(delBtn);
    actions.appendChild(row);
    sheetBody.appendChild(actions);
  }

  function renderSiteFormSheet(editSiteId) {
    const st = getActiveState();
    const existing = editSiteId ? (st.sites || []).find((s) => s.id === editSiteId) : null;

    const head = document.createElement('div');
    head.className = 'sheet-head';
    head.innerHTML = `
      <div>
        <div class="sheet-title">${existing ? '编辑站点 / App' : '添加站点 / App'}</div>
        <div class="sheet-subtitle">${existing ? '修改后自动保存，兼容电脑版备份格式' : '支持网页链接、Universal Links 或 App 协议'}</div>
      </div>
    `;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sheet-close-btn';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closeSheet);
    head.appendChild(closeBtn);
    sheetBody.appendChild(head);

    const form = document.createElement('form');
    form.className = 'form-stack';
    form.innerHTML = `
      <div class="field">
        <label for="fName">站点 / App 名称</label>
        <input type="text" id="fName" placeholder="如：小红书 / WorkBuddy / 支付宝" maxlength="32" required />
      </div>
      <div class="field">
        <label for="fUrl">网址或 App 协议（留空 = 纯手动打卡）</label>
        <input type="text" id="fUrl" placeholder="https://... 或 alipay:// / xhsdiscover://" inputmode="url" autocapitalize="off" autocorrect="off" />
      </div>
      <div class="field">
        <label for="fNote">小备注（可选）</label>
        <input type="text" id="fNote" placeholder="如：Google 登 · 领每日额度" maxlength="40" />
      </div>
      <div class="field-grid-2">
        <div class="field">
          <label for="fRewardPer">每次收益（+数值）</label>
          <input type="number" id="fRewardPer" placeholder="0" step="any" min="0" inputmode="decimal" />
        </div>
        <div class="field">
          <label for="fRewardTotal">当前累计收益</label>
          <input type="number" id="fRewardTotal" placeholder="0" step="any" min="0" inputmode="decimal" />
        </div>
      </div>
      <div class="sheet-action-row" style="margin-top:4px;">
        <button type="button" class="sheet-action" id="fCancel" style="justify-content:center;">取消</button>
        <button type="submit" class="sheet-action primary" style="justify-content:center;">保存</button>
      </div>
    `;

    const fName = form.querySelector('#fName');
    const fUrl = form.querySelector('#fUrl');
    const fNote = form.querySelector('#fNote');
    const fRewardPer = form.querySelector('#fRewardPer');
    const fRewardTotal = form.querySelector('#fRewardTotal');

    if (existing) {
      fName.value = existing.name || '';
      fUrl.value = existing.url || '';
      fNote.value = existing.note || '';
      fRewardPer.value = existing.rewardPerCheck ? String(existing.rewardPerCheck) : '';
      fRewardTotal.value = existing.totalReward ? String(existing.totalReward) : '';
    }

    form.querySelector('#fCancel').addEventListener('click', closeSheet);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = fName.value.trim();
      if (!name) {
        showToast('请填写名称');
        return;
      }

      const payload = {
        name,
        url: normalizeUrl(fUrl.value),
        note: fNote.value.trim(),
        rewardPerCheck: Math.max(0, Number(fRewardPer.value) || 0),
        totalReward: Math.max(0, Number(fRewardTotal.value) || 0),
        trackKeepAlive: false
      };

      if (existing) {
        Object.assign(existing, payload);
        showToast('已更新站点');
      } else {
        st.sites.push({
          id: `site_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          ...payload,
          checkedToday: false,
          checkedDates: [],
          keepAliveDays: 3,
          lastUsedAt: getTodayKey()
        });
        showToast('已添加站点');
      }

      saveState();
      triggerHaptic('medium');
      closeSheet();
      render();
    });

    sheetBody.appendChild(form);
  }

  function renderHeatmapSheet() {
    const st = getActiveState();
    const today = getTodayKey();
    const cells = getLast28DaysMatrix();
    const weekDays = getCurrentWeekDates();
    const activeWeekDays = weekDays.filter((d) => getHeatLevel(d.key) > 0).length;
    const weekPct = Math.round((activeWeekDays / 7) * 100);

    const head = document.createElement('div');
    head.className = 'sheet-head';
    head.innerHTML = `
      <div>
        <div class="sheet-title">近 4 周打卡热力图</div>
        <div class="sheet-subtitle">轻点日期格查看当日完成进度</div>
      </div>
    `;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sheet-close-btn';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closeSheet);
    head.appendChild(closeBtn);
    sheetBody.appendChild(head);

    const statsRow = document.createElement('div');
    statsRow.className = 'hm-stats-row';
    statsRow.innerHTML = `
      <div class="hm-rate">${weekPct}%<span>本周活跃</span></div>
      <span style="font-size:13px;color:var(--text-muted);font-variant-numeric:tabular-nums;">连签 ${st.streak || 0} 天</span>
    `;
    sheetBody.appendChild(statsRow);

    const weekdays = document.createElement('div');
    weekdays.className = 'hm-weekdays';
    weekdays.innerHTML = '<span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>';
    sheetBody.appendChild(weekdays);

    const grid = document.createElement('div');
    grid.className = 'hm-grid';

    const detailBar = document.createElement('div');
    detailBar.className = 'hm-detail-bar';
    const todayRec = st?.history?.[today];
    detailBar.textContent = todayRec
      ? `今日 · 已签 ${todayRec.done} / ${todayRec.total}`
      : '今日 · 尚未打卡';

    cells.forEach((c) => {
      const lv = getHeatLevel(c.key);
      const rec = st?.history?.[c.key];
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `heat-cell${lv ? ` lv${lv}` : ''}${c.key === today ? ' today' : ''}`;
      cell.setAttribute('aria-label', rec ? `${c.short} ${rec.done}/${rec.total}` : `${c.short} 未签到`);
      cell.addEventListener('click', () => {
        triggerHaptic('light');
        detailBar.textContent = rec
          ? `${c.short} · 已签 ${rec.done} / ${rec.total}`
          : `${c.short} · 未签到`;
      });
      grid.appendChild(cell);
    });

    sheetBody.appendChild(grid);
    sheetBody.appendChild(detailBar);

    const legend = document.createElement('div');
    legend.className = 'hm-legend';
    legend.innerHTML = '<span>少</span><i></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i><span>全签</span>';
    sheetBody.appendChild(legend);
  }

  function renderSettingsSheet() {
    const head = document.createElement('div');
    head.className = 'sheet-head';
    head.innerHTML = `
      <div>
        <div class="sheet-title">设置与备份</div>
        <div class="sheet-subtitle">与电脑版 DAILY v2.0.0 JSON 备份 100% 互通</div>
      </div>
    `;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sheet-close-btn';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closeSheet);
    head.appendChild(closeBtn);
    sheetBody.appendChild(head);

    // Demo mode switch
    const demoSwitch = document.createElement('label');
    demoSwitch.className = 'switch-row';
    demoSwitch.innerHTML = `
      <div class="switch-copy">
        <strong>演示模式（Demo）</strong>
        <small>展示 14 天连签与热力图示例，不影响你的真实数据</small>
      </div>
      <input type="checkbox" class="toggle-input" id="sDemoToggle" ${isDemoMode ? 'checked' : ''} />
    `;
    demoSwitch.querySelector('#sDemoToggle').addEventListener('change', (e) => {
      isDemoMode = e.target.checked;
      try { localStorage.setItem(STORAGE_KEYS.demoMode, String(isDemoMode)); } catch {}
      triggerHaptic('light');
      showToast(isDemoMode ? '已切换至演示数据' : '已切回你的真实数据');
      render();
    });
    sheetBody.appendChild(demoSwitch);

    const actions = document.createElement('div');
    actions.className = 'sheet-actions';

    // Export JSON
    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'sheet-action primary';
    exportBtn.innerHTML = '<span>导出 JSON 备份（兼容电脑版）</span><span>↓</span>';
    exportBtn.addEventListener('click', () => {
      syncHistoryForToday(realState);
      const payload = JSON.stringify({ state: realState, settings }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DAILY备份-${getTodayKey()}.json`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 1000);
      triggerHaptic('medium');
      showToast('已导出 JSON 备份');
    });

    // Import JSON
    const importBtn = document.createElement('button');
    importBtn.type = 'button';
    importBtn.className = 'sheet-action';
    importBtn.innerHTML = '<span>导入电脑版 / 手机版备份 (.json)</span><span>↑</span>';
    importBtn.addEventListener('click', () => {
      triggerHaptic('light');
      importFileInput.value = '';
      importFileInput.click();
    });

    // Reset today
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'sheet-action';
    resetBtn.innerHTML = '<span>重置今日打卡状态</span><span>↺</span>';
    resetBtn.addEventListener('click', () => {
      const st = getActiveState();
      st.sites.forEach((s) => setSiteChecked(s, false));
      saveState();
      closeSheet();
      showToast('已重置今日进度');
      render();
    });

    actions.appendChild(exportBtn);
    actions.appendChild(importBtn);
    actions.appendChild(resetBtn);
    sheetBody.appendChild(actions);

    const tip = document.createElement('div');
    tip.className = 'tip-note';
    tip.textContent = 'iPhone 最佳实践：在 Safari 中点击底部分享按钮 →「添加到主屏幕」，即可全屏离线秒开并享受原生触觉反馈。';
    sheetBody.appendChild(tip);
  }

  // === JSON IMPORT HANDLER (100% Desktop Compatible) ===
  importFileInput.addEventListener('change', () => {
    const file = importFileInput.files && importFileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const nextState = (parsed && parsed.state && Array.isArray(parsed.state.sites))
          ? parsed.state
          : (parsed && Array.isArray(parsed.sites) ? parsed : null);

        if (!nextState) {
          showToast('备份文件中未找到站点数据');
          return;
        }

        // Preserve every desktop field faithfully without loss
        realState = {
          ...nextState,
          history: (nextState.history && typeof nextState.history === 'object') ? nextState.history : {},
          sites: nextState.sites.map((s, idx) => ({
            ...s,
            id: s.id || `site_import_${Date.now()}_${idx}`,
            name: String(s.name || '未命名站点'),
            url: s.url || '',
            note: s.note || '',
            checkedToday: Boolean(s.checkedToday),
            trackKeepAlive: Boolean(s.trackKeepAlive),
            keepAliveDays: Number(s.keepAliveDays) || 3,
            lastUsedAt: s.lastUsedAt || getTodayKey()
          }))
        };

        if (parsed.settings && typeof parsed.settings === 'object') {
          settings = { ...settings, ...parsed.settings };
          saveSettings();
        }

        // Switch out of Demo mode so user immediately sees their imported data
        isDemoMode = false;
        try { localStorage.setItem(STORAGE_KEYS.demoMode, 'false'); } catch {}

        applyMidnightRollover(realState);
        saveState();
        triggerHaptic('success');
        closeSheet();
        showToast(`已无损导入 ${realState.sites.length} 个站点`);
        render();
      } catch {
        showToast('备份文件格式无法解析');
      }
    };
    reader.onerror = () => showToast('读取备份文件失败');
    reader.readAsText(file);
  });

  // === TOOLBAR & FOOTER EVENTS ===
  btnViewMode.addEventListener('click', () => {
    settings.viewMode = settings.viewMode === 'list' ? 'deck' : 'list';
    saveSettings();
    triggerHaptic('light');
    showToast(settings.viewMode === 'deck' ? '名片叠卡视图' : '极简列表视图');
    render();
  });

  btnPrivacy.addEventListener('click', () => {
    settings.privacyMask = !settings.privacyMask;
    saveSettings();
    triggerHaptic('light');
    showToast(settings.privacyMask ? '已隐藏私密备注' : '已显示完整备注');
    render();
  });

  btnTheme.addEventListener('click', () => {
    settings.theme = settings.theme === 'obsidian' ? 'frost' : 'obsidian';
    saveSettings();
    triggerHaptic('light');
    render();
  });

  btnSettings.addEventListener('click', () => {
    triggerHaptic('light');
    if (activeSheet?.type === 'settings') {
      closeSheet();
    } else {
      openSheet({ type: 'settings' });
    }
  });

  btnAddSite.addEventListener('click', () => {
    triggerHaptic('light');
    openSheet({ type: 'add' });
  });

  btnNextUnchecked.addEventListener('click', () => {
    const st = getActiveState();
    const nextSite = (st.sites || []).find((s) => !s.checkedToday && normalizeUrl(s.url));
    if (!nextSite) {
      showToast('没有待跳转的未签站点');
      return;
    }
    triggerHaptic('light');
    const url = normalizeUrl(nextSite.url);
    if (isCustomScheme(url)) {
      window.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    showToast(`正在打开「${nextSite.name}」`);
  });

  weekStrip.addEventListener('click', () => {
    triggerHaptic('light');
    openSheet({ type: 'heatmap' });
  });

  sheetBackdrop.addEventListener('click', closeSheet);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeSheet) {
      closeSheet();
    }
  });

  // Auto-check midnight rollover when returning to standalone PWA
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (applyMidnightRollover(realState)) {
        saveState();
        render();
      }
    }
  });

  setInterval(() => {
    if (applyMidnightRollover(realState)) {
      saveState();
      render();
    }
  }, 60000);

  // === SERVICE WORKER REGISTRATION ===
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // === BOOTSTRAP ===
  loadData();
  render();
})();
