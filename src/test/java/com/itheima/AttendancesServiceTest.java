package com.itheima;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.Attendances;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.AttendancesService;
import com.itheima.ems.service.SysUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;

/**
 * 考勤功能测试类
 */
@SpringBootTest(classes = EmsApplication.class)
public class AttendancesServiceTest {

    @Autowired
    private AttendancesService attendancesService;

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
     * 测试分页+条件查询考勤
     */
    @Test
    @Transactional
    public void testGetAttByPage() {
        // 准备分页参数
        Integer pageNum = 1;
        Integer pageSize = 10;
        Integer empId = null; // 查询所有员工
        String attStatus = null; // 查询所有状态

        // 执行分页查询
        Page<Attendances> page = new Page<>(pageNum, pageSize);
        IPage<Attendances> result = attendancesService.getAttByPage(page, empId, attStatus);

        // 验证结果
        assertNotNull(result);
        assertNotNull(result.getRecords());
        assertTrue(result.getTotal() >= 0);
        assertTrue(result.getRecords().size() <= pageSize);
    }

    /**
     * 测试新增考勤记录
     */
    @Test
    @Transactional
    public void testAddAttendance() {
        // 准备测试数据
        Attendances attendance = new Attendances();
        attendance.setEmpId(1); // 员工ID
        attendance.setAttDate(LocalDate.now()); // 当前日期
        attendance.setAttStatus("正常"); // 考勤状态
        attendance.setCheckInTime(LocalTime.now()); // 上班时间
        attendance.setCheckOutTime(LocalTime.now().plusHours(8)); // 下班时间
        attendance.setRemark("正常出勤");

        // 执行新增操作
        boolean result = attendancesService.addAttendance(attendance);

        // 验证结果
        assertTrue(result);
        
        // 验证数据已保存
        Attendances savedAttendance = attendancesService.getById(attendance.getAttId());
        assertNotNull(savedAttendance);
        assertEquals(attendance.getEmpId(), savedAttendance.getEmpId());
        assertEquals(attendance.getAttDate(), savedAttendance.getAttDate());
        assertEquals(attendance.getAttStatus(), savedAttendance.getAttStatus());
    }

    /**
     * 测试修改考勤记录
     */
    @Test
    @Transactional
    public void testUpdateAttendance() {
        // 先添加一条测试数据
        Attendances attendance = new Attendances();
        attendance.setEmpId(1);
        attendance.setAttDate(LocalDate.now());
        attendance.setAttStatus("正常");
        attendance.setCheckInTime(LocalTime.of(8, 0)); // 使用固定时间，避免动态值
        attendance.setCheckOutTime(LocalTime.of(17, 0)); // 固定下班时间
        attendance.setRemark("正常出勤");

        attendancesService.addAttendance(attendance);
        Integer attId = attendance.getAttId();

        // 确保ID已正确设置（关键！）
        assertNotNull(attId, "考勤记录ID不应为空，添加操作可能失败");

        // 修改考勤记录：使用固定的更新时间
        LocalTime updatedCheckInTime = LocalTime.of(9, 0); // 固定迟到时间
        attendance.setAttStatus("迟到");
        attendance.setCheckInTime(updatedCheckInTime);
        attendance.setRemark("因交通原因迟到");

        // 执行更新操作
        boolean result = attendancesService.updateById(attendance);

        // 验证更新操作返回结果
        assertTrue(result, "更新操作返回false，可能是实体缺少ID或记录不存在");

        // 验证更新成功
        Attendances updatedAttendance = attendancesService.getById(attId);
        assertNotNull(updatedAttendance);
        assertEquals("迟到", updatedAttendance.getAttStatus());
        // 与固定的更新时间比较，而非硬编码值
        assertEquals(updatedCheckInTime, updatedAttendance.getCheckInTime());
        assertEquals("因交通原因迟到", updatedAttendance.getRemark());
    }

    /**
     * 测试删除考勤记录
     */
    @Test
    @Transactional
    public void testDeleteAttendance() {
        // 先添加一条测试数据
        Attendances attendance = new Attendances();
        attendance.setEmpId(1);
        attendance.setAttDate(LocalDate.now());
        attendance.setAttStatus("正常");
        attendance.setCheckInTime(LocalTime.now());
        attendance.setCheckOutTime(LocalTime.now().plusHours(8));
        attendance.setRemark("正常出勤");
        
        attendancesService.addAttendance(attendance);
        Integer attId = attendance.getAttId();

        // 执行删除操作
        boolean result = attendancesService.removeById(attId);

        // 验证结果
        assertTrue(result);

        // 验证数据已删除
        Attendances deletedAttendance = attendancesService.getById(attId);
        assertNull(deletedAttendance);
    }

    /**
     * 测试根据ID查询考勤
     */
    @Test
    @Transactional
    public void testGetAttById() {
        // 先添加一条测试数据
        Attendances attendance = new Attendances();
        attendance.setEmpId(1);
        attendance.setAttDate(LocalDate.now());
        attendance.setAttStatus("正常");
        attendance.setCheckInTime(LocalTime.now());
        attendance.setCheckOutTime(LocalTime.now().plusHours(8));
        attendance.setRemark("正常出勤");
        
        attendancesService.addAttendance(attendance);
        Integer attId = attendance.getAttId();

        // 执行查询操作
        Attendances result = attendancesService.getById(attId);

        // 验证结果
        assertNotNull(result);
        assertEquals(attId, result.getAttId());
        assertEquals(1, result.getEmpId());
        assertEquals(LocalDate.now(), result.getAttDate());
        assertEquals("正常", result.getAttStatus());
    }
}
