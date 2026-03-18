// 全局配置
const API_CONFIG = {
    baseUrl: '', // 后端接口根路径
    departments: '/departments'
};

// 全局变量
let currentPage = 1;
let pageSize = 10;
let totalPages = 1;
let selectedIds = []; // 选中的部门ID

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initPage();
    bindEvents();
});

/**
 * 初始化页面
 */
function initPage() {
    // 加载部门数据
    loadDepartments();
    // 显示当前用户（示例）
    const user = JSON.parse(localStorage.getItem('user') || '{"username":"管理员"}');
    document.getElementById('username-display').textContent = user.username;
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
        loadDepartments();
    });

    // 回车搜索
    document.getElementById('dept-name-search').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            currentPage = 1;
            loadDepartments();
        }
    });

    // 重置按钮
    document.getElementById('reset-btn').addEventListener('click', function() {
        document.getElementById('dept-name-search').value = '';
        currentPage = 1;
        loadDepartments();
    });

    // 添加部门按钮
    document.getElementById('add-dept-btn').addEventListener('click', function() {
        showDeptModal();
    });

    // 关闭模态框
    document.getElementById('dept-modal-close').addEventListener('click', closeDeptModal);
    document.getElementById('dept-modal-cancel').addEventListener('click', closeDeptModal);

    // 点击模态框背景关闭
    document.getElementById('dept-modal').addEventListener('click', function(e) {
        if (e.target === this) closeDeptModal();
    });

    // 保存部门
    document.getElementById('dept-modal-save').addEventListener('click', saveDepartment);

    // 全选/取消全选
    document.getElementById('select-all').addEventListener('change', function(e) {
        const isChecked = e.target.checked;
        document.querySelectorAll('.dept-select').forEach(checkbox => {
            checkbox.checked = isChecked;
        });
        updateSelectedIds();
    });

    // 批量删除
    document.getElementById('batch-delete-btn').addEventListener('click', batchDeleteDepartments);
};

/**
 * 加载部门数据
 */
function loadDepartments() {
    const tableBody = document.getElementById('dept-table-body');
    // 显示加载状态
    tableBody.innerHTML = `
        <tr class="loading-row">
            <td colspan="5">
                <div class="spinner"></div>
                <p style="margin-top: 10px;">加载部门数据中...</p>
            </td>
        </tr>
    `;

    // 构建查询参数
    const deptName = document.getElementById('dept-name-search').value.trim();
    let url = `${API_CONFIG.baseUrl}${API_CONFIG.departments}`;
    if (deptName) {
        url += `?deptName=${encodeURIComponent(deptName)}`;
    }

    // 发送请求
    fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || '' // 若有登录验证则携带token
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`请求失败，状态码：${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // 后端返回R格式：code=1成功，data为部门列表
            if (data.code !== 1) {
                throw new Error(data.msg || '加载部门数据失败');
            }
            const departments = data.data || [];
            renderDepartmentsTable(departments);
            renderPagination(); // 渲染分页
            // 重置选中状态
            selectedIds = [];
            document.getElementById('select-all').checked = false;
            document.getElementById('batch-delete-btn').disabled = true;
        })
        .catch(error => {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:40px 0;">${error.message}</td></tr>`;
            showMessage(error.message, false);
            console.error('加载部门失败：', error);
        });
}

/**
 * 渲染部门表格
 * @param {Array} departments 部门列表
 */
function renderDepartmentsTable(departments) {
    const tableBody = document.getElementById('dept-table-body');
    if (departments.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:40px 0;">暂无部门数据</td></tr>`;
        return;
    }

    // 渲染表格行
    tableBody.innerHTML = departments.map(dept => `
        <tr>
            <td><input type="checkbox" class="dept-select" data-id="${dept.deptId}"></td>
            <td>${dept.deptId || '-'}</td>
            <td>${dept.deptName || '-'}</td>
            <td class="dept-desc">${dept.deptDesc || '-'}</td>
            <td>
                <button class="action-btn edit" data-id="${dept.deptId}">编辑</button>
                <button class="action-btn delete" data-id="${dept.deptId}">删除</button>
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
    // 单选框事件
    document.querySelectorAll('.dept-select').forEach(checkbox => {
        checkbox.addEventListener('change', updateSelectedIds);
    });

    // 编辑按钮事件
    document.querySelectorAll('.action-btn.edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const deptId = this.getAttribute('data-id');
            editDepartment(deptId);
        });
    });

    // 删除按钮事件
    document.querySelectorAll('.action-btn.delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const deptId = this.getAttribute('data-id');
            deleteDepartment(deptId);
        });
    });
}

/**
 * 更新选中的部门ID
 */
function updateSelectedIds() {
    selectedIds = [];
    document.querySelectorAll('.dept-select:checked').forEach(checkbox => {
        selectedIds.push(parseInt(checkbox.getAttribute('data-id')));
    });
    // 更新批量删除按钮状态
    document.getElementById('batch-delete-btn').disabled = selectedIds.length === 0;
}

/**
 * 渲染分页控件
 */
function renderPagination() {
    const pagination = document.getElementById('dept-pagination');
    // 示例：不分页，仅显示第一页
    pagination.innerHTML = `
        <li class="page-item disabled"><a class="page-link">上一页</a></li>
        <li class="page-item active"><a class="page-link">1</a></li>
        <li class="page-item disabled"><a class="page-link">下一页</a></li>
    `;
}

/**
 * 显示部门模态框
 * @param {String|Number} deptId 部门ID（编辑时传入）
 */
function showDeptModal(deptId = null) {
    const modal = document.getElementById('dept-modal');
    const title = document.getElementById('dept-modal-title');
    const deptIdInput = document.getElementById('dept-id');
    const deptNameInput = document.getElementById('dept-name');
    const deptDescInput = document.getElementById('dept-desc');

    // 重置表单
    deptIdInput.value = '';
    deptNameInput.value = '';
    deptDescInput.value = '';

    if (deptId) {
        // 编辑模式
        title.textContent = '编辑部门';
        deptIdInput.value = deptId;

        // 获取部门详情
        fetch(`${API_CONFIG.baseUrl}${API_CONFIG.departments}/${deptId}`, {
            method: 'GET',
            headers: {
                'Authorization': localStorage.getItem('token') || ''
            }
        })
            .then(response => {
                if (!response.ok) throw new Error('获取部门信息失败');
                return response.json();
            })
            .then(data => {
                if (data.code === 1 && data.data) {
                    deptNameInput.value = data.data.deptName || '';
                    deptDescInput.value = data.data.deptDesc || '';
                } else {
                    throw new Error(data.msg || '获取部门信息失败');
                }
            })
            .catch(error => {
                showMessage(error.message, false);
                closeDeptModal();
            });
    } else {
        // 新增模式
        title.textContent = '添加部门';
    }

    // 显示模态框
    modal.classList.remove('hidden');
}

/**
 * 关闭部门模态框
 */
function closeDeptModal() {
    document.getElementById('dept-modal').classList.add('hidden');
}

/**
 * 保存部门（新增/编辑）
 */
function saveDepartment() {
    const deptId = document.getElementById('dept-id').value;
    const deptName = document.getElementById('dept-name').value.trim();
    const deptDesc = document.getElementById('dept-desc').value.trim();

    // 校验
    if (!deptName) {
        showMessage('部门名称不能为空', false);
        return;
    }

    // 构建请求参数
    const department = {
        deptName: deptName,
        deptDesc: deptDesc
    };
    if (deptId) {
        department.deptId = parseInt(deptId);
    }

    // 请求配置
    const requestConfig = {
        method: deptId ? 'PUT' : 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        },
        body: JSON.stringify(department)
    };

    // 发送请求
    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.departments}`, requestConfig)
        .then(response => {
            if (!response.ok) throw new Error('操作失败');
            return response.json();
        })
        .then(data => {
            if (data.code === 1) {
                showMessage(data.msg || (deptId ? '部门修改成功' : '部门添加成功'), true);
                closeDeptModal();
                loadDepartments(); // 重新加载数据
            } else {
                throw new Error(data.msg || (deptId ? '部门修改失败' : '部门添加失败'));
            }
        })
        .catch(error => {
            showMessage(error.message, false);
            console.error('保存部门失败：', error);
        });
}

/**
 * 编辑部门
 * @param {String|Number} deptId 部门ID
 */
function editDepartment(deptId) {
    showDeptModal(deptId);
}

/**
 * 删除单个部门
 * @param {String|Number} deptId 部门ID
 */
function deleteDepartment(deptId) {
    if (!confirm('确定要删除该部门吗？')) return;

    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.departments}/${deptId}`, {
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
                showMessage(data.msg || '部门删除成功', true);
                loadDepartments();
            } else {
                throw new Error(data.msg || '部门删除失败');
            }
        })
        .catch(error => {
            showMessage(error.message, false);
            console.error('删除部门失败：', error);
        });
}

/**
 * 批量删除部门
 */
function batchDeleteDepartments() {
    if (selectedIds.length === 0) {
        showMessage('请选择要删除的部门', false);
        return;
    }

    if (!confirm(`确定要删除选中的${selectedIds.length}个部门吗？`)) return;

    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.departments}/batch`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('token') || ''
        },
        body: JSON.stringify(selectedIds)
    })
        .then(response => {
            if (!response.ok) throw new Error('批量删除失败');
            return response.json();
        })
        .then(data => {
            if (data.code === 1) {
                showMessage(data.msg || '批量删除成功', true);
                loadDepartments();
            } else {
                throw new Error(data.msg || '批量删除失败');
            }
        })
        .catch(error => {
            showMessage(error.message, false);
            console.error('批量删除失败：', error);
        });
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
