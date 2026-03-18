package com.itheima.ems.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.SysUser;

/**
 * 系统用户Service接口，定义业务方法
 */
public interface SysUserService extends IService<SysUser> {

    /**
     * 用户登录方法
     * @param sysUser 包含用户名和密码的用户对象
     * @return 登录结果（R类型）
     */
    R<SysUser> login(SysUser sysUser);

    /**
     * 用户注册方法
     * @param sysUser 包含注册信息的用户对象
     * @return 注册结果（R类型）
     */
    R<String> register(SysUser sysUser);
}