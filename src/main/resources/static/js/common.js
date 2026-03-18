/**
 * 公共工具函数
 */
const Common = {
    // 检查用户是否已登录（通过检查sessionStorage和后端验证）
    async isLoggedIn() {
        // 首先检查本地是否有用户信息
        const user = this.getCurrentUser();
        if (!user) {
            return false;
        }

        // 通过向后端发送请求验证登录状态
        return await this.validateLoginStatus();
    },

    // 验证后端登录状态
    async validateLoginStatus() {
        try {
            const response = await fetch('/user/current', {
                method: 'GET',
                credentials: 'include'
            });

            if (response.ok) {
                const result = await response.json();
                if (result.code === 1) {
                    // 更新本地存储的用户信息（可能有变化）
                    sessionStorage.setItem('user', JSON.stringify(result.data));
                    return true;
                }
            }
            // 清除无效的本地用户信息
            sessionStorage.removeItem('user');
            return false;
        } catch (error) {
            console.error('验证登录状态失败:', error);
            return false;
        }
    },

    // 获取当前登录用户信息
    getCurrentUser() {
        const userStr = sessionStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    // 检查用户权限
    hasPermission(permission) {
        const user = this.getCurrentUser();
        if (!user || !user.permissions) return false;
        return user.permissions.includes(permission) || user.permissions.includes('admin');
    },

    // 跳转到登录页
    redirectToLogin() {
        window.location.href = '/index.html';
    },

    // 退出登录
    logout() {
        fetch('/user/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        }).then(response => response.json())
            .then(data => {
                // 清除本地存储
                sessionStorage.removeItem('user');
                // 跳转到登录页
                this.redirectToLogin();
            })
            .catch(error => {
                // 即使后端登出失败，也要清除本地信息并跳转
                sessionStorage.removeItem('user');
                this.redirectToLogin();
                console.error('登出请求失败:', error);
            });
    },

    // 发送请求的封装
    request(url, method = 'GET', data = null, headers = {}) {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            },
            credentials: 'include' // 携带cookie
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        return fetch(url, options)
            .then(response => {
                // 401未授权，跳转到登录页
                if (response.status === 401) {
                    this.redirectToLogin();
                    return Promise.reject(new Error('未授权，请重新登录'));
                }
                return response.json();
            })
            .then(result => {
                if (result.code !== 1) {
                    return Promise.reject(new Error(result.msg || '操作失败'));
                }
                return result.data;
            })
            .catch(error => {
                console.error('请求错误:', error);
                throw error;
            });
    },

    // 格式化日期
    formatDate(date, format = 'yyyy-MM-dd') {
        if (!date) return '';
        if (typeof date === 'string') {
            date = new Date(date);
        }
        const o = {
            'M+': date.getMonth() + 1,
            'd+': date.getDate(),
            'h+': date.getHours(),
            'm+': date.getMinutes(),
            's+': date.getSeconds(),
            'q+': Math.floor((date.getMonth() + 3) / 3),
            'S': date.getMilliseconds()
        };
        if (/(y+)/.test(format)) {
            format = format.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length));
        }
        for (let k in o) {
            if (new RegExp('(' + k + ')').test(format)) {
                format = format.replace(RegExp.$1, (RegExp.$1.length === 1) ? (o[k]) : (('00' + o[k]).substr(('' + o[k]).length)));
            }
        }
        return format;
    },

    // 显示提示消息
    showMessage(text, isSuccess = true, containerId = 'message') {
        const messageDiv = document.getElementById(containerId);
        if (!messageDiv) return;

        messageDiv.textContent = text;
        messageDiv.className = 'message ' + (isSuccess ? 'success' : 'error');

        // 3秒后自动清除
        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = 'message';
        }, 3000);
    }
};

// 页面加载时检查登录状态
document.addEventListener('DOMContentLoaded', async function() {
    // 修正：如果不是登录页，则检查登录状态（移除重复判断）
    if (!window.location.pathname.endsWith('/index.html')) {
        // 等待登录状态验证完成
        const loggedIn = await Common.isLoggedIn();
        if (!loggedIn) {
            Common.redirectToLogin();
        }
    }
});