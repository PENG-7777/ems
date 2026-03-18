package com.itheima;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.Employees;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.EmployeesService;
import com.itheima.ems.service.SysUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * 员工管理功能测试类
 */
@SpringBootTest(classes = EmsApplication.class)
public class EmployeesServiceTest {

    @Autowired
    private EmployeesService employeesService;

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
     * 测试分页+条件查询员工
     */
    @Test
    @Transactional
    public void testGetEmpByPage() {
        // 准备分页参数
        Integer pageNum = 1;
        Integer pageSize = 10;
        String empName = null; // 查询所有员工
        String empStatus = null; // 查询所有状态

        // 执行分页查询
        Page<Employees> page = new Page<>(pageNum, pageSize);
        IPage<Employees> result = employeesService.getEmpByPage(page, empName, empStatus);

        // 验证结果
        assertNotNull(result);
        assertNotNull(result.getRecords());
        assertTrue(result.getTotal() >= 0);
        assertTrue(result.getRecords().size() <= pageSize);
    }

    /**
     * 测试新增员工
     */
    @Test
    @Transactional
    public void testAddEmp() {
        // 准备测试数据
        Employees employee = new Employees();
        employee.setEmpName("测试员工");
        employee.setGender("男");
        employee.setBirthDate(LocalDate.now().minusYears(30));
        employee.setIdCard("110101199001011234");
        employee.setPhone("13800138000");
        employee.setEmail("test@company.com");
        employee.setDeptId(1); // 发部
        employee.setPosId(1); // 普级工程师
        employee.setHireDate(LocalDate.now());
        employee.setEmpStatus("在职");
        employee.setAddress("北京市朝阳区XX路XX号");

        // 执行新增操作
        boolean result = employeesService.save(employee);

        // 验证结果
        assertTrue(result);
        
        // 验证数据已保存
        Employees savedEmployee = employeesService.getById(employee.getEmpId());
        assertNotNull(savedEmployee);
        assertEquals("测试员工", savedEmployee.getEmpName());
        assertEquals("男", savedEmployee.getGender());
        assertEquals("在职", savedEmployee.getEmpStatus());
    }

    /**
     * 测试修改员工
     */
    @Test
    @Transactional
    public void testUpdateEmp() {
        // 先添加一条测试数据
        Employees employee = new Employees();
        employee.setEmpName("待修改员工");
        employee.setGender("女");
        employee.setBirthDate(LocalDate.now().minusYears(25));
        employee.setIdCard("110101199501011234");
        employee.setPhone("13800138001");
        employee.setEmail("modify@company.com");
        employee.setDeptId(2); // 产品部
        employee.setPosId(2); // 产品经理
        employee.setHireDate(LocalDate.now());
        employee.setEmpStatus("在职");
        employee.setAddress("上海市浦东新区XX路XX号");
        
        employeesService.save(employee);
        Integer empId = employee.getEmpId();

        // 修改员工信息
        employee.setEmpName("已修改员工");
        employee.setGender("男");
        employee.setPhone("13800138002");
        employee.setAddress("深圳市南山区XX路XX号");

        // 执行更新操作
        boolean result = employeesService.updateById(employee);

        // 验证结果
        assertTrue(result);

        // 验证更新成功
        Employees updatedEmployee = employeesService.getById(empId);
        assertNotNull(updatedEmployee);
        assertEquals("已修改员工", updatedEmployee.getEmpName());
        assertEquals("男", updatedEmployee.getGender());
        assertEquals("13800138002", updatedEmployee.getPhone());
        assertEquals("深圳市南山区XX路XX号", updatedEmployee.getAddress());
    }

    /**
     * 测试单个删除员工
     */
    @Test
    @Transactional
    public void testDeleteEmp() {
        // 先添加一条测试数据
        Employees employee = new Employees();
        employee.setEmpName("待删除员工");
        employee.setGender("男");
        employee.setBirthDate(LocalDate.now().minusYears(30));
        employee.setIdCard("110101199001011235");
        employee.setPhone("13800138003");
        employee.setEmail("delete@company.com");
        employee.setDeptId(1); // 发部
        employee.setPosId(1); // 级工程师
        employee.setHireDate(LocalDate.now());
        employee.setEmpStatus("在职");
        employee.setAddress("杭州市西湖区XX路XX号");
        
        employeesService.save(employee);
        Integer empId = employee.getEmpId();

        // 执行删除操作
        boolean result = employeesService.removeById(empId);

        // 验证结果
        assertTrue(result);

        // 验证数据已删除
        Employees deletedEmployee = employeesService.getById(empId);
        assertNull(deletedEmployee);
    }

    /**
     * 测试批量删除员工
     */
    @Test
    @Transactional
    public void testBatchDeleteEmp() {
        // 创建多个测试员工
        List<Integer> empIds = new ArrayList<>();
        
        for (int i = 0; i < 3; i++) {
            Employees employee = new Employees();
            employee.setEmpName("批量删除员工" + i);
            employee.setGender("男");
            employee.setBirthDate(LocalDate.now().minusYears(30));
            employee.setIdCard("11010119900101123" + (i+6));
            employee.setPhone("1380013800" + (i+4));
            employee.setEmail("batchdelete" + i + "@company.com");
            employee.setDeptId(1); // 发部
            employee.setPosId(1); // 普级工程师
            employee.setHireDate(LocalDate.now());
            employee.setEmpStatus("在职");
            employee.setAddress("北京市XX区XX路XX号" + i);
            
            employeesService.save(employee);
            empIds.add(employee.getEmpId());
        }

        // 执行批量删除操作
        boolean result = employeesService.batchDeleteEmp(empIds);

        // 验证结果
        assertTrue(result);

        // 验证所有员工都已被删除
        for (Integer empId : empIds) {
            Employees deletedEmployee = employeesService.getById(empId);
            assertNull(deletedEmployee);
        }
    }

    /**
     * 测试根据ID查询员工
     */
    @Test
    @Transactional
    public void testGetEmpById() {
        // 先添加一条测试数据
        Employees employee = new Employees();
        employee.setEmpName("查询测试员工");
        employee.setGender("女");
        employee.setBirthDate(LocalDate.now().minusYears(28));
        employee.setIdCard("110101199201011234");
        employee.setPhone("13800138004");
        employee.setEmail("query@company.com");
        employee.setDeptId(2); // 产品部
        employee.setPosId(2); // 产品经理
        employee.setHireDate(LocalDate.now());
        employee.setEmpStatus("在职");
        employee.setAddress("广州市天河区XX路XX号");

        employeesService.save(employee);
        Integer empId = employee.getEmpId();

        // 执行查询操作
        Employees result = employeesService.getById(empId);

        // 验证结果
        assertNotNull(result);
        assertEquals(empId, result.getEmpId());
        assertEquals("查询测试员工", result.getEmpName());
        assertEquals("女", result.getGender());
        assertEquals("在职", result.getEmpStatus());
    }

}
