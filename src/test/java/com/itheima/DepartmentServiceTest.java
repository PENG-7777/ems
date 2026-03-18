package com.itheima;

import com.itheima.ems.common.R;
import com.itheima.ems.entity.Department;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.DepartmentService;
import com.itheima.ems.service.SysUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * 部门管理功能测试类
 */
@SpringBootTest(classes = EmsApplication.class)
public class DepartmentServiceTest {

    @Autowired
    private DepartmentService departmentService;

    @Autowired
    private SysUserService sysUserService;

    private Integer testDeptId1;
    private Integer testDeptId2;

    /**
     * 测试前准备：用户登录认证
     */
    @BeforeEach
    public void setUp() {
        // 准备登录数据
        SysUser loginUser = new SysUser();
        loginUser.setUsername("admin");
        loginUser.setPassword("123456");

        // 执行登录
        R<SysUser> loginResult = sysUserService.login(loginUser);
        
        // 验证登录成功
        assertNotNull(loginResult);
        assertEquals(1, loginResult.getCode());
        assertNotNull(loginResult.getData());
    }

    /**
     * 测试添加部门功能
     */
    @Test
    @Transactional
    public void testAddDepartment() {
        // 准备测试数据
        Department department = new Department();
        department.setDeptName("测试部门");
        department.setDeptDesc("这是一个测试部门");

        // 执行添加操作
        boolean result = departmentService.save(department);

        // 验证结果
        assertTrue(result);
        assertNotNull(department.getDeptId());
        assertEquals("测试部门", department.getDeptName());
        assertEquals("这是一个测试部门", department.getDeptDesc());
    }

    /**
     * 测试修改部门功能
     */
    @Test
    @Transactional
    public void testUpdateDepartment() {
        // 先创建一个部门用于测试
        Department department = new Department();
        department.setDeptName("原始部门");
        department.setDeptDesc("这是原始描述");
        departmentService.save(department);
        
        Integer deptId = department.getDeptId();
        
        // 修改部门信息
        department.setDeptName("修改后的部门");
        department.setDeptDesc("这是修改后的描述");
        
        // 执行更新操作
        boolean result = departmentService.updateById(department);
        
        // 验证更新结果
        assertTrue(result);
        
        // 查询确认更新成功
        Department updatedDept = departmentService.getById(deptId);
        assertEquals("修改后的部门", updatedDept.getDeptName());
        assertEquals("这是修改后的描述", updatedDept.getDeptDesc());
    }

    /**
     * 测试删除单个部门功能
     */
    @Test
    @Transactional
    public void testDeleteDepartment() {
        // 先创建一个部门用于测试
        Department department = new Department();
        department.setDeptName("待删除部门");
        department.setDeptDesc("这个部门将被删除");
        departmentService.save(department);
        
        Integer deptId = department.getDeptId();
        
        // 执行删除操作
        boolean result = departmentService.removeById(deptId);
        
        // 验证删除结果
        assertTrue(result);
        
        // 验证部门确实已被删除
        Department deletedDept = departmentService.getById(deptId);
        assertNull(deletedDept);
    }

    /**
     * 测试批量删除部门功能
     */
    @Test
    @Transactional
    public void testBatchDeleteDepartment() {
        // 创建两个部门用于测试
        Department dept1 = new Department();
        dept1.setDeptName("批量删除部门1");
        dept1.setDeptDesc("第一个待批量删除的部门");
        departmentService.save(dept1);
        
        Department dept2 = new Department();
        dept2.setDeptName("批量删除部门2");
        dept2.setDeptDesc("第二个待批量删除的部门");
        departmentService.save(dept2);
        
        // 准备要删除的部门ID列表
        List<Integer> ids = new ArrayList<>();
        ids.add(dept1.getDeptId());
        ids.add(dept2.getDeptId());
        
        // 执行批量删除操作
        boolean result = departmentService.batchDelete(ids);
        
        // 验证批量删除结果
        assertTrue(result);
        
        // 验证部门确实已被删除
        Department deletedDept1 = departmentService.getById(dept1.getDeptId());
        Department deletedDept2 = departmentService.getById(dept2.getDeptId());
        assertNull(deletedDept1);
        assertNull(deletedDept2);
    }

    /**
     * 测试根据ID查询部门功能
     */
    @Test
    @Transactional
    public void testGetDepartmentById() {
        // 先创建一个部门用于测试
        Department department = new Department();
        department.setDeptName("查询测试部门");
        department.setDeptDesc("用于测试查询功能的部门");
        departmentService.save(department);
        
        Integer deptId = department.getDeptId();
        
        // 执行查询操作
        Department result = departmentService.getById(deptId);
        
        // 验证查询结果
        assertNotNull(result);
        assertEquals(deptId, result.getDeptId());
        assertEquals("查询测试部门", result.getDeptName());
        assertEquals("用于测试查询功能的部门", result.getDeptDesc());
    }

    /**
     * 测试查询所有部门功能
     */
    @Test
    @Transactional
    public void testGetAllDepartments() {
        // 获取删除前的部门数量
        int initialCount = departmentService.list().size();
        
        // 创建几个部门用于测试
        Department dept1 = new Department();
        dept1.setDeptName("所有部门测试1");
        dept1.setDeptDesc("第一个测试部门");
        departmentService.save(dept1);
        
        Department dept2 = new Department();
        dept2.setDeptName("所有部门测试2");
        dept2.setDeptDesc("第二个测试部门");
        departmentService.save(dept2);
        
        // 执行查询所有部门操作
        List<Department> departments = departmentService.list();
        
        // 验证查询结果
        assertNotNull(departments);
        assertTrue(departments.size() >= 2);
        
        // 检查是否包含刚创建的部门
        boolean foundDept1 = false;
        boolean foundDept2 = false;
        
        for (Department dept : departments) {
            if (dept.getDeptName().equals("所有部门测试1")) {
                foundDept1 = true;
            }
            if (dept.getDeptName().equals("所有部门测试2")) {
                foundDept2 = true;
            }
        }
        
        assertTrue(foundDept1);
        assertTrue(foundDept2);
    }
}
