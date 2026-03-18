/**
 * 通用组件加载器（统一处理侧边栏加载）
 */
const ComponentLoader = {
    // 加载侧边栏
    loadSidebar: function() {
        fetch('./components/sidebar.html')
            .then(response => {
                if (!response.ok) throw new Error('侧边栏资源未找到');
                return response.text();
            })
            .then(html => {
                const sidebarContainer = document.getElementById('sidebar-container');
                if (!sidebarContainer) return;

                // 插入侧边栏HTML
                sidebarContainer.innerHTML = html;

                // 激活当前页面菜单
                this.activateCurrentMenu();

                // 根据用户角色隐藏/显示菜单
                this.filterMenuByRole();
            })
            .catch(error => {
                console.error('加载侧边栏失败:', error);
                const sidebarContainer = document.getElementById('sidebar-container');
                if (sidebarContainer) {
                    sidebarContainer.innerHTML = `
                        <div style="padding: 20px; color: #dc3545; text-align: center;">
                            <i class="fas fa-exclamation-triangle"></i> 侧边栏加载失败
                        </div>
                    `;
                }
            });
    },

    // 激活当前页面对应的菜单
    activateCurrentMenu: function() {
        const currentPath = window.location.pathname;
        const currentPage = currentPath.split('/').pop() || 'dashboard.html';

        const menuItem = document.querySelector(`.nav-item[data-page="${currentPage}"]`);
        if (menuItem) {
            menuItem.classList.add('active');
        }
    },

    // 根据用户角色过滤菜单（修正 Permission 未定义错误）
    filterMenuByRole: function() {
        const user = Common.getCurrentUser();
        if (!user || !user.role) return;

        const role = user.role;
        const menuItems = document.querySelectorAll('.nav-item');

        menuItems.forEach(item => {
            // 获取菜单需要的权限（data-permission 属性）
            const requiredPermission = item.getAttribute('data-permission') || '';

            // 根据用户角色控制菜单显示
            switch(role) {
                case '普通员工':
                    // 普通员工仅显示个人相关菜单
                    if (['dashboard.html', 'attendance.html'].includes(item.getAttribute('data-page'))) {
                        item.style.display = 'block';
                    } else {
                        item.style.display = 'none';
                    }
                    break;
                case 'HR':
                    // HR显示员工、考勤、薪资管理
                    if (['statistics.html'].includes(item.getAttribute('data-page'))) {
                        item.style.display = 'none';
                    } else {
                        item.style.display = 'block';
                    }
                    break;
                case '管理员':
                    // 管理员显示所有菜单
                    item.style.display = 'block';
                    break;
                default:
                    // 未知角色仅显示首页
                    item.style.display = item.getAttribute('data-page') === 'dashboard.html' ? 'block' : 'none';
            }
        });
    }
};

// 页面加载时自动加载侧边栏
document.addEventListener('DOMContentLoaded', function() {
    ComponentLoader.loadSidebar();
});