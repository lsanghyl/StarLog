import {
    authAPI,
    getToken
} from "./api.js";

import {
    initDashboard,
    activateDashboard,
    clearDashboard,
    selectObservationTarget
} from "./dashboard.js";

const $ = id => document.getElementById(id);

const panel = $("observationPanel");
const toggleButton = $("observationToggle");

const authSection = $("authSection");
const dashboardSection = $("dashboardSection");

const loginForm = $("loginForm");
const registerForm = $("registerForm");

let currentUser = null;

function showMessage(message, error = false) {
    const element = $("observationMessage");

    element.textContent = message;
    element.hidden = !message;
    element.classList.toggle("error", error);
}

function setPanelOpen(open) {
    panel.hidden = !open;

    toggleButton.setAttribute(
        "aria-expanded",
        String(open)
    );

    document.body.classList.toggle(
        "observation-open",
        open
    );
}

function setAuthMode(mode) {
    const isLogin = mode === "login";

    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;

    $("loginTab").classList.toggle("active", isLogin);
    $("registerTab").classList.toggle("active", !isLogin);

    showMessage("");
}

function renderUser(user) {
    currentUser = user;

    authSection.hidden = Boolean(user);
    dashboardSection.hidden = !user;

    $("userNickname").textContent = user?.nickname ?? "";
    $("userEmail").textContent = user?.email ?? "";

    toggleButton.textContent = user
        ? `MY OBSERVATIONS · ${user.nickname}`
        : "MY OBSERVATIONS";

    if (user) {
        activateDashboard().catch(error => {
            if (currentUser) {
                showMessage(error.message, true);
            }
        });
    } else {
        clearDashboard();
    }
}

async function submitForm(form, callback) {
    const button = form.querySelector(
        'button[type="submit"]'
    );

    button.disabled = true;

    try {
        showMessage("");

        const data = Object.fromEntries(
            new FormData(form)
        );

        await callback(data);

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        button.disabled = false;
    }
}

// 패널 열기 및 닫기
toggleButton.addEventListener("click", () => {
    setPanelOpen(panel.hidden);
});

$("observationClose").addEventListener("click", () => {
    setPanelOpen(false);
});

// 인증 화면 전환
$("loginTab").addEventListener("click", () => {
    setAuthMode("login");
});

$("registerTab").addEventListener("click", () => {
    setAuthMode("register");
});

// 회원가입
registerForm.addEventListener("submit", event => {
    event.preventDefault();

    submitForm(registerForm, async data => {
        await authAPI.register(data);

        registerForm.reset();

        setAuthMode("login");

        loginForm.elements.email.value = data.email;

        showMessage(
            "회원가입이 완료되었습니다. 로그인해 주세요."
        );
    });
});

// 로그인
loginForm.addEventListener("submit", event => {
    event.preventDefault();

    submitForm(loginForm, async data => {
        const result = await authAPI.login(data);

        loginForm.reset();

        renderUser(result.user);

        showMessage("로그인되었습니다.");
    });
});

// 로그아웃
$("logoutButton").addEventListener("click", () => {
    authAPI.logout();

    renderUser(null);
    setAuthMode("login");

    showMessage("로그아웃되었습니다.");
});

// 인증 만료
window.addEventListener("starlog:unauthorized", () => {
    renderUser(null);
    setAuthMode("login");

    showMessage(
        "로그인이 만료되었습니다. 다시 로그인해 주세요.",
        true
    );
});

// 새로고침 시 로그인 상태 복원
async function restoreSession() {
    if (!getToken()) {
        renderUser(null);
        return;
    }

    try {
        const result = await authAPI.me();

        renderUser(result.user);

    } catch (error) {
        renderUser(null);
        showMessage(error.message, true);
    }
}

initDashboard();

window.addEventListener(
    "starlog:constellation-selected",
    event => {
        selectObservationTarget(event.detail.id);
    }
);

restoreSession();