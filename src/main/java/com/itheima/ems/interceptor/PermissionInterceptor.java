package com.itheima.ems.interceptor;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.SysUser;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.PrintWriter;

/**
 * 权限拦截器：根据用户角色控制接口访问权限
 */
public class PermissionInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        HttpSession session = request.getSession();
        SysUser user = (SysUser) session.getAttribute("user");

        // 1. 未登录拦截
        if (user == null) {
            response.setContentType("application/json;charset=utf-8");
            PrintWriter out = response.getWriter();
            out.write(new ObjectMapper().writeValueAsString(R.error("NOTLOGIN")));
            out.flush();
            out.close();
            return false;
        }

        // 2. 角色权限控制
        String role = user.getRole();
        String requestURI = request.getRequestURI();

        // 管理员/部门主管可访问员工管理接口，普通员工拦截
        if (requestURI.startsWith("/employee/manage") || requestURI.startsWith("/sysUser/manage")) {
            if (!"管理员".equals(role) && !"部门主管".equals(role)) {
                response.setContentType("application/json;charset=utf-8");
                PrintWriter out = response.getWriter();
                out.write(new ObjectMapper().writeValueAsString(R.error("权限不足：仅管理员/部门主管可操作")));
                out.flush();
                out.close();
                return false;
            }
        }

        // 数据统计接口权限控制：管理员和部门主管可访问
        if (requestURI.startsWith("/statistics/department")) {
            if (!"管理员".equals(role) && !"部门主管".equals(role)) {
                response.setContentType("application/json;charset=utf-8");
                PrintWriter out = response.getWriter();
                out.write(new ObjectMapper().writeValueAsString(R.error("权限不足：仅管理员/部门主管可查看统计数据")));
                out.flush();
                out.close();
                return false;
            }
        }

        // 普通员工仅可访问自己的信息接口
        if (requestURI.startsWith("/employee/myInfo") && "普通员工".equals(role)) {
            // 可扩展：校验访问的员工ID是否为当前登录用户的empId
        }

        return true; // 权限通过，放行
    }
}