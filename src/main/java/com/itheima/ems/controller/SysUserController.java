package com.itheima.ems.controller;

import com.itheima.ems.common.BaseContext;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.SysUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpSession;

/**
 * 系统用户控制器，处理登录、注册、登出请求
 */
@RestController
@RequestMapping("/user")
public class SysUserController {

    @Autowired
    private SysUserService sysUserService;

    /**
     * 用户登录接口
     * @param sysUser 前端传入的登录信息
     * @param session 存储登录状态
     * @return 登录结果
     */
    @PostMapping("/login")
    public R<SysUser> login(@RequestBody SysUser sysUser, HttpSession session) {
        R<SysUser> result = sysUserService.login(sysUser);
        if (result.getCode() == 1) {
            // 登录成功：将用户信息存入Session，供Filter验证
            session.setAttribute("user", result.getData());
            // 将用户ID存入BaseContext（用于后续业务获取当前用户）
            BaseContext.setCurrentId(result.getData().getUserId().longValue());
        }
        return result;
    }

    /**
     * 用户注册接口
     * @param sysUser 前端传入的注册信息
     * @return 注册结果
     */
    @PostMapping("/register")
    public R<String> register(@RequestBody SysUser sysUser) {
        return sysUserService.register(sysUser);
    }

    /**
     * 用户登出接口
     * @param session 清除登录状态
     * @return 登出结果
     */
    @PostMapping("/logout")
    public R<String> logout(HttpSession session) {
        session.removeAttribute("user");
        BaseContext.clearCurrentId();
        return R.success("登出成功");
    }

    /**
     * 获取当前登录用户信息（用于前端验证）
     */
    @GetMapping("/current")
    public R<SysUser> getCurrentUser(HttpSession session) {
        SysUser user = (SysUser) session.getAttribute("user");
        if (user == null) {
            return R.error("未登录");
        }
        user.setPassword(null); // 清除密码
        return R.success(user);
    }
}