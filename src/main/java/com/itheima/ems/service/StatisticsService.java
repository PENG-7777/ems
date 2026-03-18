package com.itheima.ems.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.dto.DepartmentStatisticsDTO;

import java.time.LocalDate;
import java.util.List;

/**
 * 数据统计服务接口
 */
public interface StatisticsService {

    /**
     * 分页查询部门统计数据
     */
    IPage<DepartmentStatisticsDTO> getDepartmentStatisticsByPage(Page<DepartmentStatisticsDTO> page);

    /**
     * 查询指定部门的性别比例
     */
    DepartmentStatisticsDTO getGenderRatioByDeptId(Integer deptId);

    /**
     * 查询指定部门指定时间段的出勤率
     */
    DepartmentStatisticsDTO getAttendanceRateByDeptId(Integer deptId, LocalDate startDate, LocalDate endDate);

    /**
     * 查询所有部门的统计数据
     */
    List<DepartmentStatisticsDTO> getAllDepartmentStatistics();

    /**
     * 查询各部门综合统计数据（员工总数、平均出勤率、平均薪资）
     */
    List<DepartmentStatisticsDTO> getDepartmentOverviewStatistics();
}
