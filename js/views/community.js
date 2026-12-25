// Views: Vietnamese Community Prefecture Hub (Q&A/Reviews, Sayonara Sale, Streak Leaderboard & JLPT Study Groups)
import {
  getState,
  updateState,
  escapeHtml,
  toast,
} from '../store.js';
import { getLocale } from '../i18n/index.js';
import { daysUntilJST } from '../utils/date.js';

const PREFECTURES = ['ALL', 'Tokyo', 'Osaka', 'Aichi', 'Fukuoka', 'Kanagawa', 'Saitama', 'Chiba', 'Kyoto', 'Hokkaido'];
const POST_CATS = ['Hỏi đáp', 'Phòng khám', 'Công ty / Baito', 'Trường Nhật ngữ'];

const SEED_POSTS = [
  {
    id: 'cp-1',
    pref: 'Tokyo',
    cat: 'Phòng khám',
    author: 'Minh Anh',
    title: 'Review phòng khám Việt-Nhật Sakura Ikebukuro',
    body: 'Bác sĩ tư vấn nhẹ nhàng, có hỗ trợ tiếng Việt và nhận thẻ bảo hiểm Hoken đầy đủ. Nên đặt lịch trước qua điện thoại.',
    likes: 18,
    date: '2026-12-20',
  },
  {
    id: 'cp-2',
    pref: 'Osaka',
    cat: 'Hỏi đáp',
    author: 'Tuấn Kiệt',
    title: 'Kinh nghiệm làm thủ tục chuyển nhà ở Osaka-shi',
    body: 'Nên báo cắt điện/nước/gas trước 2 tuần và giữ lại phiếu biên nhận khi trả phòng để không bị trừ tiền cọc oan.',
    likes: 24,
    date: '2026-12-22',
  },
  {
    id: 'cp-3',
    pref: 'Aichi',
    cat: 'Công ty / Baito',
    author: 'Thu Hà',
    title: 'Tìm việc baito gần ga Nagoya cho du học sinh mới',
    body: 'Các chuỗi combini và nhà hàng khu Sakae tuyển khá đều, chỉ cần N4 cơ bản và chào hỏi Keigo tự nhiên.',
    likes: 11,
    date: '2026-12-23',
  },
];

const SEED_SALE = [
  {
    id: 'ss-1',
    pref: 'Tokyo',
    station: 'Shin-Okubo',
    title: 'Nồi cơm điện Tiger 1.0L (dùng 1 năm)',
    price: 2500,
    condition: 'Tốt (90%)',
    author: 'Hoàng Nam',
    sold: false,
  },
  {
    id: 'ss-2',
    pref: 'Osaka',
    station: 'Namba',
    title: 'Tặng bàn học gấp & đèn bàn (chuyển nhà)',
    price: 0,
    condition: 'Miễn phí 0¥',
    author: 'Lan Phương',
    sold: false,
  },
  {
    id: 'ss-3',
    pref: 'Fukuoka',
    station: 'Hakata',
    title: 'Bộ sách Shinkanzen Master N2 (đầy đủ 4 cuốn)',
    price: 1800,
    condition: 'Như mới',
    author: 'Đức Huy',
    sold: false,
  },
];

const SEED_LEADERS = [
  { name: 'Thảo Vy (Tokyo)', level: 'N2', streak: 42, words: 610 },
  { name: 'Quốc Bảo (Osaka)', level: 'N3', streak: 28, words: 420 },
  { name: 'Hải Yến (Aichi)', level: 'N4', streak: 19, words: 285 },
  { name: 'Gia Hưng (Fukuoka)', level: 'N3', streak: 11, words: 190 },
];

const JLPT_GROUPS = [
  { id: 'jlpt-2027-07', title: 'Nhóm ôn JLPT kỳ tháng 7/2027', date: '2027-07-04', members: 148, target: 'N5 → N1' },
  { id: 'jlpt-2027-12', title: 'Nhóm ôn JLPT kỳ tháng 12/2027', date: '2027-12-05', members: 96, target: 'N4 → N1' },
];

function header(eyebrow, title, subtitle) {
  return `
    <div class="page-header">
      <div>
        <div class="page-eyebrow">${escapeHtml(eyebrow)}</div>
        <h1 class="page-title">${escapeHtml(title)}</h1>
        <p class="page-subtitle">${escapeHtml(subtitle)}</p>
      </div>
    </div>
  `;
}

export function renderCommunity(container) {
  const isEn = getLocale() !== 'vi';
  let tab = 'qa'; // qa | sale | leaderboard
  let activePref = 'ALL';

  function getPosts() {
    const saved = getState().communityPosts;
    return Array.isArray(saved) && saved.length ? saved : SEED_POSTS;
  }

  function getSales() {
    const saved = getState().sayonaraItems;
    return Array.isArray(saved) && saved.length ? saved : SEED_SALE;
  }

  function renderQaTab() {
    const list = getPosts().filter((p) => activePref === 'ALL' || p.pref === activePref);
    return `
      <div class="grid-sidebar-right" style="align-items:start">
        <div class="stack" style="gap:12px">
          ${list.length ? list.map((p) => `
            <article class="card stack" style="gap:8px">
              <div class="row-between" style="flex-wrap:wrap;gap:8px">
                <div class="row" style="gap:6px">
                  <span class="tag tag-indigo">${escapeHtml(p.pref)}</span>
                  <span class="tag">${escapeHtml(p.cat)}</span>
                </div>
                <span class="text-xs text-muted">${escapeHtml(p.author)} · ${escapeHtml(p.date)}</span>
              </div>
              <h3 style="margin:0;font-size:16px">${escapeHtml(p.title)}</h3>
              <p class="text-sm" style="margin:0;line-height:1.6;color:var(--ink-secondary)">${escapeHtml(p.body)}</p>
              <div class="row" style="gap:8px">
                <button type="button" class="btn btn-xs btn-secondary" data-like-post="${escapeHtml(p.id)}">👍 ${Number(p.likes || 0)}</button>
              </div>
            </article>
          `).join('') : `<div class="empty-state">${isEn ? 'No posts yet for this prefecture.' : 'Chưa có bài viết nào ở tỉnh này.'}</div>`}
        </div>

        <form id="cm-post-form" class="card stack">
          <h3 style="margin:0;font-size:15px">✍️ ${isEn ? 'Share Q&A or Review' : 'Đăng câu hỏi / Review'}</h3>
          <div class="field">
            <label for="cm-pref">${isEn ? 'Prefecture' : 'Tỉnh thành'}</label>
            <select id="cm-pref" class="select">${PREFECTURES.filter((x) => x !== 'ALL').map((p) => `<option value="${p}">${p}</option>`).join('')}</select>
          </div>
          <div class="field">
            <label for="cm-cat">${isEn ? 'Category' : 'Chuyên mục'}</label>
            <select id="cm-cat" class="select">${POST_CATS.map((c) => `<option value="${c}">${c}</option>`).join('')}</select>
          </div>
          <div class="field">
            <label for="cm-title">${isEn ? 'Title' : 'Tiêu đề'}</label>
            <input id="cm-title" class="input" required placeholder="VD: Kinh nghiệm gia hạn Visa tại Shinagawa" />
          </div>
          <div class="field">
            <label for="cm-body">${isEn ? 'Content' : 'Nội dung'}</label>
            <textarea id="cm-body" class="textarea" rows="3" required placeholder="Chia sẻ chi tiết hoặc đặt câu hỏi..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">${isEn ? 'Post' : 'Đăng bài'}</button>
        </form>
      </div>
    `;
  }

  function renderSaleTab() {
    const list = getSales().filter((it) => activePref === 'ALL' || it.pref === activePref);
    return `
      <div class="grid-sidebar-right" style="align-items:start">
        <div class="grid-2" style="gap:12px">
          ${list.length ? list.map((it) => `
            <div class="card stack" style="gap:8px;opacity:${it.sold ? '0.6' : '1'}">
              <div class="row-between">
                <span class="tag tag-indigo">${escapeHtml(it.pref)} · ${escapeHtml(it.station)}</span>
                <span class="tag ${it.price === 0 ? 'tag-matcha' : 'tag-amber'} mono">${it.price === 0 ? '0¥ FREE' : `¥${Number(it.price).toLocaleString('en-US')}`}</span>
              </div>
              <div class="fw-700" style="${it.sold ? 'text-decoration:line-through' : ''}">${escapeHtml(it.title)}</div>
              <div class="text-xs text-muted">${escapeHtml(it.condition)} · ${escapeHtml(it.author)}</div>
              <button type="button" class="btn btn-xs ${it.sold ? 'btn-secondary' : 'btn-primary'}" data-toggle-sold="${escapeHtml(it.id)}">
                ${it.sold ? (isEn ? '✓ Claimed / Sold' : '✓ Đã giao / Đã bán') : (isEn ? 'Mark Claimed' : 'Đánh dấu đã giao')}
              </button>
            </div>
          `).join('') : `<div class="empty-state">${isEn ? 'No Sayonara Sale items here yet.' : 'Chưa có đồ sang nhượng ở khu vực này.'}</div>`}
        </div>

        <form id="ss-form" class="card stack">
          <h3 style="margin:0;font-size:15px">🛍️ ${isEn ? 'Post Sayonara Sale item' : 'Đăng đồ sang nhượng / cho tặng'}</h3>
          <div class="field">
            <label for="ss-pref">${isEn ? 'Prefecture' : 'Tỉnh thành'}</label>
            <select id="ss-pref" class="select">${PREFECTURES.filter((x) => x !== 'ALL').map((p) => `<option value="${p}">${p}</option>`).join('')}</select>
          </div>
          <div class="field">
            <label for="ss-station">${isEn ? 'Nearest Station' : 'Ga gần nhất'}</label>
            <input id="ss-station" class="input" required placeholder="Shinjuku / Namba..." />
          </div>
          <div class="field">
            <label for="ss-title">${isEn ? 'Item Name' : 'Tên món đồ'}</label>
            <input id="ss-title" class="input" required placeholder="Tủ lạnh nhỏ / Nồi cơm điện..." />
          </div>
          <div class="field">
            <label for="ss-price">${isEn ? 'Price (JPY, 0 = Free)' : 'Giá (JPY, nhập 0 nếu cho tặng)'}</label>
            <input id="ss-price" type="number" min="0" step="100" class="input mono" value="0" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">${isEn ? 'Publish Listing' : 'Đăng tin'}</button>
        </form>
      </div>
    `;
  }

  function renderLeaderboardTab() {
    const s = getState();
    const myName = s.profile?.name || 'Bạn';
    const myStreak = Number(s.profile?.streak || 0);
    const myWords = Array.isArray(s.learnedVocab) ? s.learnedVocab.length : 0;
    const joined = Array.isArray(s.studyGroups) ? s.studyGroups : [];

    const board = [
      ...SEED_LEADERS,
      { name: `${myName} (${isEn ? 'You' : 'Bạn'})`, level: s.profile?.level || 'N5', streak: myStreak, words: myWords, isMe: true },
    ].sort((a, b) => b.streak - a.streak || b.words - a.words);

    return `
      <div class="grid-2" style="align-items:start">
        <div class="card stack">
          <h3 style="margin:0;font-size:16px">🏆 ${isEn ? 'Study Streak Leaderboard' : 'Bảng xếp hạng chuỗi học (Streak)'}</h3>
          <div class="stack" style="gap:8px">
            ${board.map((u, idx) => `
              <div class="row-between" style="padding:10px 12px;border-radius:10px;border:1px solid ${u.isMe ? 'var(--torii)' : 'var(--border)'};background:${u.isMe ? 'rgba(196,58,43,0.08)' : 'var(--bg)'}">
                <div class="row" style="gap:10px">
                  <strong class="mono" style="width:24px">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}</strong>
                  <div>
                    <div class="fw-700 text-sm">${escapeHtml(u.name)}</div>
                    <div class="text-xs text-muted">${escapeHtml(u.level)} · ${u.words} ${isEn ? 'words' : 'từ đã học'}</div>
                  </div>
                </div>
                <span class="badge badge-amber mono">🔥 ${u.streak}d</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card stack">
          <h3 style="margin:0;font-size:16px">📚 ${isEn ? 'JLPT Study Groups (July / Dec)' : 'Nhóm ôn thi JLPT (T7 / T12)'}</h3>
          ${JLPT_GROUPS.map((g) => {
            const isJoined = joined.includes(g.id);
            const daysLeft = daysUntilJST(g.date);
            return `
              <div style="padding:12px;border-radius:10px;border:1px solid ${isJoined ? 'var(--matcha)' : 'var(--border)'};background:var(--bg)">
                <div class="row-between" style="flex-wrap:wrap;gap:6px">
                  <strong class="text-sm">${escapeHtml(g.title)}</strong>
                  <span class="tag tag-indigo mono">${Number.isFinite(daysLeft) ? `${Math.max(0, daysLeft)}d` : ''}</span>
                </div>
                <div class="text-xs text-muted mt-1">${escapeHtml(g.target)} · ${g.members + (isJoined ? 1 : 0)} ${isEn ? 'members' : 'thành viên'}</div>
                <button type="button" class="btn btn-xs ${isJoined ? 'btn-matcha' : 'btn-primary'} mt-2" data-join-group="${g.id}">
                  ${isJoined ? (isEn ? '✓ Joined' : '✓ Đã tham gia') : (isEn ? 'Join Group' : 'Tham gia nhóm')}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function draw() {
    container.innerHTML = `
      ${header(
        isEn ? 'Japan Life · Community' : 'Cuộc sống Nhật · Cộng đồng',
        isEn ? 'Prefecture Hub & Vietnamese Community' : 'Cộng đồng người Việt theo từng tỉnh (Prefecture Hub)',
        isEn
          ? 'Local Q&A, clinic/company reviews, Sayonara Sale giveaways, Streak Leaderboard, and JLPT study groups. Local demo mode ready for backend sync.'
          : 'Hỏi đáp & đánh giá theo tỉnh, sang nhượng đồ cũ (Sayonara Sale), bảng xếp hạng Streak và nhóm ôn thi JLPT T7/T12 (lưu cục bộ trên máy).'
      )}
      <div class="chip-bar" style="margin-bottom:12px">
        <button type="button" class="chip ${tab === 'qa' ? 'active' : ''}" data-cm-tab="qa">💬 ${isEn ? 'Q&A & Reviews' : 'Hỏi đáp & Review'}</button>
        <button type="button" class="chip ${tab === 'sale' ? 'active' : ''}" data-cm-tab="sale">🛍️ Sayonara Sale</button>
        <button type="button" class="chip ${tab === 'leaderboard' ? 'active' : ''}" data-cm-tab="leaderboard">🏆 ${isEn ? 'Leaderboard & JLPT Groups' : 'Xếp hạng & Nhóm JLPT'}</button>
      </div>
      ${tab !== 'leaderboard' ? `
        <div class="chip-bar" style="margin-bottom:14px">
          ${PREFECTURES.map((p) => `<button type="button" class="chip ${activePref === p ? 'active' : ''}" data-cm-pref="${p}">${p === 'ALL' ? (isEn ? 'All Japan' : 'Toàn Nhật') : p}</button>`).join('')}
        </div>
      ` : ''}
      ${tab === 'qa' ? renderQaTab() : tab === 'sale' ? renderSaleTab() : renderLeaderboardTab()}
    `;

    container.querySelectorAll('[data-cm-tab]').forEach((b) => b.addEventListener('click', () => {
      tab = b.dataset.cmTab;
      draw();
    }));
    container.querySelectorAll('[data-cm-pref]').forEach((b) => b.addEventListener('click', () => {
      activePref = b.dataset.cmPref;
      draw();
    }));

    container.querySelectorAll('[data-like-post]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.likePost;
      updateState((st) => {
        if (!Array.isArray(st.communityPosts) || !st.communityPosts.length) {
          st.communityPosts = SEED_POSTS.map((x) => ({ ...x }));
        }
        const post = st.communityPosts.find((x) => x.id === id);
        if (post) post.likes = Number(post.likes || 0) + 1;
      });
      draw();
    }));

    container.querySelector('#cm-post-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pref = container.querySelector('#cm-pref').value;
      const cat = container.querySelector('#cm-cat').value;
      const title = String(container.querySelector('#cm-title').value || '').trim();
      const body = String(container.querySelector('#cm-body').value || '').trim();
      if (!title || !body) return;
      updateState((st) => {
        if (!Array.isArray(st.communityPosts) || !st.communityPosts.length) {
          st.communityPosts = SEED_POSTS.map((x) => ({ ...x }));
        }
        st.communityPosts.unshift({
          id: `cp-${Date.now()}`,
          pref,
          cat,
          author: st.profile?.name || 'Thành viên',
          title,
          body,
          likes: 0,
          date: new Date().toISOString().slice(0, 10),
        });
      });
      toast(isEn ? 'Post published!' : 'Đã đăng bài viết!', 'success');
      draw();
    });

    container.querySelectorAll('[data-toggle-sold]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.toggleSold;
      updateState((st) => {
        if (!Array.isArray(st.sayonaraItems) || !st.sayonaraItems.length) {
          st.sayonaraItems = SEED_SALE.map((x) => ({ ...x }));
        }
        const item = st.sayonaraItems.find((x) => x.id === id);
        if (item) item.sold = !item.sold;
      });
      draw();
    }));

    container.querySelector('#ss-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pref = container.querySelector('#ss-pref').value;
      const station = String(container.querySelector('#ss-station').value || '').trim();
      const title = String(container.querySelector('#ss-title').value || '').trim();
      const price = Math.max(0, Number(container.querySelector('#ss-price').value) || 0);
      if (!station || !title) return;
      updateState((st) => {
        if (!Array.isArray(st.sayonaraItems) || !st.sayonaraItems.length) {
          st.sayonaraItems = SEED_SALE.map((x) => ({ ...x }));
        }
        st.sayonaraItems.unshift({
          id: `ss-${Date.now()}`,
          pref,
          station,
          title,
          price,
          condition: price === 0 ? 'Miễn phí 0¥' : 'Đã qua sử dụng',
          author: st.profile?.name || 'Thành viên',
          sold: false,
        });
      });
      toast(isEn ? 'Listing published!' : 'Đã đăng tin Sayonara Sale!', 'success');
      draw();
    });

    container.querySelectorAll('[data-join-group]').forEach((b) => b.addEventListener('click', () => {
      const gid = b.dataset.joinGroup;
      updateState((st) => {
        if (!Array.isArray(st.studyGroups)) st.studyGroups = [];
        const idx = st.studyGroups.indexOf(gid);
        if (idx >= 0) st.studyGroups.splice(idx, 1);
        else st.studyGroups.push(gid);
      });
      draw();
    }));
  }

  draw();
}
