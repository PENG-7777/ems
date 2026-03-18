package com.itheima;

import com.itheima.ems.common.R;
import com.itheima.ems.dto.DepartmentStatisticsDTO;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.StatisticsService;
import com.itheima.ems.service.SysUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * 数据统计功能测试类
 */
@SpringBootTest(classes = EmsApplication.class)
public class StatisticsServiceTest {

    @Autowired
    private SysUserService sysUserService;

    @Autowired
    private StatisticsService statisticsService;

    private MockHttpSession session;

    /**
     * 测试前准备：用户登录认证
     */
    @BeforeEach
    public void setUp() {
        session = new MockHttpSession();
        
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
     * 测试分页查询部门统计数据
     */
    @Test
    public void testGetDepartmentStatisticsByPage() {
        // 准备分页参数
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<DepartmentStatisticsDTO> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(1, 5);

        // 执行分页查询
        com.baomidou.mybatisplus.core.metadata.IPage<DepartmentStatisticsDTO> result = 
            statisticsService.getDepartmentStatisticsByPage(page);

        // 验证结果
        assertNotNull(result);
        assertNotNull(result.getRecords());
        assertTrue(result.getTotal() >= 0);
        assertTrue(result.getRecords().size() <= 5);
    }

    /**
     * 测试查询指定部门的性别比例
     */
    @Test
    public void testGetGenderRatioByDeptId() {
        // 使用存在的部门ID进行测试（假设部门ID为1存在）
        Integer testDeptId = 1;

        // 执行查询
        DepartmentStatisticsDTO result = statisticsService.getGenderRatioByDeptId(testDeptId);

        // 验证结果
        assertNotNull(result);
        assertEquals(testDeptId, result.getDeptId());
        assertNotNull(result.getDeptName());
        assertTrue(result.getEmpCount() >= 0);
        assertTrue(result.getMaleCount() >= 0);
        assertTrue(result.getFemaleCount() >= 0);
        assertTrue(result.getOtherGenderCount() >= 0);
    }

    /**
     * 测试查询指定部门指定时间段的出勤率
     */
    @Test
    public void testGetAttendanceRateByDeptId() {
        // 使用存在的部门ID进行测试
        Integer testDeptId = 1;
        LocalDate startDate = LocalDate.now().minusDays(30);
        LocalDate endDate = LocalDate.now();

        // 执行查询
        DepartmentStatisticsDTO result = statisticsService.getAttendanceRateByDeptId(testDeptId, startDate, endDate);

        // 验证结果
        assertNotNull(result);
        assertEquals(testDeptId, result.getDeptId());
        assertNotNull(result.getDeptName());
        assertTrue(result.getAttendanceRate().compareTo(java.math.BigDecimal.ZERO) >= 0);
        assertTrue(result.getAttendanceRate().compareTo(java.math.BigDecimal.ONE) <= 0);
    }

    /**
     * 测试查询所有部门的统计数据
     */
    @Test
    public void testGetAllDepartmentStatistics() {
        // 执行查询
        List<DepartmentStatisticsDTO> result = statisticsService.getAllDepartmentStatistics();

        // 验证结果
        assertNotNull(result);
        assertFalse(result.isEmpty());
        
        // 验证每个部门统计数据的完整性
        for (DepartmentStatisticsDTO dto : result) {
            assertNotNull(dto.getDeptId());
            assertNotNull(dto.getDeptName());
            assertTrue(dto.getEmpCount() >= 0);
            assertTrue(dto.getMaleCount() >= 0);
            assertTrue(dto.getFemaleCount() >= 0);
            assertTrue(dto.getOtherGenderCount() >= 0);
        }
    }
}
