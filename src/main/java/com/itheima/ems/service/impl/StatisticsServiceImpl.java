package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.dto.DepartmentStatisticsDTO;
import com.itheima.ems.mapper.StatisticsMapper;
import com.itheima.ems.service.StatisticsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

/**
 * 数据统计服务实现类
 */
@Service
@Slf4j
public class StatisticsServiceImpl implements StatisticsService {

    @Autowired
    private StatisticsMapper statisticsMapper;

    /**
     * 分页查询部门统计数据
     */
    @Override
    public IPage<DepartmentStatisticsDTO> getDepartmentStatisticsByPage(Page<DepartmentStatisticsDTO> page) {
        log.info("分页查询部门统计数据，页码：{}，每页条数：{}", page.getCurrent(), page.getSize());
        return statisticsMapper.selectDepartmentStatistics(page);
    }

    /**
     * 查询指定部门的性别比例
     */
    @Override
    public DepartmentStatisticsDTO getGenderRatioByDeptId(Integer deptId) {
        log.info("查询部门ID为{}的性别比例", deptId);
        return statisticsMapper.selectGenderRatioByDeptId(deptId);
    }

    /**
     * 查询指定部门指定时间段的出勤率
     */
    @Override
    public DepartmentStatisticsDTO getAttendanceRateByDeptId(Integer deptId, LocalDate startDate, LocalDate endDate) {
        log.info("查询部门ID为{}在{}至{}期间的出勤率", deptId, startDate, endDate);

        // 获取部门基础统计信息
        DepartmentStatisticsDTO stats = statisticsMapper.selectGenderRatioByDeptId(deptId);
        if (stats != null) {
            // 查询出勤率
            stats.setAttendanceRate(statisticsMapper.selectAttendanceRate(deptId, startDate, endDate));
        }
        return stats;
    }

    /**
     * 查询所有部门的统计数据
     */
    @Override
    public List<DepartmentStatisticsDTO> getAllDepartmentStatistics() {
        log.info("查询所有部门的统计数据");
        return statisticsMapper.selectAllDepartmentStatistics();
    }

    /**
     * 查询各部门综合统计数据（员工总数、平均出勤率、平均薪资）
     */
    @Override
    public List<DepartmentStatisticsDTO> getDepartmentOverviewStatistics() {
        log.info("查询各部门综合统计数据（员工总数、平均出勤率、平均薪资）");
        return statisticsMapper.selectDepartmentOverviewStatistics();
    }
}
