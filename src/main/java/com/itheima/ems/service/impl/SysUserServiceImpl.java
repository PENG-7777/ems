package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.mapper.SysUserMapper;
import com.itheima.ems.service.SysUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;

/**
 * 系统用户Service实现类，处理具体业务逻辑
 */
@Service
public class SysUserServiceImpl extends ServiceImpl<SysUserMapper, SysUser> implements SysUserService {

    @Autowired
    private SysUserMapper sysUserMapper;

    /**
     * BCrypt密码加密器，用于密码加密和验证
     */
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    /**
     * 用户登录逻辑：验证用户名、密码、账号状态
     */
    @Override
    public R<SysUser> login(SysUser sysUser) {
        // 1. 校验参数非空
        String username = sysUser.getUsername();
        String password = sysUser.getPassword();
        if (!StringUtils.hasText(username) || !StringUtils.hasText(password)) {
            return R.error("用户名或密码不能为空");
        }

        // 2. 根据用户名查询用户
        LambdaQueryWrapper<SysUser> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(SysUser::getUsername, username);
        SysUser user = sysUserMapper.selectOne(queryWrapper);

        // 3. 校验用户是否存在
        if (user == null) {
            return R.error("用户名不存在");
        }

        // 4. 校验账号是否启用
        if (user.getIsActive() == 0) {
            return R.error("账号已被禁用，请联系管理员");
        }

        // 5. 校验密码（加密对比）
        if (!passwordEncoder.matches(password, user.getPassword())) {
            return R.error("密码错误");
        }

        // 6. 登录成功（清除密码防止泄露）
        user.setPassword(null);
        return R.success(user);
    }

    /**
     * 用户注册逻辑：校验用户名唯一性、加密密码、保存用户
     */
    @Override
    public R<String> register(SysUser sysUser) {
        // 1. 校验参数非空
        String username = sysUser.getUsername();
        String password = sysUser.getPassword();
        if (!StringUtils.hasText(username) || !StringUtils.hasText(password)) {
            return R.error("用户名和密码不能为空");
        }

        // 2. 校验用户名是否已存在
        LambdaQueryWrapper<SysUser> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(SysUser::getUsername, username);
        if (sysUserMapper.exists(queryWrapper)) {
            return R.error("用户名已存在");
        }

        // 3. 设置默认值
        sysUser.setRole(StringUtils.hasText(sysUser.getRole()) ? sysUser.getRole() : "普通员工");
        sysUser.setIsActive(1); // 默认启用
        sysUser.setCreateTime(LocalDateTime.now());

        // 4. 密码加密存储
        sysUser.setPassword(passwordEncoder.encode(password));

        // 5. 保存用户
        boolean saveResult = this.save(sysUser);
        return saveResult ? R.success("注册成功") : R.error("注册失败");
    }
}