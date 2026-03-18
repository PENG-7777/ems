package com.itheima.ems.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.common.R;
import com.itheima.ems.dto.DepartmentStatisticsDTO;
import com.itheima.ems.service.StatisticsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * 数据统计控制器
 */
@RestController
@RequestMapping("/statistics")
@Slf4j
public class StatisticsController {

    @Autowired
    private StatisticsService statisticsService;

    /**
     * 分页查询部门统计数据
     */
    @GetMapping("/department/page")
    public R<IPage<DepartmentStatisticsDTO>> getDeptStatsPage(
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {

        Page<DepartmentStatisticsDTO> page = new Page<>(pageNum, pageSize);
        IPage<DepartmentStatisticsDTO> statsPage = statisticsService.getDepartmentStatisticsByPage(page);
        return R.success(statsPage);
    }

    /**
     * 查询指定部门的性别比例
     */
    @GetMapping("/department/gender/{deptId}")
    public R<DepartmentStatisticsDTO> getGenderRatio(@PathVariable Integer deptId) {
        DepartmentStatisticsDTO stats = statisticsService.getGenderRatioByDeptId(deptId);
        return stats != null ? R.success(stats) : R.error("未找到部门统计数据");
    }

    /**
     * 查询指定部门指定时间段的出勤率
     */
    @GetMapping("/department/attendance/{deptId}")
    public R<DepartmentStatisticsDTO> getAttendanceRate(
            @PathVariable Integer deptId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {

        DepartmentStatisticsDTO stats = statisticsService.getAttendanceRateByDeptId(deptId, startDate, endDate);
        return stats != null ? R.success(stats) : R.error("未找到部门统计数据");
    }

    /**
     * 查询所有部门的统计数据
     */
    @GetMapping("/department/all")
    public R<List<DepartmentStatisticsDTO>> getAllDeptStats() {
        List<DepartmentStatisticsDTO> statsList = statisticsService.getAllDepartmentStatistics();
        return R.success(statsList);
    }

    /**
     * 查询各部门综合统计数据（员工总数、平均出勤率、平均薪资）
     */
    @GetMapping("/department/overview")
    public R<List<DepartmentStatisticsDTO>> getDepartmentOverviewStats() {
        List<DepartmentStatisticsDTO> statsList = statisticsService.getDepartmentOverviewStatistics();
        return R.success(statsList);
    }
}
