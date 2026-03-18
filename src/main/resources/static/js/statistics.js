// 全局配置
const API_CONFIG = {
    baseUrl: '', // 后端接口根路径，如http://localhost:8080
    statistics: '/statistics'
};

// 全局变量
let currentPage = 1;
let pageSize = 10;
let totalCount = 0;
let totalPages = 0;
let allDeptList = []; // 所有部门列表
// ECharts实例
let genderChart = null;
let attendanceChart = null;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 1. 渲染侧边栏
    renderSidebar();
    // 2. 初始化ECharts图表
    initCharts();
    // 3. 初始化页面数据
    initPage();
    // 4. 绑定事件
    bindEvents();
    // 5. 加载所有部门数据（用于下拉选择）
    loadAllDeptStats();
    // 6. 加载分页统计数据
    loadDeptStatsPage();
});

/**
 * 渲染侧边栏（匹配系统风格）
 */
function renderSidebar() {
    const sidebarContainer = document.getElementById('sidebar-container');
    sidebarContainer.innerHTML = `
        <div class="sidebar-header">员工管理系统</div>
        <div class="nav-item" data-page="dashboard">
            <i class="fas fa-home"></i> <span>系统首页</span>
        </div>
        <div class="nav-item" data-page="departments">
            <i class="fas fa-building"></i> <span>部门管理</span>
        </div>
        <div class="nav-item" data-page="employees">
            <i class="fas fa-users"></i> <span>员工管理</span>
        </div>
        <div class="nav-item" data-page="attendances">
            <i class="fas fa-clipboard-check"></i> <span>考勤管理</span>
        </div>
        <div class="nav-item" data-page="salaries">
            <i class="fas fa-money-bill-wave"></i> <span>薪资管理</span>
        </div>
        <div class="nav-item active" data-page="statistics">
            <i class="fas fa-chart-pie"></i> <span>数据统计</span>
        </div>
    `;

    // 侧边栏导航点击事件
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            // 移除所有active
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            // 添加当前active
            this.classList.add('active');
            // 模拟页面跳转（可根据实际路由修改）
            const page = this.getAttribute('data-page');
            window.location.href = `./${page}.html`;
        });
    });
}

/**
 * 初始化ECharts图表
 */
function initCharts() {
    // 初始化性别比例饼图
    genderChart = echarts.init(document.getElementById('gender-chart'));
    genderChart.setOption({
        title: {
            text: '请选择部门查看性别比例',
            left: 'center',
            textStyle: {
                color: '#6c757d',
                fontSize: 14
            }
        },
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c}人 ({d}%)'
        },
        legend: {
            orient: 'vertical',
            left: 10,
            top: 'center',
            textStyle: {
                color: '#495057'
            }
        },
        series: [
            {
                name: '性别分布',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                label: {
                    show: true,
                    position: 'outside',
                    formatter: '{b}: {c}人'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 14,
                        fontWeight: 'bold'
                    }
                },
                labelLine: {
                    show: true
                },
                data: []
            }
        ],
        color: ['#0d6efd', '#dc3545']
    });

    // 初始化出勤率柱状图
    attendanceChart = echarts.init(document.getElementById('attendance-chart'));
    attendanceChart.setOption({
        title: {
            text: '请选择部门和时间段查看出勤率',
            left: 'center',
            textStyle: {
                color: '#6c757d',
                fontSize: 14
            }
        },
        tooltip: {
            trigger: 'axis',
            formatter: '{b} <br/>出勤率: {c}%'
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: [],
            axisLabel: {
                color: '#495057'
            },
            axisLine: {
                lineStyle: {
                    color: '#e9ecef'
                }
            }
        },
        yAxis: {
            type: 'value',
            max: 100,
            min: 0,
            axisLabel: {
                formatter: '{value}%',
                color: '#495057'
            },
            axisLine: {
                lineStyle: {
                    color: '#e9ecef'
                }
            },
            splitLine: {
                lineStyle: {
                    color: '#f1f3f5'
                }
            }
        },
        series: [
            {
                name: '出勤率',
                type: 'bar',
                data: [],
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: '#0d6efd' },
                        { offset: 1, color: '#3399ff' }
                    ])
                },
                barWidth: '60%'
            }
        ]
    });

    // 自适应窗口大小
    window.addEventListener('resize', function() {
        genderChart.resize();
        attendanceChart.resize();
    });
}

/**
 * 初始化页面
 */
function initPage() {
    // 显示当前用户
    const user = JSON.parse(localStorage.getItem('user') || '{"username":"管理员"}');
    document.getElementById('username-display').textContent = user.username;

    // 设置默认日期（近30天）
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 30);
    document.getElementById('start-date').value = formatDate(startDate);
    document.getElementById('end-date').value = formatDate(endDate);
}

/**
 * 绑定所有事件
 */
function bindEvents() {
    // 退出登录
    document.getElementById('logout-btn').addEventListener('click', function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = './login.html';
    });

    // 部门选择事件（加载性别比例）
    document.getElementById('dept-select').addEventListener('change', function() {
        const deptId = this.value;
        if (deptId) {
            loadGenderRatio(deptId);
        } else {
            // 重置性别图表
            genderChart.setOption({
                title: { text: '请选择部门查看性别比例' },
                series: [{ data: [] }]
            });
        }
    });

    // 查询出勤率按钮事件
    document.getElementById('query-attendance-btn').addEventListener('click', function() {
        const deptId = document.getElementById('dept-select').value;
        const startDate = document.getElementById('start-date').value;
        const endDate = document.getElementById('end-date').value;

        if (!deptId) {
            showMessage('请先选择部门', false);
            return;
        }
        if (!startDate || !endDate) {
            showMessage('请选择完整的日期范围', false);
            return;
        }
        if (new Date(startDate) > new Date(endDate)) {
            showMessage('开始日期不能晚于结束日期', false);
            return;
        }

        loadAttendanceRate(deptId, startDate, endDate);
    });
}

/**
 * 加载所有部门统计数据（用于下拉选择和概览）
 */
function loadAllDeptStats() {
    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.statistics}/department/all`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('加载部门列表失败');
            return response.json();
        })
        .then(data => {
            if (data.code === 1) {
                allDeptList = data.data || [];
                // 填充部门下拉框
                const deptSelect = document.getElementById('dept-select');
                allDeptList.forEach(dept => {
                    const option = document.createElement('option');
                    option.value = dept.deptId;
                    option.textContent = dept.deptName;
                    deptSelect.appendChild(option);
                });
            } else {
                throw new Error(data.msg || '加载部门列表失败');
            }
        })
        .catch(error => {
            showMessage(error.message, false);
            console.error('加载部门列表失败：', error);
        });
}

/**
 * 加载分页的部门统计数据
 */
function loadDeptStatsPage() {
    const tableBody = document.getElementById('stats-table-body');
    // 显示加载状态
    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="loading-container">
                <div class="spinner"></div>
                <p>加载统计数据中...</p>
            </td>
        </tr>
    `;

    // 构建请求URL
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.statistics}/department/overview`;

    fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        }
    })
        .then(response => {
            if (!response.ok) throw new Error(`请求失败，状态码：${response.status}`);
            return response.json();
        })
        .then(data => {
            if (data.code === 1) {
                const statsList = data.data || [];
                // 渲染表格
                renderStatsTable(statsList);
            } else {
                throw new Error(data.msg || '加载统计数据失败');
            }
        })
        .catch(error => {
            tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="loading-container">
                    <p style="color: #dc3545;">${error.message}</p>
                </td>
            </tr>
        `;
            showMessage(error.message, false);
            console.error('加载统计数据失败：', error);
        });
}

/**
 * 渲染部门统计表格
 * @param {Array} statsList 统计数据列表
 */
function renderStatsTable(statsList) {
    const tableBody = document.getElementById('stats-table-body');
    if (statsList.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="loading-container">
                    <p>暂无部门统计数据</p>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = statsList.map(stats => `
        <tr>
            <td>${stats.deptId || '-'}</td>
            <td>${stats.deptName || '-'}</td>
            <td>${stats.empCount || 0}</td>
            <td>${((stats.attendanceRate || 0) * 100).toFixed(2)}%</td>
            <td>¥${(stats.avgSalary || 0).toFixed(2)}</td>
        </tr>
    `).join('');
}

/**
 * 渲染分页控件
 */
function renderPagination() {
    const pagination = document.getElementById('stats-pagination');
    pagination.innerHTML = '';

    // 上一页
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage <= 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link">上一页</a>`;
    prevLi.addEventListener('click', function() {
        if (currentPage > 1) {
            currentPage--;
            loadDeptStatsPage();
        }
    });
    pagination.appendChild(prevLi);

    // 页码（最多显示5个页码）
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    for (let i = startPage; i <= endPage; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link">${i}</a>`;
        li.addEventListener('click', function() {
            currentPage = i;
            loadDeptStatsPage();
        });
        pagination.appendChild(li);
    }

    // 下一页
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage >= totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link">下一页</a>`;
    nextLi.addEventListener('click', function() {
        if (currentPage < totalPages) {
            currentPage++;
            loadDeptStatsPage();
        }
    });
    pagination.appendChild(nextLi);
}

/**
 * 加载部门性别比例
 * @param {Number} deptId 部门ID
 */
function loadGenderRatio(deptId) {
    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.statistics}/department/gender/${deptId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('加载性别比例失败');
            return response.json();
        })
        .then(data => {
            if (data.code === 1 && data.data) {
                const stats = data.data;
                // 组装饼图数据
                const pieData = [];
                if (stats.maleCount > 0) {
                    pieData.push({ name: '男性', value: stats.maleCount });
                }
                if (stats.femaleCount > 0) {
                    pieData.push({ name: '女性', value: stats.femaleCount });
                }
                // 更新图表
                genderChart.setOption({
                    title: { text: `${stats.deptName} 性别比例` },
                    series: [{ data: pieData }]
                });
            } else {
                throw new Error(data.msg || '未找到该部门性别数据');
            }
        })
        .catch(error => {
            genderChart.setOption({
                title: { text: '加载性别比例失败' },
                series: [{ data: [] }]
            });
            showMessage(error.message, false);
            console.error('加载性别比例失败：', error);
        });
}

/**
 * 加载部门出勤率
 * @param {Number} deptId 部门ID
 * @param {String} startDate 开始日期
 * @param {String} endDate 结束日期
 */
function loadAttendanceRate(deptId, startDate, endDate) {
    // 构建请求URL
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.statistics}/department/attendance/${deptId}?startDate=${startDate}&endDate=${endDate}`;

    fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('加载出勤率失败');
            return response.json();
        })
        .then(data => {
            if (data.code === 1 && data.data) {
                const stats = data.data;
                // 组装柱状图数据（按日期维度展示，这里简化为整体出勤率）
                const xData = [`${startDate} 至 ${endDate}`];
                const yData = [((stats.attendanceRate || 0) * 100).toFixed(2)];

                // 更新图表
                attendanceChart.setOption({
                    title: { text: `${stats.deptName} 出勤率（${startDate} - ${endDate}）` },
                    xAxis: { data: xData },
                    series: [{ data: yData }]
                });
            } else {
                throw new Error(data.msg || '未找到该部门出勤数据');
            }
        })
        .catch(error => {
            attendanceChart.setOption({
                title: { text: '加载出勤率失败' },
                xAxis: { data: [] },
                series: [{ data: [] }]
            });
            showMessage(error.message, false);
            console.error('加载出勤率失败：', error);
        });
}

/**
 * 格式化日期为YYYY-MM-DD
 * @param {Date} date 日期对象
 * @returns {String} 格式化后的日期
 */
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 显示消息提示
 * @param {String} text 提示文本
 * @param {Boolean} isSuccess 是否成功
 */
function showMessage(text, isSuccess) {
    const message = document.getElementById('message');
    message.textContent = text;
    message.className = `message ${isSuccess ? 'success' : 'error'} show`;

    // 3秒后隐藏
    setTimeout(() => {
        message.classList.remove('show');
    }, 3000);
}
