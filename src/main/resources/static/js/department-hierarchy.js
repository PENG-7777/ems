// 全局配置
const API_CONFIG = {
    baseUrl: '',
    departments: '/departments',
    hierarchy: '/department-hierarchy'
};

// 全局变量
let allDepartments = []; // 所有部门数据
let departmentHierarchy = {}; // 部门层级关系 {parentId: [childIds]}
let departmentMap = {}; // 部门映射 {deptId: department}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initPage();
    bindEvents();
});

/**
 * 初始化页面
 */
async function initPage() {
    try {
        // 显示当前用户
        const user = Common.getCurrentUser() || {"username":"管理员"};
        document.getElementById('username-display').textContent = user.username;

        // 加载部门层级数据
        await loadDepartmentHierarchy();
    } catch (error) {
        showMessage('页面初始化失败: ' + error.message, false);
        console.error('初始化失败:', error);
    }
}

/**
 * 绑定所有事件
 */
function bindEvents() {
    // 退出登录
    document.getElementById('logout-btn').addEventListener('click', function() {
        Common.logout();
    });

    // 刷新按钮
    document.getElementById('refresh-btn').addEventListener('click', function() {
        loadDepartmentHierarchy();
    });

    // 添加层级关系按钮
    document.getElementById('add-hierarchy-btn').addEventListener('click', function() {
        showHierarchyModal();
    });

    // 关闭模态框
    document.getElementById('hierarchy-modal-close').addEventListener('click', closeHierarchyModal);
    document.getElementById('hierarchy-modal-cancel').addEventListener('click', closeHierarchyModal);

    // 点击模态框背景关闭
    document.getElementById('hierarchy-modal').addEventListener('click', function(e) {
        if (e.target === this) closeHierarchyModal();
    });

    // 保存层级关系
    document.getElementById('hierarchy-modal-save').addEventListener('click', saveHierarchy);
}

/**
 * 加载部门层级数据
 */
async function loadDepartmentHierarchy() {
    const treeContainer = document.getElementById('department-tree');

    try {
        // 显示加载状态
        treeContainer.innerHTML = `
            <div class="loading-container">
                <div class="spinner"></div>
                <p>加载部门层级数据中...</p>
            </div>
        `;

        // 获取所有部门数据
        const departmentsResponse = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.departments}`, {
            headers: {
                'Authorization': localStorage.getItem('token') || ''
            }
        });

        if (!departmentsResponse.ok) {
            throw new Error('部门数据加载失败');
        }

        const departmentsData = await departmentsResponse.json();

        if (departmentsData.code !== 1) {
            throw new Error('部门数据格式错误');
        }

        // 初始化全局变量
        allDepartments = departmentsData.data || [];
        departmentMap = {};
        departmentHierarchy = {};

        // 构建部门映射
        allDepartments.forEach(dept => {
            departmentMap[dept.deptId] = dept;
        });

        // 获取所有层级关系
        await buildDepartmentHierarchy();

        // 获取顶级部门（父部门ID为null的部门）
        const topLevelDepts = getTopLevelDepartments();

        // 渲染部门树
        renderDepartmentTree(topLevelDepts);
    } catch (error) {
        treeContainer.innerHTML = `
            <div class="loading-container">
                <p style="color: #dc3545;">加载失败: ${error.message}</p>
                <button id="retry-load" class="btn btn-primary" style="margin-top: 10px;">
                    <i class="fas fa-redo"></i> 重新加载
                </button>
            </div>
        `;
        document.getElementById('retry-load').addEventListener('click', loadDepartmentHierarchy);
        showMessage('加载部门层级数据失败: ' + error.message, false);
        console.error('加载部门层级数据失败:', error);
    }
}

/**
 * 获取顶级部门（没有父部门的部门）
 */
function getTopLevelDepartments() {
    const topLevelDepts = [];

    // 查找所有作为子部门但没有父部门记录的部门
    allDepartments.forEach(dept => {
        const deptId = dept.deptId;
        let hasParent = false;

        // 检查该部门是否作为其他部门的子部门出现
        for (const parentId in departmentHierarchy) {
            if (departmentHierarchy[parentId].includes(deptId)) {
                hasParent = true;
                break;
            }
        }

        // 如果没有父部门，则为顶级部门
        if (!hasParent) {
            topLevelDepts.push(deptId);
        }
    });

    return topLevelDepts;
}

/**
 * 构建完整的部门层级关系
 */
async function buildDepartmentHierarchy() {
    // 获取所有部门的父部门信息
    for (const dept of allDepartments) {
        const deptId = dept.deptId;
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.hierarchy}/child/${deptId}/parent`, {
                headers: {
                    'Authorization': localStorage.getItem('token') || ''
                }
            });

            if (response.ok) {
                const result = await response.json();
                if (result.code === 1 && result.data !== null) {
                    const parentId = result.data;
                    if (!departmentHierarchy[parentId]) {
                        departmentHierarchy[parentId] = [];
                    }
                    departmentHierarchy[parentId].push(deptId);
                }
            }
        } catch (error) {
            console.warn(`获取部门${deptId}的父部门失败:`, error);
        }
    }
}

/**
 * 渲染部门树
 * @param {Array} topLevelDepts 顶级部门ID数组
 */
function renderDepartmentTree(topLevelDepts) {
    const treeContainer = document.getElementById('department-tree');

    if (topLevelDepts.length === 0 && Object.keys(departmentHierarchy).length === 0) {
        treeContainer.innerHTML = `
            <div class="node-empty">
                <p><i class="fas fa-info-circle"></i> 暂无部门层级关系</p>
                <p style="font-size: 14px; margin-top: 10px;">请点击"添加层级关系"按钮创建部门层级</p>
            </div>
        `;
        return;
    }

    // 构建树形结构
    const treeHtml = buildTreeHtml(topLevelDepts, 0);

    treeContainer.innerHTML = treeHtml || `
        <div class="node-empty">
            <p><i class="fas fa-info-circle"></i> 暂无部门层级关系</p>
            <p style="font-size: 14px; margin-top: 10px;">请点击"添加层级关系"按钮创建部门层级</p>
        </div>
    `;

    // 绑定节点事件
    bindNodeEvents();
}

/**
 * 递归构建树形HTML
 * @param {Array} deptIds 部门ID数组
 * @param {Number} level 层级
 * @returns {String} HTML字符串
 */
function buildTreeHtml(deptIds, level) {
    if (!deptIds || deptIds.length === 0) return '';

    let html = '';

    deptIds.forEach(deptId => {
        const dept = departmentMap[deptId];
        if (!dept) return;

        const children = departmentHierarchy[deptId] || [];
        const hasChildren = children.length > 0;

        html += `
            <div class="tree-node" data-dept-id="${deptId}">
                <div class="node-header">
                    ${hasChildren ? '<i class="fas fa-chevron-down toggle-children"></i>' : '<span class="no-children-spacer"></span>'}
                    <div class="node-info">
                        <i class="fas fa-${hasChildren ? 'folder' : 'file'}"></i>
                        <strong>${dept.deptName}</strong>
                        ${dept.deptDesc ? `<span class="dept-desc">(${dept.deptDesc})</span>` : ''}
                    </div>
                    <div class="node-actions">
                        <button class="node-action-btn edit" data-dept-id="${deptId}" title="修改父部门">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="node-action-btn delete" data-dept-id="${deptId}" title="删除层级关系">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                ${hasChildren ? `
                    <div class="node-children">
                        ${buildTreeHtml(children, level + 1)}
                    </div>
                ` : ''}
            </div>
        `;
    });

    return html;
}

/**
 * 绑定节点事件
 */
function bindNodeEvents() {
    // 编辑按钮事件
    document.querySelectorAll('.node-action-btn.edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const deptId = parseInt(this.getAttribute('data-dept-id'));
            editHierarchy(deptId);
        });
    });

    // 删除按钮事件
    document.querySelectorAll('.node-action-btn.delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const deptId = parseInt(this.getAttribute('data-dept-id'));
            deleteHierarchy(deptId);
        });
    });

    // 折叠/展开事件
    document.querySelectorAll('.toggle-children').forEach(icon => {
        icon.addEventListener('click', function() {
            const nodeHeader = this.closest('.node-header');
            const nodeChildren = nodeHeader.nextElementSibling;

            if (nodeChildren && nodeChildren.classList.contains('node-children')) {
                nodeChildren.classList.toggle('collapsed');
                this.classList.toggle('fa-chevron-down');
                this.classList.toggle('fa-chevron-right');
            }
        });
    });
}

/**
 * 显示层级关系模态框
 * @param {Number} childDeptId 子部门ID（编辑时传入）
 */
async function showHierarchyModal(childDeptId = null) {
    const modal = document.getElementById('hierarchy-modal');
    const title = document.getElementById('hierarchy-modal-title');
    const childDeptSelect = document.getElementById('child-dept-select');
    const parentDeptSelect = document.getElementById('parent-dept-select');

    try {
        // 重置表单
        document.getElementById('hierarchy-id').value = '';
        childDeptSelect.innerHTML = '<option value="">请选择子部门</option>';
        parentDeptSelect.innerHTML = '<option value="">请选择父部门（留空表示顶级部门）</option>';

        // 填充部门下拉框（排除已有关联的子部门）
        allDepartments.forEach(dept => {
            // 检查该部门是否已经是其他部门的子部门
            let isChild = false;
            for (const parentId in departmentHierarchy) {
                if (departmentHierarchy[parentId].includes(dept.deptId)) {
                    isChild = true;
                    break;
                }
            }

            const childOption = document.createElement('option');
            childOption.value = dept.deptId;
            childOption.textContent = dept.deptName;

            // 如果是编辑模式，允许选择当前子部门
            if (childDeptId && childDeptId === dept.deptId) {
                childOption.selected = true;
            }

            childDeptSelect.appendChild(childOption);

            const parentOption = document.createElement('option');
            parentOption.value = dept.deptId;
            parentOption.textContent = dept.deptName;
            parentDeptSelect.appendChild(parentOption);
        });

        if (childDeptId) {
            // 编辑模式
            title.textContent = '修改部门层级关系';
            childDeptSelect.value = childDeptId;
            childDeptSelect.disabled = true;

            // 获取当前父部门
            const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.hierarchy}/child/${childDeptId}/parent`, {
                headers: {
                    'Authorization': localStorage.getItem('token') || ''
                }
            });

            if (response.ok) {
                const result = await response.json();
                if (result.code === 1 && result.data !== null) {
                    parentDeptSelect.value = result.data;
                }
            }
        } else {
            // 新增模式
            title.textContent = '添加部门层级关系';
            childDeptSelect.disabled = false;
        }

        // 显示模态框
        modal.classList.remove('hidden');
    } catch (error) {
        showMessage('加载模态框数据失败: ' + error.message, false);
        console.error('加载模态框数据失败:', error);
    }
}

/**
 * 关闭层级关系模态框
 */
function closeHierarchyModal() {
    document.getElementById('hierarchy-modal').classList.add('hidden');
}

/**
 * 保存层级关系（新增/编辑）
 */
async function saveHierarchy() {
    const childDeptId = document.getElementById('child-dept-select').value;
    const parentDeptId = document.getElementById('parent-dept-select').value;

    // 校验
    if (!childDeptId) {
        showMessage('请选择子部门', false);
        return;
    }

    try {
        let response;
        const isEdit = document.getElementById('child-dept-select').disabled;

        if (isEdit) {
            // 编辑模式 - 更新父部门
            const urlParams = new URLSearchParams();
            urlParams.append('newParentDeptId', parentDeptId || '');

            response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.hierarchy}/child/${childDeptId}/parent?${urlParams.toString()}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': localStorage.getItem('token') || ''
                }
            });
        } else {
            // 新增模式 - 添加层级关系
            // 检查是否已存在该子部门的层级关系
            const checkResponse = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.hierarchy}/child/${childDeptId}/parent`, {
                headers: {
                    'Authorization': localStorage.getItem('token') || ''
                }
            });

            if (checkResponse.ok) {
                const checkResult = await checkResponse.json();
                if (checkResult.code === 1 && checkResult.data !== null) {
                    showMessage('该部门已存在层级关系，请勿重复添加', false);
                    return;
                }
            }

            response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.hierarchy}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': localStorage.getItem('token') || ''
                },
                body: JSON.stringify({
                    childDeptId: parseInt(childDeptId),
                    parentDeptId: parentDeptId ? parseInt(parentDeptId) : null
                })
            });
        }

        if (!response.ok) {
            throw new Error('请求失败');
        }

        const result = await response.json();

        if (result.code === 1) {
            showMessage(result.msg || (isEdit ? '层级关系更新成功' : '层级关系添加成功'), true);
            closeHierarchyModal();
            loadDepartmentHierarchy(); // 重新加载数据
        } else {
            throw new Error(result.msg || (isEdit ? '层级关系更新失败' : '层级关系添加失败'));
        }
    } catch (error) {
        showMessage('操作失败: ' + error.message, false);
        console.error('保存层级关系失败:', error);
    }
}

/**
 * 编辑层级关系
 * @param {Number} childDeptId 子部门ID
 */
function editHierarchy(childDeptId) {
    showHierarchyModal(childDeptId);
}

/**
 * 删除层级关系
 * @param {Number} childDeptId 子部门ID
 */
async function deleteHierarchy(childDeptId) {
    if (!confirm('确定要删除该部门的层级关系吗？')) return;

    try {
        const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.hierarchy}/child/${childDeptId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': localStorage.getItem('token') || ''
            }
        });

        if (!response.ok) {
            throw new Error('删除失败');
        }

        const result = await response.json();

        if (result.code === 1) {
            showMessage(result.msg || '层级关系删除成功', true);
            loadDepartmentHierarchy(); // 重新加载数据
        } else {
            throw new Error(result.msg || '层级关系删除失败');
        }
    } catch (error) {
        showMessage('删除失败: ' + error.message, false);
        console.error('删除层级关系失败:', error);
    }
}

/**
 * 显示消息提示
 * @param {String} text 提示文本
 * @param {Boolean} isSuccess 是否成功
 */
function showMessage(text, isSuccess = true) {
    Common.showMessage(text, isSuccess, 'message');
}
