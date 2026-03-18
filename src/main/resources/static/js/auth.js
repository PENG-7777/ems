// 获取DOM元素
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginToggle = document.getElementById('login-toggle');
const registerToggle = document.getElementById('register-toggle');
const formTitle = document.getElementById('form-title');
const messageDiv = document.getElementById('message');

// 显示注册表单
function showRegisterForm() {
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    registerToggle.classList.add('active');
    loginToggle.classList.remove('active');
    formTitle.textContent = '用户注册';
    clearMessage();
}

// 显示登录表单
function showLoginForm() {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    loginToggle.classList.add('active');
    registerToggle.classList.remove('active');
    formTitle.textContent = '用户登录';
    clearMessage();
}

// 清除提示消息
function clearMessage() {
    messageDiv.textContent = '';
    messageDiv.className = 'message';
}

// 显示提示消息
function showMessage(text, isSuccess) {
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + (isSuccess ? 'success' : 'error');
}

// 登录表单提交处理（保留真实后端接口 + 角色跳转）
loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    clearMessage();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();

    // 基础表单验证
    if (!username || !password) {
        showMessage('用户名和密码不能为空', false);
        return;
    }

    try {
        // 真实后端登录接口请求（保留credentials确保session）
        const response = await fetch('/user/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password }),
            credentials: 'include' // 关键：携带cookie凭证，保持session有效
        });

        const result = await response.json();

        // 登录成功逻辑（根据用户角色跳转不同页面）
        if (result.code === 1) {
            // 保存用户信息到sessionStorage（包含角色信息）
            const userInfo = result.data;
            sessionStorage.setItem('user', JSON.stringify(userInfo));

            showMessage('登录成功，正在跳转...', true);

            // 核心：根据用户角色跳转对应页面
            setTimeout(() => {
                // 假设后端返回的role字段值为 "管理员" 或 "普通员工"（可根据实际后端返回值调整）
                if (userInfo.role === '管理员') {
                    window.location.href = '/dashboard.html'; // 管理员跳系统首页
                } else if (userInfo.role === '普通员工') {
                    window.location.href = '/personal.html'; // 普通员工跳个人信息页
                } else {
                    // 兜底：默认跳个人页（防止角色值异常）
                    window.location.href = '/personal.html';
                }
            }, 1000);
        } else {
            // 后端返回的错误提示
            showMessage(result.msg || '登录失败，请检查用户名或密码', false);
        }
    } catch (error) {
        // 网络/接口异常处理
        showMessage('网络错误，登录失败，请稍后重试', false);
        console.error('登录请求失败:', error);
    }
});

// 注册表单提交处理（保留真实后端接口 + 角色默认值）
registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    clearMessage();

    // 获取注册表单所有字段
    const username = document.getElementById('register-username').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value.trim();
    const confirmPassword = document.getElementById('register-confirm-password').value.trim();
    const roleSelect = document.getElementById('register-role'); // 角色选择框
    const selectedRole = roleSelect ? roleSelect.value : '普通员工'; // 兼容无选择框场景

    // 增强表单验证
    if (!username || !password || !email) {
        showMessage('用户名、邮箱和密码不能为空', false);
        return;
    }
    if (password !== confirmPassword) {
        showMessage('两次输入的密码不一致', false);
        return;
    }
    if (password.length < 6) {
        showMessage('密码长度不能少于6位', false);
        return;
    }
    // 邮箱格式简单验证
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailReg.test(email)) {
        showMessage('请输入有效的邮箱地址', false);
        return;
    }

    try {
        // 真实后端注册接口请求
        const response = await fetch('/user/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password,
                email,
                role: selectedRole // 传递选中的角色（后端需接收该字段）
            }),
            credentials: 'include' // 携带cookie，保持session
        });

        const result = await response.json();
        if (result.code === 1) {
            showMessage('注册成功，请登录', true);
            // 注册成功后自动切回登录表单
            setTimeout(showLoginForm, 1500);
        } else {
            showMessage(result.msg || '注册失败，用户名可能已存在', false);
        }
    } catch (error) {
        showMessage('网络错误，注册失败，请稍后重试', false);
        console.error('注册请求失败:', error);
    }
});

// 绑定切换按钮事件（增加存在性判断，避免null错误）
if (loginToggle) {
    loginToggle.addEventListener('click', showLoginForm);
}
if (registerToggle) {
    registerToggle.addEventListener('click', showRegisterForm);
}

// 页面初始化：默认显示登录表单（防止表单状态异常）
document.addEventListener('DOMContentLoaded', function() {
    showLoginForm();
});