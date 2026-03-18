// 全局变量移到最外层，确保所有函数可访问
let currentPage = 1;
let pageSize = 10;
let totalPages = 1;
let selectedIds = []; // 选中的员工ID
const API_BASE_URL = ''; // 后端接口根路径为空，匹配/employees/*

document.addEventListener('DOMContentLoaded', function() {
    // 初始化页面
    initEmployeesPage();

    // 绑定事件
    bindEvents();
});

function initEmployeesPage() {
    // 显示当前用户信息
    const user = Common.getCurrentUser();
    if (user) {
        const usernameDisplay = document.getElementById('username-display');
        if (usernameDisplay) {
            usernameDisplay.textContent = user.username || '';
        }
    }

    // 根据用户权限控制菜单显示
    controlMenuByPermission();

    // 加载部门和职位数据
    loadDepartments();
    loadPositions();

    // 加载员工数据
    loadEmployees();
}

function controlMenuByPermission() {
    const user = Common.getCurrentUser();
    if (!user) return;

    // 根据用户角色控制菜单显示
    if (user.role === 'employee') {
        // 普通员工隐藏管理菜单
        const menuDepartments = document.getElementById('menu-departments');
        const menuSalaries = document.getElementById('menu-salaries');
        const menuStatistics = document.getElementById('menu-statistics');

        if (menuDepartments) menuDepartments.style.display = 'none';
        if (menuSalaries) menuSalaries.style.display = 'none';
        if (menuStatistics) menuStatistics.style.display = 'none';
    } else if (user.role === 'hr') {
        // HR角色隐藏部分菜单
        const menuStatistics = document.getElementById('menu-statistics');
        if (menuStatistics) menuStatistics.style.display = 'none';
    }
}

function bindEvents() {
    // 退出登录
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            Common.logout();
        });
    }

    // 搜索和重置
    const searchBtn = document.getElementById('search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            currentPage = 1; // 重置到第一页
            loadEmployees();
        });
    }

    // 回车搜索
    const empNameSearch = document.getElementById('emp-name-search');
    if (empNameSearch) {
        empNameSearch.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                currentPage = 1;
                loadEmployees();
            }
        });
    }

    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            const empNameSearch = document.getElementById('emp-name-search');
            const empStatusFilter = document.getElementById('emp-status-filter');

            if (empNameSearch) empNameSearch.value = '';
            if (empStatusFilter) empStatusFilter.value = '';

            currentPage = 1;
            loadEmployees();
        });
    }

    // 添加员工
    const addEmpBtn = document.getElementById('add-emp-btn');
    if (addEmpBtn) {
        addEmpBtn.addEventListener('click', function() {
            showEmpModal();
        });
    }

    // 关闭模态框
    const empModalClose = document.getElementById('emp-modal-close');
    const empModalCancel = document.getElementById('emp-modal-cancel');

    if (empModalClose) {
        empModalClose.addEventListener('click', closeEmpModal);
    }
    if (empModalCancel) {
        empModalCancel.addEventListener('click', closeEmpModal);
    }

    // 点击模态框背景关闭
    const empModal = document.getElementById('emp-modal');
    if (empModal) {
        empModal.addEventListener('click', function(e) {
            if (e.target === this) closeEmpModal();
        });
    }

    // 保存员工信息
    const empModalSave = document.getElementById('emp-modal-save');
    if (empModalSave) {
        empModalSave.addEventListener('click', saveEmployee);
    }

    // 全选/取消全选
    const selectAll = document.getElementById('select-all');
    if (selectAll) {
        selectAll.addEventListener('change', function(e) {
            const isChecked = e.target.checked;
            const checkboxes = document.querySelectorAll('.emp-select');

            checkboxes.forEach(checkbox => {
                checkbox.checked = isChecked;
            });

            updateSelectedIds();
        });
    }

    // 导出数据（对接后端导出接口）
    const exportEmpBtn = document.getElementById('export-emp-btn');
    if (exportEmpBtn) {
        exportEmpBtn.addEventListener('click', exportEmployees);
    }

    // 批量删除
    const batchDeleteBtn = document.getElementById('batch-delete-btn');
    if (batchDeleteBtn) {
        batchDeleteBtn.addEventListener('click', batchDeleteEmployees);
    }
}

// 加载部门数据（模拟数据，如需对接真实接口可替换）
function loadDepartments() {
    // 模拟后端返回的部门数据（匹配前端下拉框）
    const defaultDepts = [
        { deptId: 1, deptName: '技术部' },
        { deptId: 2, deptName: '人事部' },
        { deptId: 3, deptName: '财务部' },
        { deptId: 4, deptName: '市场部' },
        { deptId: 5, deptName: '销售部' }
    ];

    const deptSelect = document.getElementById('emp-dept');
    if (deptSelect) {
        // 清空现有选项（保留"请选择"）
        while (deptSelect.options.length > 1) {
            deptSelect.remove(1);
        }
        defaultDepts.forEach(dept => {
            const option = document.createElement('option');
            option.value = dept.deptId;
            option.textContent = dept.deptName;
            deptSelect.appendChild(option);
        });
    }
}

// 加载职位数据（模拟数据，如需对接真实接口可替换）
function loadPositions() {
    // 模拟后端返回的职位数据（匹配前端下拉框）
    const defaultPositions = [
        { posId: 1, posName: '经理' },
        { posId: 2, posName: '主管' },
        { posId: 3, posName: '高级工程师' },
        { posId: 4, posName: '工程师' },
        { posId: 5, posName: '助理' },
        { posId: 6, posName: '实习生' }
    ];

    const posSelect = document.getElementById('emp-position');
    if (posSelect) {
        // 清空现有选项（保留"请选择"）
        while (posSelect.options.length > 1) {
            posSelect.remove(1);
        }
        defaultPositions.forEach(pos => {
            const option = document.createElement('option');
            option.value = pos.posId;
            option.textContent = pos.posName;
            posSelect.appendChild(option);
        });
    }
}

// 加载员工数据（对接后端分页接口）
function loadEmployees() {
    const tableBody = document.getElementById('employees-table-body');
    if (!tableBody) return;

    // 显示加载状态
    tableBody.innerHTML = `
        <tr class="loading-row">
            <td colspan="11" style="text-align: center; padding: 40px 0;">
                <div class="spinner"></div>
                <p class="loading-text">加载员工数据中...</p>
            </td>
        </tr>
    `;

    const empName = document.getElementById('emp-name-search')?.value || '';
    const empStatus = document.getElementById('emp-status-filter')?.value || '';

    // 构建查询参数
    const params = new URLSearchParams();
    params.append('pageNum', currentPage);
    params.append('pageSize', pageSize);
    if (empName) params.append('empName', empName);
    if (empStatus) params.append('empStatus', empStatus);

    // 调用后端分页接口
    fetch(`${API_BASE_URL}/employees/page?${params.toString()}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            // 适配后端R类型返回格式：code=1成功，data是IPage对象
            if (data.code !== 1) {
                throw new Error(data.msg || '加载员工数据失败');
            }

            // 兼容后端返回数据格式
            const result = data.data || { records: [], pages: 1 };
            const employees = result.records || [];

            renderEmployeesTable(employees);
            totalPages = result.pages || 1;
            renderPagination();

            // 重置选中状态
            selectedIds = [];
            const selectAll = document.getElementById('select-all');
            if (selectAll) selectAll.checked = false;

            const batchDeleteBtn = document.getElementById('batch-delete-btn');
            if (batchDeleteBtn) batchDeleteBtn.disabled = true;
        })
        .catch(error => {
            tableBody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 40px 0;">加载失败，请重试</td></tr>';
            Common.showMessage(error.message || '加载员工数据失败', false);
            console.error('加载员工数据失败:', error);
        });
}

// 渲染员工表格
function renderEmployeesTable(employees) {
    const tableBody = document.getElementById('employees-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (!employees || employees.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 40px 0;">没有找到匹配的员工数据</td></tr>';
        return;
    }

    employees.forEach(emp => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="emp-select" data-id="${emp.empId || emp.id}"></td>
            <td>${emp.empId || emp.id || '-'}</td>
            <td>${emp.empName || emp.name || '-'}</td>
            <td>${emp.gender || '-'}</td>
            <td>${emp.birthDate ? formatDateForInput(emp.birthDate) : '-'}</td>
            <td>${emp.phone || '-'}</td>
            <td>${getDeptNameById(emp.deptId || emp.departmentId) || '-'}</td>
            <td>${getPosNameById(emp.posId || emp.positionId) || '-'}</td>
            <td>${emp.hireDate ? formatDateForInput(emp.hireDate) : '-'}</td>
            <td><span class="status ${getStatusClass(emp.empStatus || emp.status)}">${emp.empStatus || emp.status || '-'}</span></td>
            <td>
                <div class="action-buttons-row">
                    <button class="action-btn edit" data-id="${emp.empId || emp.id}">编辑</button>
                    <button class="action-btn delete" data-id="${emp.empId || emp.id}">删除</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });

    // 绑定行内操作事件
    bindRowEvents();
}

// 绑定行内操作事件
function bindRowEvents() {
    // 单选框事件
    document.querySelectorAll('.emp-select').forEach(checkbox => {
        checkbox.addEventListener('change', updateSelectedIds);
    });

    // 编辑按钮事件
    document.querySelectorAll('.action-btn.edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const empId = this.getAttribute('data-id');
            editEmployee(empId);
        });
    });

    // 删除按钮事件
    document.querySelectorAll('.action-btn.delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const empId = this.getAttribute('data-id');
            deleteEmployee(empId);
        });
    });
}

// 更新选中的员工ID
function updateSelectedIds() {
    selectedIds = [];
    document.querySelectorAll('.emp-select:checked').forEach(checkbox => {
        selectedIds.push(checkbox.getAttribute('data-id'));
    });

    // 控制批量删除按钮状态
    const batchDeleteBtn = document.getElementById('batch-delete-btn');
    if (batchDeleteBtn) {
        batchDeleteBtn.disabled = selectedIds.length === 0;
    }
}

// 渲染分页控件
function renderPagination() {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;

    paginationContainer.innerHTML = '';

    // 上一页
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="javascript:;">上一页</a>`;
    prevLi.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            loadEmployees();
        }
    });
    paginationContainer.appendChild(prevLi);

    // 页码（最多显示10个页码，避免页码过多）
    const maxPageShow = 10;
    const startPage = Math.max(1, currentPage - Math.floor(maxPageShow/2));
    const endPage = Math.min(totalPages, startPage + maxPageShow - 1);

    for (let i = startPage; i <= endPage; i++) {
        const pageLi = document.createElement('li');
        pageLi.className = `page-item ${currentPage === i ? 'active' : ''}`;
        pageLi.innerHTML = `<a class="page-link" href="javascript:;">${i}</a>`;
        pageLi.addEventListener('click', () => {
            currentPage = i;
            loadEmployees();
        });
        paginationContainer.appendChild(pageLi);
    }

    // 下一页
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="javascript:;">下一页</a>`;
    nextLi.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            loadEmployees();
        }
    });
    paginationContainer.appendChild(nextLi);
}

// 显示员工模态框
function showEmpModal(emp = null) {
    const modal = document.getElementById('emp-modal');
    const title = document.getElementById('emp-modal-title');
    if (!modal || !title) return;

    // 重置表单
    const empForm = document.getElementById('emp-form');
    if (empForm) empForm.reset();

    const empIdInput = document.getElementById('emp-id');
    if (empIdInput) empIdInput.value = '';

    if (emp) {
        // 编辑模式
        title.textContent = '编辑员工';
        if (empIdInput) empIdInput.value = emp.empId || emp.id || '';

        const empName = document.getElementById('emp-name');
        if (empName) empName.value = emp.empName || emp.name || '';

        const empGender = document.getElementById('emp-gender');
        if (empGender) empGender.value = emp.gender || '';

        const empBirthdate = document.getElementById('emp-birthdate');
        if (empBirthdate) empBirthdate.value = emp.birthDate ? formatDateForInput(emp.birthDate) : '';

        const empIdcard = document.getElementById('emp-idcard');
        if (empIdcard) empIdcard.value = emp.idCard || emp.idcard || '';

        const empPhone = document.getElementById('emp-phone');
        if (empPhone) empPhone.value = emp.phone || '';

        const empEmail = document.getElementById('emp-email');
        if (empEmail) empEmail.value = emp.email || '';

        const empDept = document.getElementById('emp-dept');
        if (empDept) empDept.value = emp.deptId || emp.departmentId || '';

        const empPosition = document.getElementById('emp-position');
        if (empPosition) empPosition.value = emp.posId || emp.positionId || '';

        const empHiredate = document.getElementById('emp-hiredate');
        if (empHiredate) empHiredate.value = emp.hireDate ? formatDateForInput(emp.hireDate) : '';

        const empLeavedate = document.getElementById('emp-leavedate');
        if (empLeavedate) empLeavedate.value = emp.leaveDate ? formatDateForInput(emp.leaveDate) : '';

        const empStatus = document.getElementById('emp-status');
        if (empStatus) empStatus.value = emp.empStatus || emp.status || '';

        const empAddress = document.getElementById('emp-address');
        if (empAddress) empAddress.value = emp.address || '';
    } else {
        // 新增模式
        title.textContent = '添加员工';
        // 默认选中当前日期为入职日期
        const empHiredate = document.getElementById('emp-hiredate');
        if (empHiredate) empHiredate.value = new Date().toISOString().split('T')[0];
    }

    modal.classList.remove('hidden');
}

// 关闭员工模态框
function closeEmpModal() {
    const modal = document.getElementById('emp-modal');
    if (modal) modal.classList.add('hidden');
}

// 保存员工信息（新增/修改）
function saveEmployee() {
    const empId = document.getElementById('emp-id')?.value || '';
    const employee = {
        empName: document.getElementById('emp-name')?.value || '',
        gender: document.getElementById('emp-gender')?.value || '',
        birthDate: document.getElementById('emp-birthdate')?.value || '',
        idCard: document.getElementById('emp-idcard')?.value || '',
        phone: document.getElementById('emp-phone')?.value || '',
        email: document.getElementById('emp-email')?.value || '',
        deptId: document.getElementById('emp-dept')?.value || '',
        posId: document.getElementById('emp-position')?.value || '',
        hireDate: document.getElementById('emp-hiredate')?.value || '',
        leaveDate: document.getElementById('emp-leavedate')?.value || '',
        empStatus: document.getElementById('emp-status')?.value || '',
        address: document.getElementById('emp-address')?.value || ''
    };

    // 表单验证
    if (!employee.empName || !employee.phone || !employee.hireDate || !employee.empStatus) {
        Common.showMessage('请填写必填字段', false);
        return;
    }

    const url = `${API_BASE_URL}/employees`;
    const method = empId ? 'PUT' : 'POST';
    if (empId) {
        employee.empId = empId; // 修改时传递ID
    }

    // 调用后端接口
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(employee)
    })
        .then(response => response.json())
        .then(data => {
            if (data.code !== 1) {
                throw new Error(data.msg || (empId ? '修改员工失败' : '新增员工失败'));
            }
            Common.showMessage(data.msg || (empId ? '修改员工成功' : '新增员工成功'), true);
            closeEmpModal();
            loadEmployees(); // 重新加载数据
        })
        .catch(error => {
            Common.showMessage(error.message || '操作失败，请重试', false);
            console.error('保存员工失败:', error);
        });
}

// 编辑员工（根据ID查询）
function editEmployee(empId) {
    if (!empId) return;

    // 调用后端根据ID查询接口
    fetch(`${API_BASE_URL}/employees/${empId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            if (data.code !== 1) {
                throw new Error(data.msg || '获取员工信息失败');
            }
            if (data.data && (data.data.empId || data.data.id)) {
                showEmpModal(data.data); // 传递员工数据到模态框
            } else {
                Common.showMessage('员工信息不存在', false);
            }
        })
        .catch(error => {
            Common.showMessage(error.message || '获取员工信息失败', false);
            console.error('编辑员工失败:', error);
        });
}

// 删除员工（单个）
function deleteEmployee(empId) {
    if (!empId) return;

    if (!confirm('确定要删除该员工吗？此操作不可撤销！')) {
        return;
    }

    // 调用后端删除接口
    fetch(`${API_BASE_URL}/employees/${empId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            if (data.code !== 1) {
                throw new Error(data.msg || '删除员工失败');
            }
            Common.showMessage(data.msg || '删除员工成功', true);
            loadEmployees(); // 重新加载数据
        })
        .catch(error => {
            Common.showMessage(error.message || '删除失败，请重试', false);
            console.error('删除员工失败:', error);
        });
}

// 批量删除员工
function batchDeleteEmployees() {
    if (selectedIds.length === 0) {
        return;
    }

    if (!confirm(`确定要删除选中的${selectedIds.length}名员工吗？此操作不可撤销！`)) {
        return;
    }

    // 调用后端批量删除接口
    fetch(`${API_BASE_URL}/employees/batch`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(selectedIds) // 传递ID列表
    })
        .then(response => response.json())
        .then(data => {
            if (data.code !== 1) {
                throw new Error(data.msg || '批量删除失败');
            }
            Common.showMessage(data.msg || '批量删除成功', true);
            loadEmployees(); // 重新加载数据
        })
        .catch(error => {
            Common.showMessage(error.message || '批量删除失败，请重试', false);
            console.error('批量删除员工失败:', error);
        });
}

// 核心新增：导出员工数据（对接后端/export/employees接口）
function exportEmployees() {
    try {
        // 获取当前筛选条件
        const empName = document.getElementById('emp-name-search')?.value || '';
        const empStatus = document.getElementById('emp-status-filter')?.value || '';

        // 构建导出接口URL和参数
        const exportUrl = new URL(`${API_BASE_URL}/export/employees`, window.location.origin);
        if (empName) exportUrl.searchParams.append('empName', encodeURIComponent(empName));
        if (empStatus) exportUrl.searchParams.append('empStatus', encodeURIComponent(empStatus));

        // 创建隐藏的a标签触发下载
        const link = document.createElement('a');
        link.href = exportUrl.toString();
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // 提示导出成功
        Common.showMessage('开始导出员工数据，请等待下载', true);
    } catch (error) {
        Common.showMessage('导出失败：' + error.message, false);
        console.error('导出员工数据失败:', error);
    }
}

// 工具函数：格式化日期为输入框格式
function formatDateForInput(dateStr) {
    if (!dateStr) return '';
    // 兼容不同的日期格式（yyyy-MM-dd / ISOString / 时间戳）
    if (typeof dateStr === 'number') {
        dateStr = new Date(dateStr).toISOString();
    }
    if (dateStr.includes('T')) {
        return dateStr.split('T')[0];
    }
    return dateStr;
}

// 工具函数：根据部门ID获取部门名称
function getDeptNameById(deptId) {
    if (!deptId) return null;

    const deptSelect = document.getElementById('emp-dept');
    if (!deptSelect) return null;

    for (let i = 0; i < deptSelect.options.length; i++) {
        if (deptSelect.options[i].value == deptId) {
            return deptSelect.options[i].text;
        }
    }
    return null;
}

// 工具函数：根据职位ID获取职位名称
function getPosNameById(posId) {
    if (!posId) return null;

    const posSelect = document.getElementById('emp-position');
    if (!posSelect) return null;

    for (let i = 0; i < posSelect.options.length; i++) {
        if (posSelect.options[i].value == posId) {
            return posSelect.options[i].text;
        }
    }
    return null;
}

// 工具函数：获取状态样式类
function getStatusClass(status) {
    switch (status) {
        case '在职':
            return 'status-active';
        case '离职':
            return 'status-inactive';
        case '试用期':
            return 'status-probation';
        default:
            return '';
    }
}