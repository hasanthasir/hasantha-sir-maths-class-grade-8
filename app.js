/* =========================================================================
   ක්‍රීඩා තර්කනය: ලියාපදිංචිය, ප්‍රශ්න, ලකුණු, මට්ටම්
   ========================================================================= */

/* වැරදි පිළිතුරකට පසු පැහැදිලි කිරීම පෙන්වන්නද? (ඉඟි බොත්තම ඉවත් කර ඇත) */
const SHOW_EXPLANATION_ON_WRONG = true;

let player = null;   // { name, phone }
let gameState = newGameState();

function newGameState() {
    return {
        isAdventure: false, lessonId: '', modeLabel: '', questions: [], currentIndex: 0,
        score: 0, streak: 0, lives: 3, correctCount: 0, answeredCount: 0,
        answered: false, saved: false
    };
}

const SCREENS = ['screen-register', 'screen-home', 'screen-game', 'screen-result'];

function switchScreen(id) {
    SCREENS.forEach(s => document.getElementById(s).classList.add('hidden'));
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.classList.remove('animate-pop'); void el.offsetWidth; el.classList.add('animate-pop');
    window.scrollTo({ top: 0 });
}

/* ---------------------------------------------------------------------------
   ලියාපදිංචිය (සම්පූර්ණ නම + දුරකථන අංකය)
   --------------------------------------------------------------------------- */
function normalizePhone(raw) {
    let d = raw.replace(/[\s\-().]/g, '');
    if (d.startsWith('+')) d = d.slice(1);
    if (!/^\d+$/.test(d)) return null;
    if (d.length === 11 && d.startsWith('94')) d = d.slice(2);
    if (d.length === 10 && d.startsWith('0')) d = d.slice(1);
    if (d.length !== 9 || d[0] === '0') return null;
    return '0' + d;
}

function setFieldError(inputId, errorId, msg) {
    document.getElementById(errorId).textContent = msg || '';
    document.getElementById(inputId).classList.toggle('invalid', !!msg);
}

function submitRegistration() {
    const name = document.getElementById('reg-name').value.trim().replace(/\s+/g, ' ');
    const phoneRaw = document.getElementById('reg-phone').value.trim();
    let ok = true;

    const nameOk = /^[\p{L}\p{M}\u200c\u200d.'’\- ]+$/u.test(name);
    if (name.length < 3 || name.split(' ').length < 2 || !nameOk) {
        setFieldError('reg-name', 'reg-name-error', 'කරුණාකර සම්පූර්ණ නම ඇතුළත් කරන්න (අවම වචන දෙකක්).');
        ok = false;
    } else setFieldError('reg-name', 'reg-name-error', '');

    const phone = normalizePhone(phoneRaw);
    if (!phone) {
        setFieldError('reg-phone', 'reg-phone-error', 'වලංගු දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567).');
        ok = false;
    } else setFieldError('reg-phone', 'reg-phone-error', '');

    if (!ok) { AudioEngine.error(); return; }

    player = { name, phone };
    try { sessionStorage.setItem('sankhya_player', JSON.stringify(player)); } catch (e) {}
    AudioEngine.init();
    if (AudioEngine.musicEnabled) AudioEngine.startBgMusic();
    AudioEngine.click();
    enterHome();
}

/* පාඩම් Firestore වෙතින් (නැතහොත් built-in) පූරණය කිරීම */
let lessons = [];
const CARD_BG = ['from-emerald-500 to-teal-700 border-emerald-300/40', 'from-sky-500 to-blue-700 border-sky-300/40',
    'from-purple-500 to-indigo-700 border-purple-300/40', 'from-amber-500 to-orange-600 border-amber-200/50'];
const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

async function loadLessons() {
    try { const t = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 6000));
        lessons = (await Promise.race([DB.getLessons(), t])).filter(l => (l.questions || []).length); }
    catch (e) { console.error(e); lessons = []; }
    if (!lessons.length) lessons = BUILTIN_LESSONS;
}

function renderLessonCards() {
    document.getElementById('lesson-grid').innerHTML = lessons.map((l, i) => `
        <button onclick="startLevel('${l.id}')" class="game-btn bg-gradient-to-br ${CARD_BG[i % 4]} p-4 rounded-2xl border-2 flex flex-col justify-between text-left">
            <div>
                <div class="flex items-center justify-between mb-2"><span class="bg-black/25 text-xs font-bold px-2.5 py-0.5 rounded-full">පාඩම ${i + 1}</span><span class="text-2xl">${l.icon || '📘'}</span></div>
                <h3 class="font-bold text-base sm:text-lg text-white mb-1">${l.title}</h3>
                <p class="text-xs text-white/80">${l.desc || ''}</p>
            </div>
            <div class="mt-3 text-xs font-bold text-amber-200">ආරම්භ කරන්න ➔</div>
        </button>`).join('');
}

async function enterHome() {
    document.getElementById('home-player-name').textContent = player.name;
    document.getElementById('hud-stats').classList.add('hidden');
    switchScreen('screen-home');
    await loadLessons();
    renderLessonCards();
}

function changePlayer() {
    AudioEngine.click();
    player = null;
    try { sessionStorage.removeItem('sankhya_player'); } catch (e) {}
    document.getElementById('reg-name').value = '';
    document.getElementById('reg-phone').value = '';
    document.getElementById('hud-stats').classList.add('hidden');
    switchScreen('screen-register');
}

function goHome() {
    AudioEngine.click();
    const inGame = !document.getElementById('screen-game').classList.contains('hidden');
    if (inGame && gameState.answeredCount > 0) recordResult('quit');
    if (!player) {
        document.getElementById('hud-stats').classList.add('hidden');
        switchScreen('screen-register');
        return;
    }
    enterHome();
}

/* ---------------------------------------------------------------------------
   ලකුණු මට්ටම් (Levels) - HUD සහ ලැයිස්තුව
   --------------------------------------------------------------------------- */
function renderRankLegend() {
    document.getElementById('rank-legend').innerHTML = RANKS.map(r => `
        <span class="px-2.5 py-1 rounded-full bg-black/25 border border-white/15" style="color:${r.color}">
            ${r.icon} මට්ටම ${r.level}: ${r.name} <span class="math-font opacity-80">(${r.min}+)</span>
        </span>`).join('');
}

function updateHUD() {
    const s = gameState.score;
    document.getElementById('score-display').textContent = s;
    document.getElementById('streak-display').textContent = gameState.streak;
    document.getElementById('lives-display').innerHTML =
        '❤️'.repeat(Math.max(0, gameState.lives)) + '🖤'.repeat(Math.max(0, 3 - gameState.lives));

    const r = getRank(s), next = getNextRank(s);
    const pct = next ? ((s - r.min) / (next.min - r.min)) * 100 : 100;
    document.getElementById('rank-hud-name').textContent = `${r.icon} මට්ටම ${r.level}`;
    document.getElementById('rank-hud-bar').style.width = pct + '%';
    document.getElementById('rank-hud').title = next
        ? `${r.name} • ඊළඟ මට්ටමට තව ලකුණු ${next.min - s}ක් අවශ්‍යයි`
        : `${r.name} • ඉහළම මට්ටම!`;
}

/* ---------------------------------------------------------------------------
   ක්‍රීඩාව ආරම්භ කිරීම
   --------------------------------------------------------------------------- */
function beginGame(isAdventure, lessonId, label, questions) {
    AudioEngine.init();
    AudioEngine.click();
    if (AudioEngine.musicEnabled) AudioEngine.startBgMusic();

    gameState = newGameState();
    gameState.isAdventure = isAdventure;
    gameState.lessonId = lessonId; gameState.modeLabel = label;
    gameState.questions = questions;

    document.getElementById('hud-stats').classList.remove('hidden');
    updateHUD();
    switchScreen('screen-game');
    renderQuestion();
}

function startLevel(id) {
    const l = lessons.find(x => x.id === id);
    if (l) beginGame(false, id, l.title, l.questions.map(q => ({ ...q, lessonTitle: l.title })));
}

function startFullAdventure() {
    const qs = lessons.flatMap(l => l.questions.slice(0, 3).map(q => ({ ...q, lessonTitle: l.title })));
    if (qs.length) beginGame(true, '', 'සම්පූර්ණ වික්‍රමය (සියලු පාඩම්)', qs);
}

function replayCurrent() {
    if (gameState.isAdventure) startFullAdventure(); else startLevel(gameState.lessonId);
}

/* ---------------------------------------------------------------------------
   ප්‍රශ්න පෙන්වීම
   --------------------------------------------------------------------------- */
function renderQuestion() {
    const q = gameState.questions[gameState.currentIndex];
    gameState.answered = false;

    document.getElementById('level-badge').textContent = q.lessonTitle;
    document.getElementById('question-counter').textContent = `ප්‍රශ්නය ${gameState.currentIndex + 1} / ${gameState.questions.length}`;
    document.getElementById('progress-bar').style.width = `${((gameState.currentIndex + 1) / gameState.questions.length) * 100}%`;
    document.getElementById('question-text').textContent = q.prompt;
    document.getElementById('explain-box').classList.add('hidden');
    document.getElementById('feedback-area').classList.add('hidden');

    const stage = document.getElementById('visual-stage');
    stage.classList.toggle('hidden', q.type === 'sequence' && !(q.items || []).length);
    if (q.type === 'sequence') {
        const cardsHTML = (q.items || []).map((item, idx) => {
            const isMissing = item.includes('?');
            const style = isMissing
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 border-2 border-amber-200 animate-pulse scale-105'
                : 'bg-indigo-950/90 text-white border-2 border-indigo-400/40';
            const arrow = idx < q.items.length - 1
                ? `<span class="text-indigo-400 font-bold text-lg sm:text-2xl">➔</span>` : '';
            return `<div class="math-font px-4 py-3 sm:px-6 sm:py-4 rounded-2xl text-xl sm:text-3xl font-extrabold shadow-lg ${style}">${item}</div>${arrow}`;
        }).join('');
        stage.innerHTML = `<div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 animate-pop">${cardsHTML}</div>`;
    } else {
        stage.innerHTML = `<div class="w-full flex justify-center animate-pop">${renderVisualSVG(q.type)}</div>`;
    }

    const gemColors = [
        'from-indigo-500 to-blue-600 border-indigo-300/40',
        'from-purple-500 to-fuchsia-600 border-purple-300/40',
        'from-teal-500 to-emerald-600 border-teal-300/40',
        'from-rose-500 to-pink-600 border-rose-300/40'
    ];
    const labels = ['A', 'B', 'C', 'D'];
    const grid = document.getElementById('options-grid');
    grid.innerHTML = '';
    shuffle(q.options).forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = `option-btn game-btn bg-gradient-to-br ${gemColors[idx % 4]} border-2 p-4 sm:p-5 rounded-2xl flex items-center justify-between text-left`;
        btn.dataset.value = opt;
        btn.innerHTML = `
            <span class="w-8 h-8 rounded-xl bg-black/25 flex items-center justify-center font-bold text-sm text-amber-200">${labels[idx]}</span>
            <span class="math-font text-xl sm:text-2xl font-extrabold text-white mx-auto pr-6">${opt}</span>`;
        btn.addEventListener('click', () => selectAnswer(btn, opt));
        grid.appendChild(btn);
    });
}

function selectAnswer(btnElement, chosenValue) {
    if (gameState.answered) return;
    gameState.answered = true;
    gameState.answeredCount++;

    const q = gameState.questions[gameState.currentIndex];
    const isCorrect = chosenValue === q.answer;

    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.disabled = true;
        if (btn.dataset.value === q.answer) {
            btn.className = "option-btn bg-gradient-to-r from-emerald-500 to-green-600 border-4 border-emerald-200 p-4 sm:p-5 rounded-2xl flex items-center justify-between shadow-xl scale-[1.02]";
        } else if (btn === btnElement && !isCorrect) {
            btn.className = "option-btn bg-gradient-to-r from-red-600 to-rose-700 border-4 border-red-300 p-4 sm:p-5 rounded-2xl flex items-center justify-between animate-shake opacity-90";
        } else {
            btn.classList.add('opacity-45');
        }
    });

    const feedbackMsg = document.getElementById('feedback-msg');
    document.getElementById('feedback-area').classList.remove('hidden');
    const rankBefore = getRank(gameState.score).level;

    if (isCorrect) {
        AudioEngine.correct();
        gameState.streak++;
        gameState.correctCount++;
        const gained = 20 + (gameState.streak > 1 ? 5 : 0);
        gameState.score += gained;
        feedbackMsg.innerHTML = `<span class="text-emerald-300">🎉 නිවැරදියි! (+${gained} ලකුණු)</span>`;
        launchMiniConfetti();

        const rankAfter = getRank(gameState.score);
        if (rankAfter.level > rankBefore) {
            setTimeout(() => AudioEngine.levelUp(), 450);
            feedbackMsg.innerHTML += `<br><span class="text-amber-300">🆙 මට්ටම ඉහළ ගියා! ${rankAfter.icon} ${rankAfter.name}</span>`;
        }
    } else {
        AudioEngine.wrong();
        gameState.streak = 0;
        gameState.lives--;
        feedbackMsg.innerHTML = `<span class="text-rose-300">❌ වැරදියි! නිවැරදි පිළිතුර: <strong class="math-font text-amber-300">${q.answer}</strong></span>`;
        if (SHOW_EXPLANATION_ON_WRONG && q.hint) {
            document.getElementById('explain-text').textContent = q.hint;
            document.getElementById('explain-box').classList.remove('hidden');
        }
    }

    updateHUD();

    const last = gameState.lives <= 0 || gameState.currentIndex >= gameState.questions.length - 1;
    document.getElementById('next-btn').textContent = last ? "ප්‍රතිඵල බලන්න 🏆" : "ඊළඟ ප්‍රශ්නය ➔";
}

function nextQuestion() {
    AudioEngine.click();
    if (gameState.lives <= 0 || gameState.currentIndex >= gameState.questions.length - 1) {
        showResults();
    } else {
        gameState.currentIndex++;
        renderQuestion();
    }
}

/* ---------------------------------------------------------------------------
   ප්‍රතිඵල සුරැකීම සහ පෙන්වීම
   --------------------------------------------------------------------------- */
function recordResult(status) {
    if (gameState.saved || !player) return;
    gameState.saved = true;
    if (window.DB) DB.savePlayer({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name: player.name,
        phone: player.phone,
        mode: gameState.isAdventure ? 'adventure' : 'lesson',
        modeLabel: gameState.modeLabel,
        score: gameState.score,
        correct: gameState.correctCount,
        total: gameState.questions.length,
        answered: gameState.answeredCount,
        rankLevel: getRank(gameState.score).level,
        status,
        playedAt: new Date().toISOString()
    }).catch(e => console.error('Save failed', e));
}

function showResults() {
    recordResult('completed');
    AudioEngine.victory();
    launchFullConfetti();
    document.getElementById('hud-stats').classList.add('hidden');
    switchScreen('screen-result');

    const total = gameState.questions.length;
    const correct = gameState.correctCount;
    const ratio = correct / total;
    const rank = getRank(gameState.score), next = getNextRank(gameState.score);

    document.getElementById('result-player').textContent = `සුභ පැතුම්, ${player ? player.name : ''}!`;
    document.getElementById('final-score').textContent = gameState.score;
    document.getElementById('final-correct').textContent = `${correct} / ${total}`;

    const rankEl = document.getElementById('final-rank');
    rankEl.textContent = `${rank.icon} මට්ටම ${rank.level}: ${rank.name}`;
    rankEl.style.color = rank.color;
    document.getElementById('final-rank-next').textContent = next
        ? `ඊළඟ මට්ටමට (${next.icon} ${next.name}) තව ලකුණු ${next.min - gameState.score}ක් අවශ්‍යයි.`
        : 'ඔබ ඉහළම මට්ටමට ළඟා වී ඇත! 🎉';

    let stars = "⭐", title = "හොඳ උත්සාහයක්!";
    let msg = "නැවත උත්සාහ කර ඉහළ මට්ටමකට ළඟා වන්න!";
    if (ratio >= 0.8) {
        stars = "⭐⭐⭐"; title = "අති විශිෂ්ටයි! ඔබ සංඛ්‍යා රටා ශූරයෙක්!";
        msg = "ඔබ 8 වසර සංඛ්‍යා රටා පාඩමේ සියලු සංකල්ප ඉතා විශිෂ්ට ලෙස ප්‍රගුණ කර ඇත!";
    } else if (ratio >= 0.5) {
        stars = "⭐⭐"; title = "ඉතා හොඳයි!";
        msg = "ඔබ බොහෝ ප්‍රශ්නවලට නිවැරදිව පිළිතුරු දුන්නා. තවදුරටත් පුහුණු වී තරු 3ම ලබාගන්න!";
    }
    document.getElementById('final-stars').textContent = stars;
    document.getElementById('result-title').textContent = title;
    document.getElementById('result-encouragement').textContent = msg;
}

/* ---------------------------------------------------------------------------
   Confetti
   --------------------------------------------------------------------------- */
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createConfetti(count) {
    const colors = ['#fbbf24', '#34d399', '#38bdf8', '#f472b6', '#a78bfa', '#fb923c'];
    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width, y: -10 - Math.random() * 100,
            size: 6 + Math.random() * 7, color: colors[Math.floor(Math.random() * colors.length)],
            speedY: 2.5 + Math.random() * 4, speedX: (Math.random() - 0.5) * 4,
            rotation: Math.random() * 360, rotSpeed: (Math.random() - 0.5) * 10
        });
    }
}
const launchMiniConfetti = () => createConfetti(35);
const launchFullConfetti = () => createConfetti(130);

function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.y += p.speedY; p.x += p.speedX; p.rotation += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
        if (p.y > canvas.height + 20) particles.splice(i, 1);
    }
    requestAnimationFrame(animateConfetti);
}

/* ---------------------------------------------------------------------------
   Init
   --------------------------------------------------------------------------- */
window.addEventListener('load', () => {
    renderMusicIcon();
    renderRankLegend();
    animateConfetti();

    ['reg-name', 'reg-phone'].forEach(id =>
        document.getElementById(id).addEventListener('keydown', e => { if (e.key === 'Enter') submitRegistration(); }));

    try {
        const saved = JSON.parse(sessionStorage.getItem('sankhya_player'));
        if (saved && saved.name && saved.phone) { player = saved; enterHome(); }
    } catch (e) {}
});
