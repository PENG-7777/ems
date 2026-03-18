package com.itheima;

import com.itheima.ems.common.R;
import com.itheima.ems.entity.DepartmentHierarchy;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.DepartmentHierarchyService;
import com.itheima.ems.service.SysUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * 部门层级关系功能测试类（基于真实数据）
 */
@SpringBootTest(classes = EmsApplication.class)
public class DepartmentHierarchyServiceTest {

    @Autowired
    private DepartmentHierarchyService departmentHierarchyService;

    @Autowired
    private SysUserService sysUserService;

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
     * 测试根据父部门ID查询所有子部门ID
     */
    @Test
    @Transactional
    public void testGetChildDeptsByParentId() {

        //parent_dept_id为11的部门是"研发中心"
        List<Integer> childDepts = departmentHierarchyService.getChildDeptsByParentId(11);

        // 验证结果
        //验证返回结果不为null
        assertNotNull(childDepts);
        //验证返回的子部门数量为3个
        assertEquals(3, childDepts.size());
        //验证子部门ID为1的部门（研发部）包含在结果中
        assertTrue(childDepts.contains(1));
    }

    /**
     * 测试根据子部门ID查询父部门ID
     */
    @Test
    @Transactional
    public void testGetParentDeptByChildId() {
        // 使用真实存在的部门ID
        // 根据图片数据，child_dept_id为1的部门是"研发部"
        Integer parentDeptId = departmentHierarchyService.getParentDeptByChildId(1);

        // 验证结果
        assertNotNull(parentDeptId);
        assertEquals(Integer.valueOf(11), parentDeptId);
    }

    /**
     * 测试添加部门层级关系
     *
     */
    @Test
    @Transactional
    public void testAddHierarchy() {
        // 添加"产品部"（ID=2）作为"产品设计中心"（ID=12）的子部门
        DepartmentHierarchy hierarchy = new DepartmentHierarchy();
        hierarchy.setChildDeptId(2);  // "产品部"
        hierarchy.setParentDeptId(12); // "产品设计中心"

        // 执行添加操作
        boolean result = departmentHierarchyService.save(hierarchy);

        // 验证结果
        assertTrue(result);
        assertNotNull(hierarchy.getId());

        // 验证数据已保存
        DepartmentHierarchy savedHierarchy = departmentHierarchyService.getById(hierarchy.getId());
        assertNotNull(savedHierarchy);
        assertEquals(Integer.valueOf(2), savedHierarchy.getChildDeptId());
        assertEquals(Integer.valueOf(12), savedHierarchy.getParentDeptId());
    }

    /**
     * 测试更新部门的父部门
     */
    @Test
    @Transactional
    public void testUpdateParentDept() {
        // 先添加测试数据
        DepartmentHierarchy hierarchy = new DepartmentHierarchy();
        hierarchy.setChildDeptId(2);  // "产品部"
        hierarchy.setParentDeptId(12); // "产品设计中心"
        departmentHierarchyService.save(hierarchy);

        Integer hierarchyId = hierarchy.getId();

        // 执行更新操作（更新为另一个真实存在的父部门ID）
        hierarchy.setParentDeptId(13); // 更新为"业务中心"
        boolean result = departmentHierarchyService.updateById(hierarchy);

        // 验证结果
        assertTrue(result);

        // 验证更新成功
        DepartmentHierarchy updatedHierarchy = departmentHierarchyService.getById(hierarchyId);
        assertEquals(Integer.valueOf(13), updatedHierarchy.getParentDeptId());
    }

    /**
     * 测试删除部门的层级关系
     */
    @Test
    @Transactional
    public void testDeleteHierarchy() {
        // 先添加测试数据（使用真实存在的部门ID）
        DepartmentHierarchy hierarchy = new DepartmentHierarchy();
        hierarchy.setChildDeptId(2);  // "产品部"
        hierarchy.setParentDeptId(12); // "产品设计中心"
        departmentHierarchyService.save(hierarchy);

        Integer hierarchyId = hierarchy.getId();

        // 执行删除操作
        boolean result = departmentHierarchyService.removeById(hierarchyId);

        // 验证结果
        assertTrue(result);

        // 验证数据已删除
        DepartmentHierarchy deletedHierarchy = departmentHierarchyService.getById(hierarchyId);
        assertNull(deletedHierarchy);
    }

    /**
     * 测试查询不存在的子部门的父部门ID
     */
    @Test
    public void testGetParentDeptByNonExistentChildId() {
        // 查询不存在的子部门
        Integer parentDeptId = departmentHierarchyService.getParentDeptByChildId(99999);

        // 验证结果为null
        assertNull(parentDeptId);
    }

    /**
     * 测试查询没有子部门的父部门
     */
    @Test
    public void testGetChildDeptsByParentIdWithNoChildren() {
        // 查询没有子部门的父部门
        List<Integer> childDepts = departmentHierarchyService.getChildDeptsByParentId(99999);

        // 验证结果为空列表
        assertNotNull(childDepts);
        assertTrue(childDepts.isEmpty());
    }
}