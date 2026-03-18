/**
 * 考勤管理页面专属脚本
 * 依赖：common.js
 */
let currentPage = 1;
const pageSize = 10;
let selectedIds = []; // 批量选择的ID
// 全局权限标识（管理员/部门主管/普通员工）
let isAdmin = false;
let isManager = false;
let isNormalEmployee = false;

// 页面加载初始化（确保在common.js登录检查后执行）
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 依赖common.js的登录状态检查
        const loggedIn = await Common.isLoggedIn();
        if (!loggedIn) {
            Common.redirectToLogin();
            return;
        }

        // 初始化页面配置和权限
        initPage();
        // 绑定页面交互事件
        bindEvents();
        // 加载第一页考勤数据
        loadAttendanceData(currentPage);
    } catch (error) {
        console.error('页面初始化失败:', error);
        Common.showMessage('页面加载失败，请刷新重试', false);
    }
});

/**
 * 初始化页面（权限控制核心逻辑）
 */
function initPage() {
    // 设置默认月份为当前月（前端展示用，后端暂未对接）
    const today = new Date();
    const monthValue = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const monthInput = document.getElementById('attendanceMonth');
    if (monthInput) {
        monthInput.value = monthValue;
    }

    // 加载用户信息并判断权限（依赖common.js的getCurrentUser）
    const user = Common.getCurrentUser();
    if (!user) return;

    // 显示当前用户名
    const usernameDisplay = document.getElementById('username-display');
    if (usernameDisplay) {
        usernameDisplay.textContent = user.username || user.name || '管理员';
    }

    // 权限判断（依赖common.js的hasPermission方法）
    isAdmin = !isAdmin && !isManager; // 管理员权限
    isManager = Common.hasPermission('部门主管'); // 部门主管权限
    isNormalEmployee = Common.hasPermission('管理员'); // 普通员工

    // ========== 权限控制逻辑 ==========
    const empIdInput = document.getElementById('empId');
    const exportBtn = document.getElementById('exportBtn');
    const batchDeleteBtn = document.getElementById('batchDeleteBtn');
    const checkAllCheckbox = document.getElementById('checkAll');

    // 1. 普通员工权限限制
    if (isNormalEmployee) {
        // 强制填充并禁用员工ID输入框（仅查看自身考勤）
        const empId = user.empId || user.id;
        if (empIdInput && empId) {
            empIdInput.value = empId;
            empIdInput.disabled = true;
            empIdInput.readOnly = true; // 增强禁用效果
        }
        // 隐藏所有操作按钮
        if (exportBtn) exportBtn.style.display = 'none';
        if (batchDeleteBtn) batchDeleteBtn.style.display = 'none';
        // 隐藏全选复选框
        if (checkAllCheckbox) checkAllCheckbox.style.display = 'none';
    }
    // 2. 管理员/部门主管权限（显示所有操作按钮）
    else {
        if (exportBtn) exportBtn.style.display = 'inline-block';
        if (batchDeleteBtn) batchDeleteBtn.style.display = 'inline-block';
        if (checkAllCheckbox) checkAllCheckbox.style.display = 'inline-block';
        // 确保员工ID输入框可编辑
        if (empIdInput) {
            empIdInput.disabled = false;
            empIdInput.readOnly = false;
        }
    }
}

/**
 * 绑定所有页面交互事件
 */
function bindEvents() {
    // 查询按钮事件
    const filterBtn = document.getElementById('filterBtn');
    if (filterBtn) {
        filterBtn.addEventListener('click', () => {
            currentPage = 1;
            loadAttendanceData(currentPage);
        });
    }

    // 重置按钮事件
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            const monthInput = document.getElementById('attendanceMonth');
            const empIdInput = document.getElementById('empId');
            const attStatusInput = document.getElementById('attStatus');

            // 重置月份
            if (monthInput) monthInput.value = '';
            // 重置考勤状态
            if (attStatusInput) attStatusInput.value = '';
            // 管理员/主管可重置员工ID，普通员工保留自身ID
            if (empIdInput) {
                if (isAdmin || isManager) {
                    empIdInput.value = '';
                }
            }

            currentPage = 1;
            loadAttendanceData(currentPage);
        });
    }

    // ========== 仅管理员/主管绑定操作类事件 ==========
    if (isAdmin || isManager) {
        // 导出按钮事件
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', exportAttendanceData);
        }

        // 批量删除按钮事件
        const batchDeleteBtn = document.getElementById('batchDeleteBtn');
        if (batchDeleteBtn) {
            batchDeleteBtn.addEventListener('click', batchDeleteAttendance);
        }

        // 全选复选框事件
        const checkAllCheckbox = document.getElementById('checkAll');
        if (checkAllCheckbox) {
            checkAllCheckbox.addEventListener('change', (e) => {
                const checkboxes = document.querySelectorAll('.att-check');
                checkboxes.forEach(cb => {
                    cb.checked = e.target.checked;
                    updateSelectedIds();
                });
            });
        }

        // 编辑保存按钮事件
        const saveAttendanceEditBtn = document.getElementById('saveAttendanceEdit');
        if (saveAttendanceEditBtn) {
            saveAttendanceEditBtn.addEventListener('click', saveAttendanceEdit);
        }
    }

    // 模态框关闭事件（所有角色通用）
    const modalCloseBtn = document.getElementById('attendanceModalClose');
    const modalCancelBtn = document.getElementById('attendanceModalCancel');
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', hideModal);
    }
    if (modalCancelBtn) {
        modalCancelBtn.addEventListener('click', hideModal);
    }

    // 退出登录按钮事件（所有角色通用）
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            Common.logout(); // 调用common.js的登出方法
        });
    }
}

/**
 * 加载考勤数据（分页+条件筛选）
 * @param {number} pageNum 页码
 */
function loadAttendanceData(pageNum) {
    // 校验页码有效性
    if (!pageNum || pageNum < 1) {
        pageNum = 1;
        currentPage = 1;
    }

    // 获取表格主体元素
    const tableBody = document.getElementById('attendanceTableBody');
    if (!tableBody) return;

    // 显示加载状态
    tableBody.innerHTML = `
        <tr class="loading-row">
            <td colspan="8" style="text-align: center; padding: 40px 0;">
                <div class="spinner"></div>
                <p>加载考勤数据中...</p>
            </td>
        </tr>
    `;

    // 获取筛选条件
    const empId = document.getElementById('empId')?.value.trim() || '';
    const attStatus = document.getElementById('attStatus')?.value || '';

    // 构造请求URL（匹配后端接口，移除未对接的month参数）
    let url = `/attendances/page?pageNum=${pageNum}&pageSize=${pageSize}`;
    if (empId) url += `&empId=${empId}`;
    if (attStatus) url += `&attStatus=${attStatus}`;

    // 发起请求（依赖common.js的request方法）
    Common.request(url, 'GET')
        .then(data => {
            // 校验返回数据有效性
            if (!data || !data.records || !Array.isArray(data.records)) {
                tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px 0;">暂无考勤数据</td></tr>';
                renderPagination(0, pageNum);
                return;
            }

            // 渲染表格和分页
            renderAttendanceTable(data.records);
            renderPagination(data.pages || 0, pageNum);

            // 仅管理员/主管更新选中ID列表
            if (isAdmin || isManager) {
                updateSelectedIds();
            }
        })
        .catch(error => {
            console.error('加载考勤数据失败:', error);
            tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px 0;">加载失败，请重试</td></tr>';
            renderPagination(0, pageNum);
            Common.showMessage(error.message || '数据加载失败', false);
        });
}

/**
 * 渲染考勤表格（适配权限和后端字段）
 * @param {Array} records 考勤数据列表
 */
function renderAttendanceTable(records) {
    const tableBody = document.getElementById('attendanceTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    // 无数据处理
    if (!records.length) {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px 0;">暂无考勤数据</td></tr>';
        return;
    }

    // 遍历渲染每行数据
    records.forEach(att => {
        // 考勤状态样式类
        const statusClass = att.attStatus === '正常' ? 'status-normal' : 'status-abnormal';
        // 校验考勤ID有效性
        const hasValidId = att.attId && !isNaN(Number(att.attId));
        // 仅管理员/主管显示操作按钮
        const showOperateBtn = (isAdmin || isManager) && hasValidId;

        // 创建表格行
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                ${(isAdmin || isManager) ? `<input type="checkbox" class="att-check" data-id="${att.attId || ''}">` : ''}
            </td>
            <td>${att.empId || '-'}</td>
            <td>${att.empName || '未知员工'}</td>
            <td>${att.attDate ? Common.formatDate(att.attDate) : '-'}</td>
            <td>${att.checkInTime || '-'}</td>
            <td>${att.checkOutTime || '-'}</td>
            <td><span class="status-tag ${statusClass}">${att.attStatus || '-'}</span></td>
            <td class="action-buttons">
                ${showOperateBtn ? `<button class="action-btn btn-warning edit-attendance" data-id="${att.attId}">编辑</button>` : ''}
                ${showOperateBtn ? `<button class="action-btn btn-danger delete-attendance" data-id="${att.attId}">删除</button>` : ''}
            </td>
        `;
        tableBody.appendChild(row);
    });

    // 仅管理员/主管绑定行内操作事件
    if (isAdmin || isManager) {
        bindRowEvents();
    }
}

/**
 * 绑定表格行内操作事件（仅管理员/主管）
 */
function bindRowEvents() {
    // 编辑按钮事件
    document.querySelectorAll('.edit-attendance').forEach(btn => {
        btn.addEventListener('click', async function() {
            const id = this.getAttribute('data-id');
            if (!id || isNaN(Number(id))) {
                Common.showMessage('无效的考勤ID', false);
                return;
            }
            // 加载考勤详情
            await loadAttendanceDetail(Number(id));
        });
    });

    // 删除按钮事件
    document.querySelectorAll('.delete-attendance').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            if (confirm('确定要删除这条考勤记录吗？')) {
                deleteAttendance(id);
            }
        });
    });

    // 复选框选中事件
    document.querySelectorAll('.att-check').forEach(cb => {
        cb.addEventListener('change', updateSelectedIds);
    });
}

/**
 * 加载考勤详情（编辑用，仅管理员/主管）
 * @param {number} id 考勤ID
 */
function loadAttendanceDetail(id) {
    return Common.request(`/attendances/${id}`, 'GET')
        .then(att => {
            // 填充编辑表单数据
            const attendanceIdInput = document.getElementById('attendanceId');
            const editEmpIdInput = document.getElementById('editEmpId');
            const editDateInput = document.getElementById('editDate');
            const editSignInInput = document.getElementById('editSignIn');
            const editSignOutInput = document.getElementById('editSignOut');
            const editStatusInput = document.getElementById('editStatus');

            if (attendanceIdInput) attendanceIdInput.value = att.attId || '';
            if (editEmpIdInput) editEmpIdInput.value = att.empId || '';
            if (editDateInput) editDateInput.value = att.attDate ? Common.formatDate(att.attDate) : '';
            if (editSignInInput) editSignInInput.value = att.checkInTime || '';
            if (editSignOutInput) editSignOutInput.value = att.checkOutTime || '';
            if (editStatusInput) editStatusInput.value = att.attStatus || '正常';

            // 显示编辑模态框
            showModal();
        })
        .catch(error => {
            console.error('加载考勤详情失败:', error);
            Common.showMessage('获取考勤详情失败', false);
            throw error;
        });
}

/**
 * 保存考勤编辑（仅管理员/主管）
 */
function saveAttendanceEdit() {
    // 获取表单数据
    const id = document.getElementById('attendanceId')?.value;
    const empId = document.getElementById('editEmpId')?.value;
    const date = document.getElementById('editDate')?.value;
    const checkInTime = document.getElementById('editSignIn')?.value;
    const checkOutTime = document.getElementById('editSignOut')?.value;
    const status = document.getElementById('editStatus')?.value;

    // 数据校验
    if (!id || isNaN(Number(id))) {
        Common.showMessage('考勤ID无效', false);
        return;
    }
    if (!status) {
        Common.showMessage('请选择考勤状态', false);
        return;
    }

    // 构造提交数据（匹配后端实体类字段）
    const submitData = {
        attId: parseInt(id),
        empId: empId ? parseInt(empId) : null,
        attDate: date,
        checkInTime: checkInTime || null,
        checkOutTime: checkOutTime || null,
        attStatus: status
    };

    // 发起修改请求
    Common.request('/attendances', 'PUT', submitData)
        .then(() => {
            Common.showMessage('修改成功', true);
            hideModal();
            // 重新加载当前页数据
            loadAttendanceData(currentPage);
        })
        .catch(error => {
            console.error('保存考勤编辑失败:', error);
            Common.showMessage(error.message || '修改失败', false);
        });
}

/**
 * 删除单条考勤记录（仅管理员/主管）
 * @param {number} id 考勤ID
 */
function deleteAttendance(id) {
    Common.request(`/attendances/${id}`, 'DELETE')
        .then(() => {
            Common.showMessage('删除成功', true);
            // 重新加载当前页数据
            loadAttendanceData(currentPage);
        })
        .catch(error => {
            console.error('删除考勤记录失败:', error);
            Common.showMessage(error.message || '删除失败', false);
        });
}

/**
 * 批量删除考勤记录（仅管理员/主管）
 */
function batchDeleteAttendance() {
    // 校验选中数据
    if (selectedIds.length === 0) {
        Common.showMessage('请选择要删除的记录', false);
        return;
    }

    // 确认删除
    if (confirm(`确定要删除选中的${selectedIds.length}条记录吗？`)) {
        // 转换为数字数组
        const ids = selectedIds.map(id => parseInt(id));
        // 发起批量删除请求（需后端对接 /attendances/batch 接口）
        Common.request('/attendances/batch', 'DELETE', ids)
            .then(() => {
                Common.showMessage('批量删除成功', true);
                // 清空选中ID
                selectedIds = [];
                // 重新加载当前页数据
                loadAttendanceData(currentPage);
            })
            .catch(error => {
                console.error('批量删除考勤记录失败:', error);
                Common.showMessage(error.message || '批量删除失败', false);
            });
    }
}

/**
 * 导出考勤数据（仅管理员/主管）
 */
function exportAttendanceData() {
    // 获取筛选条件
    const empId = document.getElementById('empId')?.value.trim() || '';
    const attStatus = document.getElementById('attStatus')?.value || '';
    const attendanceMonth = document.getElementById('attendanceMonth')?.value || '';

    // 构造导出URL
    let url = '/export/attendances';
    const params = [];

    if (empId) params.push(`empId=${encodeURIComponent(empId)}`);
    if (attStatus) params.push(`attStatus=${encodeURIComponent(attStatus)}`);

    // 如果选择了月份，则设置开始和结束日期
    if (attendanceMonth) {
        const [year, month] = attendanceMonth.split('-');
        const startDate = `${year}-${month}-01`;
        const endDate = `${year}-${month}-${new Date(year, month, 0).getDate()}`;
        params.push(`startDate=${startDate}`);
        params.push(`endDate=${endDate}`);
    }

    if (params.length > 0) {
        url += '?' + params.join('&');
    }

    // 使用fetch API发起导出请求，确保携带认证信息
    fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': localStorage.getItem('token') || ''
        },
        credentials: 'include'
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('导出请求失败');
            }
            return response.blob();
        })
        .then(blob => {
            // 创建下载链接
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `考勤数据_${new Date().getTime()}.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
            Common.showMessage('导出成功', true);
        })
        .catch(error => {
            console.error('导出失败:', error);
            Common.showMessage('导出失败: ' + error.message, false);
        });
}

/**
 * 更新选中的考勤ID列表（仅管理员/主管）
 */
function updateSelectedIds() {
    if (!isAdmin && !isManager) return;

    const checkboxes = document.querySelectorAll('.att-check:checked');
    selectedIds = Array.from(checkboxes)
        .map(cb => cb.getAttribute('data-id'))
        .filter(id => id && !isNaN(Number(id)));
}

/**
 * 渲染分页控件
 * @param {number} totalPages 总页数
 * @param {number} currentPage 当前页码
 */
function renderPagination(totalPages, currentPage) {
    const pagination = document.getElementById('attendancePagination');
    if (!pagination) return;
    pagination.innerHTML = '';

    // 无数据时的显示
    if (totalPages === 0) {
        pagination.innerHTML = '<li class="page-item disabled"><a class="page-link">暂无数据</a></li>';
        return;
    }

    // 上一页按钮
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="javascript:loadAttendanceData(${currentPage - 1})">上一页</a>`;
    pagination.appendChild(prevLi);

    // 页码按钮（最多显示5个）
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, startPage + 4);
    for (let i = startPage; i <= endPage; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="javascript:loadAttendanceData(${i})">${i}</a>`;
        pagination.appendChild(li);
    }

    // 下一页按钮
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="javascript:loadAttendanceData(${currentPage + 1})">下一页</a>`;
    pagination.appendChild(nextLi);
}

/**
 * 显示编辑模态框
 */
function showModal() {
    const modal = document.getElementById('attendanceModal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

/**
 * 隐藏编辑模态框
 */
function hideModal() {
    const modal = document.getElementById('attendanceModal');
    const form = document.getElementById('attendanceForm');
    if (modal) modal.classList.add('hidden');
    if (form) form.reset();
}
