import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDZmhU_cLlGrXA4KW3s-IFuQrx-Eg13pyA",
  authDomain: "login-test-23fd1.firebaseapp.com",
  projectId: "login-test-23fd1",
  storageBucket: "login-test-23fd1.firebasestorage.app",
  messagingSenderId: "973698213954",
  appId: "1:973698213954:web:370da8f36401631be525db"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// DOM
const loginView    = document.getElementById('loginView');
const loggedInView = document.getElementById('loggedInView');
const cardTitle    = document.getElementById('cardTitle');
const userAvatar   = document.getElementById('userAvatar');
const userName     = document.getElementById('userName');
const userEmail    = document.getElementById('userEmail');
const emailInput   = document.getElementById('email');
const passwordInput = document.getElementById('password');
const emailError   = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');

function showLoggedIn(name, email) {
  cardTitle.textContent   = '로그인 완료';
  userName.textContent    = name;
  userEmail.textContent   = email;
  userAvatar.textContent  = name.charAt(0).toUpperCase();
  loginView.style.display    = 'none';
  loggedInView.style.display = 'flex';
}

function showLoggedOut() {
  cardTitle.textContent = '로그인';
  loginView.style.display    = 'block';
  loggedInView.style.display = 'none';
}

// Firebase 로그인 상태 감지
onAuthStateChanged(auth, (user) => {
  if (user) {
    showLoggedIn(
      user.displayName || user.email.split('@')[0],
      user.email
    );
    return;
  }

  // 네이버 로그인 세션 확인
  const naverUser = JSON.parse(sessionStorage.getItem('naver_user') || 'null');
  if (naverUser) {
    showLoggedIn(naverUser.name || naverUser.email, naverUser.email || '네이버 계정');
    return;
  }

  showLoggedOut();
});

// 로그아웃
document.getElementById('logoutBtn').addEventListener('click', async () => {
  sessionStorage.removeItem('naver_user');
  if (auth.currentUser) {
    await signOut(auth); // onAuthStateChanged 가 UI를 갱신
  } else {
    showLoggedOut();     // 네이버 전용 로그아웃
  }
});

// 비밀번호 표시/숨김
document.getElementById('togglePw').addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  document.getElementById('eyeIcon').innerHTML = isPassword
    ? '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" stroke-width="2"/>'
    : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
});

// 이메일/비밀번호 로그인
document.getElementById('emailForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  let valid = true;

  const emailVal = emailInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailVal) {
    emailError.textContent = '이메일을 입력해주세요.';
    emailInput.classList.add('invalid');
    valid = false;
  } else if (!emailRegex.test(emailVal)) {
    emailError.textContent = '올바른 이메일 형식이 아닙니다.';
    emailInput.classList.add('invalid');
    valid = false;
  } else {
    emailError.textContent = '';
    emailInput.classList.remove('invalid');
  }

  const pwVal = passwordInput.value;
  if (!pwVal) {
    passwordError.textContent = '비밀번호를 입력해주세요.';
    passwordInput.classList.add('invalid');
    valid = false;
  } else {
    passwordError.textContent = '';
    passwordInput.classList.remove('invalid');
  }

  if (!valid) return;

  try {
    await signInWithEmailAndPassword(auth, emailVal, pwVal);
  } catch (err) {
    passwordError.textContent = firebaseErrorMsg(err.code);
    passwordInput.classList.add('invalid');
  }
});

// 구글 로그인
document.getElementById('googleLogin').addEventListener('click', async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    if (err.code !== 'auth/popup-closed-by-user') {
      alert(firebaseErrorMsg(err.code));
    }
  }
});

// 네이버 로그인
document.getElementById('naverLogin').addEventListener('click', () => {
  const CLIENT_ID    = '7MC71ciRxtR7YVKoRGuL';
  const CALLBACK_URL = encodeURIComponent('http://localhost:5500/naver-callback.html');
  const state        = crypto.randomUUID();
  sessionStorage.setItem('naver_oauth_state', state);

  const authUrl =
    `https://nid.naver.com/oauth2.0/authorize?response_type=code` +
    `&client_id=${CLIENT_ID}` +
    `&redirect_uri=${CALLBACK_URL}` +
    `&state=${state}`;

  window.location.href = authUrl;
});

document.getElementById('githubLogin').addEventListener('click', () => {
  console.log('깃허브 로그인 클릭');
});

function firebaseErrorMsg(code) {
  const map = {
    'auth/user-not-found':     '등록되지 않은 이메일입니다.',
    'auth/wrong-password':     '비밀번호가 올바르지 않습니다.',
    'auth/invalid-email':      '올바른 이메일 형식이 아닙니다.',
    'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
    'auth/too-many-requests':  '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.',
    'auth/popup-closed-by-user': '로그인 팝업이 닫혔습니다.',
  };
  return map[code] || '로그인 중 오류가 발생했습니다.';
}
