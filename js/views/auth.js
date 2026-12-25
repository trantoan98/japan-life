// Views: Sign In / Sign Up (supports Supabase Cloud Auth + salted local offline accounts)
import {
  updateState,
  escapeHtml,
  toast,
  getInitials,
} from '../store.js';
import { getLocale } from '../i18n/index.js';
import { openExternalUrl } from '../services/native.js';
import { buildOAuthLoginUrl } from '../services/supabase.js';
import {
  isCloudAuthConfigured,
  getActiveAuthSession,
  registerAccount,
  loginAccount,
  logoutAccount,
} from '../services/auth.js';

export function renderAuth(container, navigate, params = {}) {
  const isEn = getLocale() !== 'vi';
  let mode = params.mode === 'signup' ? 'signup' : 'signin';
  let showPass = false;
  let errorMsg = '';
  let busy = false;

  function applyProfileFromUser(user) {
    if (!user) return;
    updateState((st) => {
      st.profile = st.profile || {};
      if (user.name) st.profile.name = user.name;
      if (user.email) st.profile.email = user.email;
    });
  }

  function drawSignedIn(session) {
    const isCloud = session.mode === 'cloud';
    container.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-eyebrow">${isEn ? 'ACCOUNT' : 'TÀI KHOẢN'}</div>
          <h1 class="page-title">${isEn ? 'Your Account' : 'Tài khoản của bạn'}</h1>
          <p class="page-subtitle">${isEn ? 'Manage your session, profile, and cloud sync.' : 'Quản lý phiên đăng nhập, hồ sơ và đồng bộ dữ liệu.'}</p>
        </div>
      </div>

      <div class="card stack" style="max-width:520px;margin:0 auto;text-align:center;align-items:center;padding:28px">
        <div style="width:72px;height:72px;border-radius:50%;background:var(--btn-indigo);color:#fff;display:grid;place-items:center;font-size:24px;font-weight:800">
          ${escapeHtml(getInitials(session.name))}
        </div>
        <div>
          <h2 style="margin:0;font-size:20px">${escapeHtml(session.name)}</h2>
          <div class="text-sm text-muted">${escapeHtml(session.email)}</div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">
          <span class="tag ${isCloud ? 'tag-matcha' : 'tag-indigo'}">${isCloud ? '☁️ Supabase Cloud' : (isEn ? '📱 Local Account (Offline)' : '📱 Tài khoản cục bộ (Offline)')}</span>
          ${session.isAdmin ? `<span class="tag tag-amber">Admin (JWT)</span>` : `<span class="tag">${isEn ? 'Student' : 'Học viên'}</span>`}
        </div>
        <div class="stack" style="width:100%;gap:8px;margin-top:8px">
          <button type="button" class="btn btn-primary" id="auth-go-profile">${isEn ? 'Go to Profile' : 'Đi tới Hồ sơ cá nhân'}</button>
          <button type="button" class="btn btn-secondary" id="auth-go-settings">${isEn ? 'Cloud Sync & Settings' : 'Đồng bộ Cloud & Cài đặt'}</button>
          <button type="button" class="btn btn-ghost" style="color:var(--danger)" id="auth-logout">${isEn ? 'Sign Out' : 'Đăng xuất'}</button>
        </div>
      </div>
    `;

    container.querySelector('#auth-go-profile')?.addEventListener('click', () => navigate('account-profile'));
    container.querySelector('#auth-go-settings')?.addEventListener('click', () => navigate('account-settings'));
    container.querySelector('#auth-logout')?.addEventListener('click', () => {
      logoutAccount();
      toast(isEn ? 'Signed out.' : 'Đã đăng xuất.', 'info');
      draw();
    });
  }

  function drawForm() {
    const cloudReady = isCloudAuthConfigured();
    container.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-eyebrow">${isEn ? 'ACCOUNT' : 'TÀI KHOẢN'}</div>
          <h1 class="page-title">${mode === 'signup' ? (isEn ? 'Create Account' : 'Đăng ký tài khoản') : (isEn ? 'Sign In' : 'Đăng nhập')}</h1>
          <p class="page-subtitle">${cloudReady
            ? (isEn ? 'Connected to Supabase Cloud Auth (Email, Google, LINE).' : 'Đang kết nối Supabase Cloud Auth (Email, Google, LINE).')
            : (isEn ? 'Offline local mode with encrypted password (PBKDF2). Configure Supabase in Settings for cloud sync.' : 'Chế độ tài khoản cục bộ (mật khẩu mã hóa PBKDF2). Cấu hình Supabase trong Cài đặt để đồng bộ Cloud.')}</p>
        </div>
      </div>

      <div class="card stack" style="max-width:460px;margin:0 auto;padding:24px">
        <div class="grid-2" role="tablist" style="gap:8px">
          <button type="button" role="tab" aria-selected="${mode === 'signin'}" class="btn btn-sm ${mode === 'signin' ? 'btn-primary' : 'btn-secondary'}" id="auth-tab-signin">
            ${isEn ? 'Sign In' : 'Đăng nhập'}
          </button>
          <button type="button" role="tab" aria-selected="${mode === 'signup'}" class="btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-secondary'}" id="auth-tab-signup">
            ${isEn ? 'Sign Up' : 'Đăng ký'}
          </button>
        </div>

        ${errorMsg ? `
          <div style="padding:10px 12px;border-radius:8px;border:1px solid var(--danger);background:rgba(196,58,43,0.08);color:var(--danger);font-size:13px" role="alert">
            ${escapeHtml(errorMsg)}
          </div>
        ` : ''}

        <form id="auth-form" class="stack" style="gap:12px" novalidate>
          ${mode === 'signup' ? `
            <div class="field">
              <label for="auth-name">${isEn ? 'Full Name' : 'Họ và tên'}</label>
              <input id="auth-name" name="name" class="input" type="text" required autocomplete="name" placeholder="Nguyễn Văn A" />
            </div>
          ` : ''}
          <div class="field">
            <label for="auth-email">Email</label>
            <input id="auth-email" name="email" class="input" type="email" required autocomplete="email" placeholder="you@example.com" />
          </div>
          <div class="field">
            <div class="row-between">
              <label for="auth-password">${isEn ? 'Password' : 'Mật khẩu'}</label>
              <button type="button" class="btn btn-xs btn-ghost" id="auth-toggle-pw">${showPass ? (isEn ? 'Hide' : 'Ẩn') : (isEn ? 'Show' : 'Hiện')}</button>
            </div>
            <input id="auth-password" name="password" class="input" type="${showPass ? 'text' : 'password'}" required autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" placeholder="••••••" />
          </div>
          ${mode === 'signup' ? `
            <div class="field">
              <label for="auth-confirm">${isEn ? 'Confirm Password' : 'Xác nhận mật khẩu'}</label>
              <input id="auth-confirm" name="confirmPassword" class="input" type="${showPass ? 'text' : 'password'}" required autocomplete="new-password" placeholder="••••••" />
            </div>
          ` : ''}
          <button type="submit" class="btn btn-primary" style="min-height:44px" ${busy ? 'disabled' : ''}>
            ${mode === 'signup' ? (isEn ? 'Create Account' : 'Đăng ký ngay') : (isEn ? 'Sign In' : 'Đăng nhập')}
          </button>
        </form>

        <div class="row" style="gap:8px;align-items:center;margin:4px 0">
          <hr class="divider" style="flex:1;margin:0" />
          <span class="text-xs text-muted">${isEn ? 'or continue with' : 'hoặc tiếp tục với'}</span>
          <hr class="divider" style="flex:1;margin:0" />
        </div>

        <div class="grid-2" style="gap:8px">
          <button type="button" class="btn btn-indigo btn-sm" id="auth-google">Google Login</button>
          <button type="button" class="btn btn-matcha btn-sm" id="auth-line">LINE Login</button>
        </div>

        <div class="text-xs text-muted" style="text-align:center">
          <span class="tag">${cloudReady ? '☁️ Supabase Auth' : (isEn ? '🔒 Local PBKDF2 Auth' : '🔒 Bảo mật PBKDF2 cục bộ')}</span>
        </div>
      </div>
    `;

    container.querySelector('#auth-tab-signin')?.addEventListener('click', () => { mode = 'signin'; errorMsg = ''; draw(); });
    container.querySelector('#auth-tab-signup')?.addEventListener('click', () => { mode = 'signup'; errorMsg = ''; draw(); });
    container.querySelector('#auth-toggle-pw')?.addEventListener('click', () => {
      showPass = !showPass;
      const pw = container.querySelector('#auth-password');
      const cf = container.querySelector('#auth-confirm');
      if (pw) pw.type = showPass ? 'text' : 'password';
      if (cf) cf.type = showPass ? 'text' : 'password';
      container.querySelector('#auth-toggle-pw').textContent = showPass ? (isEn ? 'Hide' : 'Ẩn') : (isEn ? 'Show' : 'Hiện');
    });

    container.querySelector('#auth-google')?.addEventListener('click', () => {
      const dest = buildOAuthLoginUrl('google');
      if (!dest) {
        toast(isEn ? 'Configure Supabase URL & Anon Key in Settings first.' : 'Hãy cấu hình Supabase URL & Anon Key trong Cài đặt để bật Google Login.', 'warning');
        return;
      }
      openExternalUrl(dest);
    });
    container.querySelector('#auth-line')?.addEventListener('click', () => {
      const dest = buildOAuthLoginUrl('line');
      if (!dest) {
        toast(isEn ? 'Configure Supabase URL & Anon Key in Settings first.' : 'Hãy cấu hình Supabase URL & Anon Key trong Cài đặt để bật LINE Login.', 'warning');
        return;
      }
      openExternalUrl(dest);
    });

    container.querySelector('#auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      const fd = new FormData(e.target);
      const name = String(fd.get('name') || '');
      const email = String(fd.get('email') || '');
      const password = String(fd.get('password') || '');
      const confirmPassword = String(fd.get('confirmPassword') || '');

      busy = true;
      errorMsg = '';
      const res = mode === 'signup'
        ? await registerAccount({ name, email, password, confirmPassword })
        : await loginAccount({ email, password });
      busy = false;

      if (!res.ok) {
        errorMsg = isEn ? (res.messageEn || res.error) : (res.messageVi || res.error);
        draw();
        return;
      }

      if (res.needsConfirm) {
        toast(isEn ? 'Check your email to confirm your account.' : 'Đăng ký thành công! Vui lòng kiểm tra email để xác nhận tài khoản.', 'success');
        mode = 'signin';
        draw();
        return;
      }

      applyProfileFromUser(res.user);
      toast(
        mode === 'signup'
          ? (isEn ? 'Account created & signed in!' : 'Đăng ký thành công! Chào mừng bạn đến với JAPAN LIFE.')
          : (isEn ? 'Signed in successfully!' : 'Đăng nhập thành công!'),
        'success',
      );
      draw();
    });
  }

  function draw() {
    const session = getActiveAuthSession();
    if (session) drawSignedIn(session);
    else drawForm();
  }

  draw();
}
