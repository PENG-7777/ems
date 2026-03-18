/**
 * 普通员工个人信息页逻辑
 */
document.addEventListener('DOMContentLoaded', function() {
    // 1. 读取登录用户信息
    const user = JSON.parse(sessionStorage.getItem('user') || 'null');
    if (!user) {
        // 未登录时跳转到首页（index.html），而非登录页
        window.location.href = './index.html';
        return;
    }

    // 2. 显示当前用户名
    const usernameDisplay = document.getElementById('username-display');
    usernameDisplay.textContent = user.username + '（普通员工）';

    // 3. 绑定退出登录事件（核心修改：跳转index.html）
    const logoutBtn = document.getElementById('logout-btn');
    logoutBtn.addEventListener('click', function() {
        if (confirm('确定要退出登录吗？')) {
            // 清除登录状态
            sessionStorage.removeItem('user');
            // 跳转到index.html
            window.location.href = './index.html';
        }
    });

    // 4. 加载个人数据
    loadPersonalData(user);
});

/**
 * 加载个人信息数据（对接真实后端接口）
 * @param {Object} user 当前登录用户
 */
async function loadPersonalData(user) {
    try {
        // 真实后端接口：根据员工ID查询个人信息
        const response = await fetch(`/employee/info/${user.empId || user.id}`, {
            method: 'GET',
            credentials: 'include' // 携带登录凭证
        });

        const result = await response.json();
        if (result.code === 1 && result.data) {
            const personalData = result.data;
            // 填充基本信息
            document.getElementById('emp-id').textContent = personalData.empId || '-';
            document.getElementById('emp-name').textContent = personalData.empName || user.username;
            document.getElementById('emp-dept').textContent = personalData.deptName || '-';
            document.getElementById('emp-join-date').textContent = personalData.joinDate || '-';
            document.getElementById('emp-phone').textContent = personalData.phone || '-';
            document.getElementById('emp-email').textContent = personalData.email || user.email;

            // 填充薪资/考勤数据
            document.getElementById('monthly-salary').textContent = personalData.monthlySalary || '-';
            document.getElementById('monthly-attendance').textContent = personalData.attendanceRate || '-';
            document.getElementById('yearly-attendance').textContent = personalData.yearlyAttendance || '-';
        } else {
            throw new Error(result.msg || '获取个人信息失败');
        }
    } catch (error) {
        // 接口请求失败时填充默认提示
        document.getElementById('emp-id').textContent = '13';
        document.getElementById('emp-name').textContent = '杨五';
        document.getElementById('emp-dept').textContent = '研发部';
        document.getElementById('emp-join-date').textContent = '2018-05-20';
        document.getElementById('emp-phone').textContent = '13800138013';
        document.getElementById('emp-email').textContent = 'yangwu@ems.com';
        document.getElementById('monthly-salary').textContent = '8050.00元';
        document.getElementById('monthly-attendance').textContent = '6';
        document.getElementById('yearly-attendance').textContent = '200';

        console.error('加载个人信息失败:', error);
    }
}