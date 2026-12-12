/* =========================================================================
   Admin Panel (admin.html) - Firebase Auth + Firestore
   ========================================================================= */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const msg = t => { $('content-msg').textContent = t; };
let adminRecords = [], lessons = [], cur = null, editIdx = -1;

window.addEventListener('load', () => {
    DB.onAuth(async user => {
        $('login').classList.toggle('hidden', !!user);
        $('panel').classList.toggle('hidden', !user);
        if (user) { showTab('results'); await adminRefresh(); await loadLessons(); }
    }).catch(() => { $('admin-error').textContent = 'Firebase පූරණය වූයේ නැත. අන්තර්ජාල සම්බන්ධතාව පරීක්ෂා කරන්න.'; });
});

async function adminLogin() {
    $('admin-error').textContent = '';
    try { await DB.login($('admin-password').value); $('admin-password').value = ''; }
    catch (e) {
        const m = {
            'auth/operation-not-allowed': 'Firebase Authentication හි Email/Password සක්‍රීය කර නැත.',
            'auth/invalid-credential': 'මුරපදය වැරදියි (හෝ Admin පරිශීලකයා Firebase හි සාදා නැත).',
            'auth/too-many-requests': 'උත්සාහ ගණන වැඩියි. මද වේලාවකින් නැවත උත්සාහ කරන්න.'
        };
        $('admin-error').textContent = m[e.code] || (e.code ? 'දෝෂයක්: ' + e.code : 'Firebase පූරණය අසාර්ථකයි. අන්තර්ජාල සම්බන්ධතාව පරීක්ෂා කරන්න.');
        const c = $('login'); c.classList.remove('animate-shake'); void c.offsetWidth; c.classList.add('animate-shake');
    }
}
const adminLogout = () => DB.logout();

function showTab(t) {
    ['results', 'content', 'security'].forEach(x => {
        $('tab-' + x).classList.toggle('hidden', x !== t);
        $('tabbtn-' + x).classList.toggle('btn-p', x === t);
    });
}

async function adminRefresh() {
    try { adminRecords = await DB.getAll(); } catch (e) { console.error(e); adminRecords = []; }
    adminRender();
}

/* ---------- පාඩම් ---------- */
async function loadLessons(keep) {
    try { lessons = await DB.getLessons(); } catch (e) { lessons = []; msg('පාඩම් පූරණය අසාර්ථකයි: ' + e.code); }
    $('lesson-select').innerHTML = lessons.map(l => `<option value="${esc(l.id)}">${esc(l.icon)} ${esc(l.title)} (${(l.questions || []).length})</option>`).join('');
    if (!lessons.length) msg('Firestore හි තවම පාඩම් නැත — ක්‍රීඩාව දැනට built-in ප්‍රශ්න භාවිතා කරයි. සංස්කරණය කිරීමට පළමුව "Built-in ආනයනය" ඔබන්න.');
    selectLesson(lessons.some(l => l.id === keep) ? keep : lessons[0]?.id);
}
function selectLesson(id) { cur = lessons.find(l => l.id === id) || null; fillLesson(); }
function fillLesson() {
    $('lesson-editor').classList.toggle('hidden', !cur);
    if (!cur) return;
    $('l-icon').value = cur.icon || ''; $('l-title').value = cur.title || ''; $('l-desc').value = cur.desc || '';
    if (!cur.isNew) $('lesson-select').value = cur.id;
    renderQuestions(); resetQForm();
}
function newLesson() {
    cur = { id: 'l' + Date.now().toString(36), order: lessons.length + 1, icon: '📘', title: '', desc: '', questions: [], isNew: true };
    fillLesson();
}
const clean = l => { const { isNew, ...d } = l; return d; };
async function saveLesson() {
    const t = $('l-title').value.trim();
    if (!t) return msg('පාඩමේ නම ඇතුළත් කරන්න.');
    Object.assign(cur, { icon: $('l-icon').value.trim() || '📘', title: t, desc: $('l-desc').value.trim() });
    await DB.saveLesson(clean(cur));
    await loadLessons(cur.id); msg('පාඩම සුරැකුවා ✔');
}
function deleteLesson(btn) {
    confirmTwice(btn, '🗑️ පාඩම මකන්න', '⚠️ තහවුරු?', async () => {
        if (!cur.isNew) await DB.deleteLesson(cur.id);
        await loadLessons();
    });
}
async function seedBuiltin() {
    for (const l of BUILTIN_LESSONS) await DB.saveLesson(l);
    await loadLessons(); msg('Built-in පාඩම් ආනයනය කළා ✔');
}

/* ---------- ප්‍රශ්න ---------- */
function renderQuestions() {
    const qs = cur.questions || [];
    $('q-count').textContent = qs.length;
    $('q-list').innerHTML = qs.map((q, i) => `
        <div class="flex items-center gap-2 bg-slate-900/50 border border-white/10 rounded-xl p-2.5 text-sm">
            <span class="math-font text-amber-300 font-bold w-6">${i + 1}</span>
            <div class="flex-1 min-w-0"><p class="truncate">${esc(q.prompt)}</p>
            <p class="text-xs text-emerald-300">✔ ${esc(q.answer)} <span class="text-rose-300">✘ ${esc((q.options || []).filter(o => o !== q.answer).join(' | '))}</span></p></div>
            <button class="btn" onclick="editQuestion(${i})">✏️</button><button class="btn" onclick="delQuestion(this,${i})">🗑️</button>
        </div>`).join('') || '<p class="text-sm text-indigo-200">ප්‍රශ්න නැත.</p>';
}
function resetQForm() {
    editIdx = -1;
    ['q-prompt', 'q-items', 'q-answer', 'q-wrong', 'q-hint'].forEach(i => $(i).value = '');
    $('q-form-title').textContent = '+ අළුත් ප්‍රශ්නයක්';
}
function editQuestion(i) {
    const q = cur.questions[i]; editIdx = i;
    $('q-prompt').value = q.prompt; $('q-items').value = (q.items || []).join(', '); $('q-answer').value = q.answer;
    $('q-wrong').value = (q.options || []).filter(o => o !== q.answer).join('\n'); $('q-hint').value = q.hint || '';
    $('q-form-title').textContent = `✏️ ප්‍රශ්නය ${i + 1} සංස්කරණය`;
    $('q-prompt').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
async function saveQuestion() {
    if (cur.isNew) return msg('පළමුව පාඩම සුරකින්න.');
    const prompt = $('q-prompt').value.trim(), answer = $('q-answer').value.trim();
    const wrong = [...new Set($('q-wrong').value.split('\n').map(s => s.trim()).filter(s => s && s !== answer))];
    if (!prompt || !answer) return msg('ප්‍රශ්නය සහ නිවැරදි පිළිතුර අත්‍යවශ්‍යයි.');
    if (wrong.length < 1 || wrong.length > 3) return msg('වැරදි පිළිතුරු 1ත් 3ත් අතර ඇතුළත් කරන්න (එක පේළියකට එකක්).');
    const old = editIdx >= 0 ? cur.questions[editIdx] : { type: 'sequence' };
    const q = { ...old, prompt, answer, options: [answer, ...wrong], hint: $('q-hint').value.trim() };
    if ((old.type || 'sequence') === 'sequence') q.items = $('q-items').value.split(',').map(s => s.trim()).filter(Boolean);
    if (editIdx >= 0) cur.questions[editIdx] = q; else cur.questions.push(q);
    const id = cur.id;
    await DB.saveLesson(clean(cur));
    await loadLessons(id); msg('ප්‍රශ්නය සුරැකුවා ✔');
}
function delQuestion(btn, i) {
    confirmTwice(btn, '🗑️', '⚠️', async () => {
        const id = cur.id; cur.questions.splice(i, 1);
        await DB.saveLesson(clean(cur)); await loadLessons(id);
    });
}

/* ---------- මුරපදය වෙනස් කිරීම ---------- */
async function changePassword() {
    const c = $('pw-cur').value, n = $('pw-new').value, m = $('pw-msg');
    m.className = 'text-sm mt-2 text-rose-300';
    if (n.length < 6) return m.textContent = 'නව මුරපදය අවම අක්ෂර 6ක් විය යුතුයි.';
    if (n !== $('pw-new2').value) return m.textContent = 'නව මුරපද දෙක ගැළපෙන්නේ නැත.';
    try {
        await DB.changePassword(c, n);
        m.className = 'text-sm mt-2 text-emerald-300'; m.textContent = 'මුරපදය වෙනස් කළා ✔';
        ['pw-cur', 'pw-new', 'pw-new2'].forEach(i => $(i).value = '');
    } catch (e) { m.textContent = e.code === 'auth/invalid-credential' ? 'වත්මන් මුරපදය වැරදියි.' : 'දෝෂයක්: ' + e.code; }
}

/* ---------- ක්‍රීඩක ප්‍රතිඵල ---------- */
function adminSorted(list) {
    return [...list].sort((a, b) =>
        b.score - a.score || b.correct - a.correct || new Date(a.playedAt) - new Date(b.playedAt));
}

function fmtDate(iso) {
    try { return new Date(iso).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }); }
    catch (e) { return iso; }
}

function cell(text, cls) {
    const td = document.createElement('td');
    td.textContent = text;
    if (cls) td.className = cls;
    return td;
}

function adminRender() {
    const q = document.getElementById('admin-search').value.trim().toLowerCase();
    const all = adminSorted(adminRecords);
    const rows = q ? all.filter(r => r.name.toLowerCase().includes(q) || r.phone.includes(q)) : all;

    // stats (සියලු වාර්තා මත)
    const uniquePhones = new Set(adminRecords.map(r => r.phone));
    document.getElementById('stat-players').textContent = uniquePhones.size;
    document.getElementById('stat-games').textContent = adminRecords.length;
    document.getElementById('stat-top').textContent = adminRecords.length ? Math.max(...adminRecords.map(r => r.score)) : 0;
    document.getElementById('stat-avg').textContent = adminRecords.length
        ? Math.round(adminRecords.reduce((s, r) => s + r.score, 0) / adminRecords.length) : 0;

    const tbody = document.getElementById('admin-tbody');
    tbody.innerHTML = '';
    document.getElementById('admin-empty').classList.toggle('hidden', rows.length > 0);

    rows.forEach((r, i) => {
        const tr = document.createElement('tr');
        const rank = getRank(r.score);
        const medal = i === 0 && !q ? '🥇' : i === 1 && !q ? '🥈' : i === 2 && !q ? '🥉' : i + 1;

        tr.appendChild(cell(medal, 'math-font font-bold'));
        tr.appendChild(cell(r.name, 'font-semibold'));
        tr.appendChild(cell(r.phone, 'math-font'));
        tr.appendChild(cell(r.modeLabel));
        tr.appendChild(cell(r.score, 'math-font font-extrabold text-amber-300 text-base'));
        tr.appendChild(cell(`${r.correct} / ${r.total}`, 'math-font text-emerald-300'));
        const rankTd = cell(`${rank.icon} ${rank.level}. ${rank.name}`);
        rankTd.style.color = rank.color;
        tr.appendChild(rankTd);
        tr.appendChild(cell(r.status === 'completed' ? 'සම්පූර්ණයි' : 'අතරමග නැවැත්වූ',
            r.status === 'completed' ? 'text-emerald-300' : 'text-orange-300'));
        tr.appendChild(cell(fmtDate(r.playedAt), 'math-font whitespace-nowrap text-indigo-200'));

        const delTd = document.createElement('td');
        const del = document.createElement('button');
        del.textContent = '🗑️';
        del.title = 'මකන්න';
        del.className = 'px-2 py-1 rounded-lg bg-white/10 hover:bg-rose-600/80 text-xs font-bold';
        del.addEventListener('click', () => confirmTwice(del, '🗑️', 'තහවුරු?', async () => {
            await DB.remove(r.id); await adminRefresh();
        }));
        delTd.appendChild(del);
        tr.appendChild(delTd);

        tbody.appendChild(tr);
    });
}

/* "ඔබනවා → තහවුරු කරන්න" ආකාරයේ දෙපියවර තහවුරු කිරීම (confirm() භාවිතයෙන් තොරව) */
function confirmTwice(btn, normalText, confirmText, action) {
    if (btn.dataset.armed === '1') {
        clearTimeout(btn._t);
        btn.dataset.armed = '0';
        action();
        return;
    }
    btn.dataset.armed = '1';
    btn.textContent = confirmText;
    btn._t = setTimeout(() => { btn.dataset.armed = '0'; btn.textContent = normalText; }, 3000);
}

function adminClearAll() {
    const btn = document.getElementById('admin-clear-btn');
    confirmTwice(btn, '🗑️ සියල්ල මකන්න', '⚠️ තහවුරු කරන්න?', async () => {
        await DB.clear();
        btn.textContent = '🗑️ සියල්ල මකන්න';
        await adminRefresh();
    });
}

function adminExportCSV() {
    const esc = v => `"${String(v).replace(/"/g, '""')}"`;
    const header = ['#', 'නම', 'දුරකථන', 'අදියර', 'ලකුණු', 'නිවැරදි', 'මුළු ප්‍රශ්න', 'මට්ටම', 'තත්ත්වය', 'දිනය'];
    const lines = [header.map(esc).join(',')];
    adminSorted(adminRecords).forEach((r, i) => {
        const rank = getRank(r.score);
        lines.push([
            i + 1, r.name, `="${r.phone}"`, r.modeLabel, r.score, r.correct, r.total,
            `${rank.level}. ${rank.name}`, r.status === 'completed' ? 'සම්පූර්ණයි' : 'අතරමග නැවැත්වූ', fmtDate(r.playedAt)
        ].map((v, idx) => idx === 2 ? v : esc(v)).join(','));
    });
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sankhya-players.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
