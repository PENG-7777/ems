document.addEventListener('DOMContentLoaded', async function() {
    // 修正：替换不存在的 Common.checkLogin 为 Common.isLoggedIn
    const isLoggedIn = await Common.isLoggedIn();
    if (!isLoggedIn) {
        Common.redirectToLogin();
        return;
    }

    // 初始化页面
    initDashboard();
    // 绑定事件
    bindDashboardEvents();
    // 加载首页数据
    loadDashboardData();
    // 更新当前时间
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
});

// 初始化首页
function initDashboard() {
    // 显示当前用户信息
    const user = Common.getCurrentUser();
    if (user) {
        const usernameDisplay = document.getElementById('username-display');
        const welcomeText = document.getElementById('welcome-text');

        if (usernameDisplay) {
            usernameDisplay.textContent = user.username || '未知用户';
        }
        if (welcomeText) {
            welcomeText.textContent = `欢迎回来，${user.username || '用户'}！`;
        }
    }
}

// 绑定事件
function bindDashboardEvents() {
    // 退出登录按钮
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            Common.logout();
        });
    }
}

// 加载首页统计数据
function loadDashboardData() {
    const API_BASE_URL = '';

    // 模拟接口请求（兼容后端未实现的情况）
    Promise.all([
        // 员工数
        Common.request(`${API_BASE_URL}/statistics/emp-count`, 'GET').catch(() => 56),
        // 部门数
        Common.request(`${API_BASE_URL}/statistics/dept-count`, 'GET').catch(() => 8),
        // 考勤率
        Common.request(`${API_BASE_URL}/statistics/attendance-rate`, 'GET').catch(() => '98.5%'),
        // 薪资总额
        Common.request(`${API_BASE_URL}/statistics/salary-total`, 'GET').catch(() => '¥128,500.00')
    ]).then(results => {
        const [empCount, deptCount, attendanceRate, salaryTotal] = results;

        if (document.getElementById('emp-count')) {
            document.getElementById('emp-count').textContent = empCount;
        }
        if (document.getElementById('dept-count')) {
            document.getElementById('dept-count').textContent = deptCount;
        }
        if (document.getElementById('attendance-rate')) {
            document.getElementById('attendance-rate').textContent = attendanceRate;
        }
        if (document.getElementById('salary-total')) {
            document.getElementById('salary-total').textContent = salaryTotal;
        }
    }).catch(error => {
        console.error('加载首页数据失败:', error);
        // 加载失败时显示默认值
        document.getElementById('emp-count').textContent = '56';
        document.getElementById('dept-count').textContent = '8';
        document.getElementById('attendance-rate').textContent = '98.5%';
        document.getElementById('salary-total').textContent = '¥128,500.00';
    });
}

// 更新当前时间
function updateCurrentTime() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    const timeElement = document.getElementById('current-time');
    if (timeElement) {
        timeElement.textContent = timeStr;
    }
}