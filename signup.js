import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile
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

// DOM
const nameInput          = document.getElementById('name');
const emailInput         = document.getElementById('email');
const passwordInput      = document.getElementById('password');
const passwordConfirm    = document.getElementById('passwordConfirm');
const nameError          = document.getElementById('nameError');
const emailError         = document.getElementById('emailError');
const passwordError      = document.getElementById('passwordError');
const passwordConfirmError = document.getElementById('passwordConfirmError');
const submitBtn          = document.getElementById('submitBtn');

// 비밀번호 표시/숨김
function makeToggle(btnId, inputEl, iconId) {
  document.getElementById(btnId).addEventListener('click', () => {
    const isPassword = inputEl.type === 'password';
    inputEl.type = isPassword ? 'text' : 'password';
    document.getElementById(iconId).innerHTML = isPassword
      ? '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" stroke-width="2"/>'
      : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
  });
}
makeToggle('togglePw', passwordInput, 'eyeIcon');
makeToggle('togglePwConfirm', passwordConfirm, 'eyeIconConfirm');

// 유효성 검사
function validate() {
  let valid = true;

  const nameVal = nameInput.value.trim();
  if (!nameVal) {
    nameError.textContent = '이름을 입력해주세요.';
    nameInput.classList.add('invalid');
    valid = false;
  } else {
    nameError.textContent = '';
    nameInput.classList.remove('invalid');
  }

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
  } else if (pwVal.length < 6) {
    passwordError.textContent = '비밀번호는 6자리 이상이어야 합니다.';
    passwordInput.classList.add('invalid');
    valid = false;
  } else {
    passwordError.textContent = '';
    passwordInput.classList.remove('invalid');
  }

  const pwConfirmVal = passwordConfirm.value;
  if (!pwConfirmVal) {
    passwordConfirmError.textContent = '비밀번호 확인을 입력해주세요.';
    passwordConfirm.classList.add('invalid');
    valid = false;
  } else if (pwVal !== pwConfirmVal) {
    passwordConfirmError.textContent = '비밀번호가 일치하지 않습니다.';
    passwordConfirm.classList.add('invalid');
    valid = false;
  } else {
    passwordConfirmError.textContent = '';
    passwordConfirm.classList.remove('invalid');
  }

  return valid;
}

// 회원가입 제출
document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validate()) return;

  const nameVal  = nameInput.value.trim();
  const emailVal = emailInput.value.trim();
  const pwVal    = passwordInput.value;

  submitBtn.disabled = true;
  submitBtn.textContent = '가입 중...';

  try {
    const result = await createUserWithEmailAndPassword(auth, emailVal, pwVal);
    await updateProfile(result.user, { displayName: nameVal });
    alert(`${nameVal}님, 회원가입이 완료되었습니다!\n로그인 페이지로 이동합니다.`);
    window.location.href = 'index.html';
  } catch (err) {
    submitBtn.disabled = false;
    submitBtn.textContent = '가입하기';

    const msg = firebaseErrorMsg(err.code);
    if (err.code === 'auth/email-already-in-use') {
      emailError.textContent = msg;
      emailInput.classList.add('invalid');
    } else {
      passwordError.textContent = msg;
    }
  }
});

function firebaseErrorMsg(code) {
  const map = {
    'auth/email-already-in-use': '이미 사용 중인 이메일입니다.',
    'auth/invalid-email':        '올바른 이메일 형식이 아닙니다.',
    'auth/weak-password':        '비밀번호는 6자리 이상이어야 합니다.',
  };
  return map[code] || '회원가입 중 오류가 발생했습니다.';
}
