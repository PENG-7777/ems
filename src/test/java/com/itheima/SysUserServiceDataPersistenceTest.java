package com.itheima;

import com.itheima.ems.common.R;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.SysUserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

/**
 * 系统用户服务测试类（保留测试数据）
 */
@SpringBootTest(classes = EmsApplication.class)
public class SysUserServiceDataPersistenceTest {

    @Autowired
    private SysUserService sysUserService;

    /**
     * 测试并保存用户数据到数据库
     */
    @Test
    public void testAndSaveUserData() {
        // 检查用户是否已经存在
        String testUsername = "admin";
        
        // 准备注册数据
        SysUser sysUser = new SysUser();
        sysUser.setUsername(testUsername);
        sysUser.setPassword("123456");
        sysUser.setRole("管理员");

        // 执行注册
        R<String> registerResult = sysUserService.register(sysUser);
        
        // 验证注册结果（即使用户已存在也应通过测试）
        assertNotNull(registerResult);
        assertTrue(registerResult.getCode() == 1 || 
                   (registerResult.getCode() == 0 && "用户名已存在".equals(registerResult.getData())));

        // 如果是新注册用户，验证注册成功
        if (registerResult.getCode() == 1) {
            System.out.println("用户注册成功");
        } else {
            System.out.println("用户已存在，跳过注册");
        }

        // 准备登录数据
        SysUser loginUser = new SysUser();
        loginUser.setUsername(testUsername);
        loginUser.setPassword("123456");

        // 执行登录
        R<SysUser> loginResult = sysUserService.login(loginUser);

        // 验证登录结果
        assertNotNull(loginResult);
        assertEquals(1, loginResult.getCode());
        assertNotNull(loginResult.getData());
        assertEquals(testUsername, loginResult.getData().getUsername());
        assertNull(loginResult.getData().getPassword());

        System.out.println("测试完成，用户数据已保存到数据库");
    }
}
