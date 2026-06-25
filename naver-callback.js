const card = document.getElementById('callbackCard');

function renderLoading() {
  card.innerHTML = `
    <div class="spinner"></div>
    <p class="callback-title">로그인 처리 중</p>
    <p class="callback-desc">잠시만 기다려주세요...</p>
  `;
}

function renderSuccess(name) {
  card.innerHTML = `
    <div class="callback-icon success">
      <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.5">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    </div>
    <p class="callback-title">${name}님, 로그인 성공</p>
    <p class="callback-desc">잠시 후 메인 페이지로 이동합니다.</p>
  `;
  setTimeout(() => { window.location.href = 'index.html'; }, 1500);
}

function renderError(msg) {
  card.innerHTML = `
    <div class="callback-icon error">
      <svg viewBox="0 0 24 24" fill="none" stroke="#e53e3e" stroke-width="2.5">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </div>
    <p class="callback-title">로그인 실패</p>
    <p class="callback-desc error-text" style="word-break:break-all">${msg}</p>
    <a href="index.html" class="btn btn-back">돌아가기</a>
  `;
}

// URL 파라미터 파싱
const params     = new URLSearchParams(window.location.search);
const code       = params.get('code');
const state      = params.get('state');
const errorParam = params.get('error');

// state 검증 (CSRF 방지)
const savedState = sessionStorage.getItem('naver_oauth_state');
sessionStorage.removeItem('naver_oauth_state');

console.log('[Naver] code:', code ? code.substring(0, 10) + '...' : null);
console.log('[Naver] state (URL):', state);
console.log('[Naver] state (saved):', savedState);
console.log('[Naver] error:', errorParam);

if (errorParam) {
  renderError('네이버 로그인이 취소되었습니다.');

} else if (!code) {
  renderError('인증 코드(code)를 받지 못했습니다.<br>네이버 콘솔에서 Callback URL을 확인해주세요.');

} else if (!savedState) {
  // 직접 URL 접근 또는 sessionStorage 만료
  renderError('세션이 만료되었습니다.<br>로그인 페이지에서 다시 시도해주세요.');

} else if (state !== savedState) {
  renderError(`state 불일치 오류<br>받은 값: ${state}<br>저장된 값: ${savedState}`);

} else {
  renderLoading();

  fetch('http://localhost:3000/api/naver-auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, state }),
  })
    .then(async (res) => {
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch {
        throw new Error(`서버 응답 파싱 실패 (HTTP ${res.status}): ${text.substring(0, 120)}`);
      }
    })
    .then((data) => {
      if (!data.user) {
        renderError(data.message || '사용자 정보를 가져오지 못했습니다.');
        return;
      }
      sessionStorage.setItem('naver_user', JSON.stringify(data.user));
      renderSuccess(data.user.name || data.user.email);
    })
    .catch((err) => {
      console.error('[Naver] fetch 오류:', err);
      renderError(err.message || 'node server.js가 실행 중인지 확인해주세요.');
    });
}
