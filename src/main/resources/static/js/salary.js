// 全局配置
const API_CONFIG = {
    baseUrl: '', // 后端接口根路径，如http://localhost:8080
    salaries: '/salaries',
    export: '/export/salaries'
};

// 全局变量
let currentPage = 1;
let pageSize = 10;
let totalCount = 0;
let totalPages = 0;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 渲染侧边栏
    renderSidebar();
    // 初始化页面
    initPage();
    // 绑定事件
    bindEvents();
});

/**
 * 渲染侧边栏（匹配系统风格）
 */
function renderSidebar() {
    const sidebarContainer = document.getElementById('sidebar-container');
    sidebarContainer.innerHTML = `
        <div class="sidebar-header">员工管理系统</div>
        <div class="nav-item" data-page="dashboard">
            <i class="fas fa-home"></i> 系统首页
        </div>
        <div class="nav-item" data-page="departments">
            <i class="fas fa-building"></i> 部门管理
        </div>
        <div class="nav-item" data-page="employees">
            <i class="fas fa-users"></i> 员工管理
        </div>
        <div class="nav-item" data-page="attendances">
            <i class="fas fa-clipboard-check"></i> 考勤管理
        </div>
        <div class="nav-item active" data-page="salaries">
            <i class="fas fa-money-bill-wave"></i> 薪资管理
        </div>
        <div class="nav-item" data-page="statistics">
            <i class="fas fa-chart-pie"></i> 数据统计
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
 * 初始化页面
 */
function initPage() {
    // 显示当前用户
    const user = JSON.parse(localStorage.getItem('user') || '{"username":"管理员"}');
    document.getElementById('username-display').textContent = user.username;
    // 设置默认页大小
    document.getElementById('page-size-select').value = pageSize;
    // 加载薪资数据
    loadSalaryData();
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

    // 搜索按钮
    document.getElementById('search-btn').addEventListener('click', function() {
        currentPage = 1;
        loadSalaryData();
    });

    // 回车搜索
    document.getElementById('emp-id-search').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            currentPage = 1;
            loadSalaryData();
        }
    });

    // 重置按钮
    document.getElementById('reset-btn').addEventListener('click', function() {
        document.getElementById('emp-id-search').value = '';
        currentPage = 1;
        loadSalaryData();
    });

    // 页大小改变
    document.getElementById('page-size-select').addEventListener('change', function() {
        pageSize = parseInt(this.value);
        currentPage = 1;
        loadSalaryData();
    });

    // 添加薪资按钮
    document.getElementById('add-salary-btn').addEventListener('click', function() {
        showSalaryModal();
    });

    // 导出数据按钮
    document.getElementById('export-btn').addEventListener('click', function() {
        exportSalaryData();
    });

    // 关闭模态框
    document.getElementById('salary-modal-close').addEventListener('click', closeSalaryModal);
    document.getElementById('salary-modal-cancel').addEventListener('click', closeSalaryModal);

    // 点击模态框背景关闭
    document.getElementById('salary-modal').addEventListener('click', function(e) {
        if (e.target === this) closeSalaryModal();
    });

    // 保存薪资
    document.getElementById('salary-modal-save').addEventListener('click', saveSalary);

    // 薪资表单输入事件（自动计算实发工资）
    bindSalaryFormInputEvents();
}

/**
 * 绑定薪资表单输入事件（自动计算实发工资）
 */
function bindSalaryFormInputEvents() {
    const basicSalary = document.getElementById('basic-salary');
    const bonus = document.getElementById('bonus');
    const deduction = document.getElementById('deduction');
    const totalSalary = document.getElementById('total-salary');

    // 计算实发工资
    function calculateTotal() {
        const basic = parseFloat(basicSalary.value) || 0;
        const bon = parseFloat(bonus.value) || 0;
        const ded = parseFloat(deduction.value) || 0;
        totalSalary.value = (basic + bon - ded).toFixed(2);
    }

    basicSalary.addEventListener('input', calculateTotal);
    bonus.addEventListener('input', calculateTotal);
    deduction.addEventListener('input', calculateTotal);
}

/**
 * 加载薪资数据（分页+筛选）
 */
function loadSalaryData() {
    const tableBody = document.getElementById('salary-table-body');
    // 显示加载状态
    tableBody.innerHTML = `
        <tr class="loading-row">
            <td colspan="8">
                <div class="spinner"></div>
                <p style="margin-top: 10px;">加载薪资数据中...</p>
            </td>
        </tr>
    `;

    // 构建查询参数
    const empId = document.getElementById('emp-id-search').value.trim();
    let url = `${API_CONFIG.baseUrl}${API_CONFIG.salaries}/page?pageNum=${currentPage}&pageSize=${pageSize}`;
    if (empId) {
        url += `&empId=${empId}`;
    }

    // 发送请求
    fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`请求失败，状态码：${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // 后端返回R格式：code=1成功，data为分页对象
            if (data.code !== 1) {
                throw new Error(data.msg || '加载薪资数据失败');
            }
            const pageData = data.data || {};
            const salaries = pageData.records || [];
            // 更新全局分页信息
            totalCount = pageData.total || 0;
            totalPages = pageData.pages || 0;
            // 渲染表格
            renderSalaryTable(salaries);
            // 渲染分页
            renderPagination();
            // 更新分页信息显示
            document.getElementById('total-count').textContent = totalCount;
            document.getElementById('current-page').textContent = currentPage;
            document.getElementById('total-pages').textContent = totalPages;
        })
        .catch(error => {
            tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:40px 0;">${error.message}</td></tr>`;
            showMessage(error.message, false);
            console.error('加载薪资失败：', error);
        });
}

/**
 * 渲染薪资表格
 * @param {Array} salaries 薪资列表
 */
function renderSalaryTable(salaries) {
    const tableBody = document.getElementById('salary-table-body');
    if (salaries.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:40px 0;">暂无薪资数据</td></tr>`;
        return;
    }

    // 渲染表格行
    tableBody.innerHTML = salaries.map(salary => `
        <tr>
            <td>${salary.id || '-'}</td>
            <td>${salary.empId || '-'}</td>
            <td>${salary.salaryMonth || '-'}</td>
            <td>${salary.basicSalary ? salary.basicSalary.toFixed(2) : '0.00'}</td>
            <td>${salary.bonus ? salary.bonus.toFixed(2) : '0.00'}</td>
            <td>${salary.deduction ? salary.deduction.toFixed(2) : '0.00'}</td>
            <td>${salary.totalSalary ? salary.totalSalary.toFixed(2) : '0.00'}</td>
            <td>
                <button class="action-btn edit" data-id="${salary.id}">编辑</button>
                <button class="action-btn delete" data-id="${salary.id}">删除</button>
            </td>
        </tr>
    `).join('');

    // 绑定行内操作事件
    bindRowEvents();
}

/**
 * 绑定表格行内事件
 */
function bindRowEvents() {
    // 编辑按钮事件
    document.querySelectorAll('.action-btn.edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const salaryId = this.getAttribute('data-id');
            editSalary(salaryId);
        });
    });

    // 删除按钮事件
    document.querySelectorAll('.action-btn.delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const salaryId = this.getAttribute('data-id');
            deleteSalary(salaryId);
        });
    });
}

/**
 * 渲染分页控件
 */
function renderPagination() {
    const pagination = document.getElementById('salary-pagination');
    pagination.innerHTML = '';

    // 上一页
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage <= 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link">上一页</a>`;
    prevLi.addEventListener('click', function() {
        if (currentPage > 1) {
            currentPage--;
            loadSalaryData();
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
            loadSalaryData();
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
            loadSalaryData();
        }
    });
    pagination.appendChild(nextLi);
}

/**
 * 显示薪资模态框
 * @param {String|Number} salaryId 薪资ID（编辑时传入）
 */
function showSalaryModal(salaryId = null) {
    const modal = document.getElementById('salary-modal');
    const title = document.getElementById('salary-modal-title');
    const salaryIdInput = document.getElementById('salary-id');

    // 重置表单和校验状态
    resetSalaryForm();

    if (salaryId) {
        // 编辑模式
        title.textContent = '编辑薪资记录';
        salaryIdInput.value = salaryId;

        // 获取薪资详情
        fetch(`${API_CONFIG.baseUrl}${API_CONFIG.salaries}/${salaryId}`, {
            method: 'GET',
            headers: {
                'Authorization': localStorage.getItem('token') || ''
            }
        })
            .then(response => {
                if (!response.ok) throw new Error('获取薪资信息失败');
                return response.json();
            })
            .then(data => {
                if (data.code === 1 && data.data) {
                    const salary = data.data;
                    // 填充表单
                    document.getElementById('emp-id').value = salary.empId || '';
                    document.getElementById('salary-month').value = salary.salaryMonth || '';
                    document.getElementById('basic-salary').value = salary.basicSalary || '';
                    document.getElementById('bonus').value = salary.bonus || '0';
                    document.getElementById('deduction').value = salary.deduction || '0';
                    document.getElementById('total-salary').value = salary.totalSalary ? salary.totalSalary.toFixed(2) : '0.00';
                } else {
                    throw new Error(data.msg || '获取薪资信息失败');
                }
            })
            .catch(error => {
                showMessage(error.message, false);
                closeSalaryModal();
            });
    } else {
        // 新增模式
        title.textContent = '添加薪资记录';
        salaryIdInput.value = '';
    }

    // 显示模态框
    modal.classList.remove('hidden');
}

/**
 * 关闭薪资模态框
 */
function closeSalaryModal() {
    document.getElementById('salary-modal').classList.add('hidden');
    // 重置表单
    resetSalaryForm();
}

/**
 * 重置薪资表单
 */
function resetSalaryForm() {
    // 清空表单值
    document.getElementById('salary-id').value = '';
    document.getElementById('emp-id').value = '';
    document.getElementById('salary-month').value = '';
    document.getElementById('basic-salary').value = '';
    document.getElementById('bonus').value = '0';
    document.getElementById('deduction').value = '0';
    document.getElementById('total-salary').value = '';

    // 清除校验错误
    document.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('error');
    });
}

/**
 * 表单校验
 * @returns {Boolean} 是否通过校验
 */
function validateSalaryForm() {
    let isValid = true;
    const empId = document.getElementById('emp-id').value.trim();
    const salaryMonth = document.getElementById('salary-month').value.trim();
    const basicSalary = document.getElementById('basic-salary').value.trim();
    const bonus = document.getElementById('bonus').value.trim();
    const deduction = document.getElementById('deduction').value.trim();

    // 员工ID校验
    if (!empId || parseInt(empId) <= 0) {
        document.getElementById('emp-id').parentNode.classList.add('error');
        isValid = false;
    } else {
        document.getElementById('emp-id').parentNode.classList.remove('error');
    }

    // 薪资月份校验（yyyy-MM）
    const monthReg = /^\d{4}-\d{2}$/;
    if (!salaryMonth || !monthReg.test(salaryMonth)) {
        document.getElementById('salary-month').parentNode.classList.add('error');
        isValid = false;
    } else {
        document.getElementById('salary-month').parentNode.classList.remove('error');
    }

    // 基本工资校验
    if (!basicSalary || parseFloat(basicSalary) <= 0) {
        document.getElementById('basic-salary').parentNode.classList.add('error');
        isValid = false;
    } else {
        document.getElementById('basic-salary').parentNode.classList.remove('error');
    }

    // 奖金校验（不能为负）
    if (bonus && parseFloat(bonus) < 0) {
        document.getElementById('bonus').parentNode.classList.add('error');
        isValid = false;
    } else {
        document.getElementById('bonus').parentNode.classList.remove('error');
    }

    // 扣除项校验（不能为负）
    if (deduction && parseFloat(deduction) < 0) {
        document.getElementById('deduction').parentNode.classList.add('error');
        isValid = false;
    } else {
        document.getElementById('deduction').parentNode.classList.remove('error');
    }

    return isValid;
}

/**
 * 保存薪资（新增/编辑）
 */
function saveSalary() {
    // 表单校验
    if (!validateSalaryForm()) {
        showMessage('表单填写有误，请检查后重试', false);
        return;
    }

    // 获取表单数据
    const salaryId = document.getElementById('salary-id').value;
    const salaryData = {
        empId: parseInt(document.getElementById('emp-id').value),
        salaryMonth: document.getElementById('salary-month').value,
        basicSalary: parseFloat(document.getElementById('basic-salary').value),
        bonus: parseFloat(document.getElementById('bonus').value) || 0,
        deduction: parseFloat(document.getElementById('deduction').value) || 0,
        totalSalary: parseFloat(document.getElementById('total-salary').value)
    };

    // 编辑模式添加ID
    if (salaryId) {
        salaryData.id = parseInt(salaryId);
    }

    // 请求配置
    const requestConfig = {
        method: salaryId ? 'PUT' : 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        },
        body: JSON.stringify(salaryData)
    };

    // 发送请求
    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.salaries}`, requestConfig)
        .then(response => {
            if (!response.ok) throw new Error('操作失败');
            return response.json();
        })
        .then(data => {
            if (data.code === 1) {
                showMessage(data.msg || (salaryId ? '修改薪资成功' : '新增薪资成功'), true);
                closeSalaryModal();
                loadSalaryData(); // 重新加载数据
            } else {
                throw new Error(data.msg || (salaryId ? '修改薪资失败' : '新增薪资失败'));
            }
        })
        .catch(error => {
            showMessage(error.message, false);
            console.error('保存薪资失败：', error);
        });
}

/**
 * 编辑薪资
 * @param {String|Number} salaryId 薪资ID
 */
function editSalary(salaryId) {
    showSalaryModal(salaryId);
}

/**
 * 删除薪资
 * @param {String|Number} salaryId 薪资ID
 */
function deleteSalary(salaryId) {
    if (!confirm('确定要删除该薪资记录吗？删除后不可恢复！')) return;

    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.salaries}/${salaryId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': localStorage.getItem('token') || ''
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('删除失败');
            return response.json();
        })
        .then(data => {
            if (data.code === 1) {
                showMessage(data.msg || '删除薪资成功', true);
                loadSalaryData();
            } else {
                throw new Error(data.msg || '删除薪资失败');
            }
        })
        .catch(error => {
            showMessage(error.message, false);
            console.error('删除薪资失败：', error);
        });
}

/**
 * 导出薪资数据
 */
function exportSalaryData() {
    // 获取筛选条件
    const empId = document.getElementById('emp-id-search').value.trim();

    // 构造导出URL
    let url = `${API_CONFIG.baseUrl}${API_CONFIG.export}`;
    const params = [];

    if (empId) {
        params.push(`empId=${encodeURIComponent(empId)}`);
    }

    if (params.length > 0) {
        url += '?' + params.join('&');
    }

    // 创建下载链接并触发下载
    const link = document.createElement('a');
    link.href = url;
    link.download = `薪资数据_${new Date().getTime()}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showMessage('正在导出数据，请稍候...', true);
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
