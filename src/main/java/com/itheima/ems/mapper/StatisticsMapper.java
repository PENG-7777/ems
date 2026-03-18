package com.itheima.ems.mapper;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.dto.DepartmentStatisticsDTO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * 统计数据访问接口
 */
@Mapper
public interface StatisticsMapper {

    /**
     * 分页查询各部门统计数据
     */
    IPage<DepartmentStatisticsDTO> selectDepartmentStatistics(Page<DepartmentStatisticsDTO> page);

    /**
     * 查询指定部门的性别比例
     */
    DepartmentStatisticsDTO selectGenderRatioByDeptId(@Param("deptId") Integer deptId);

    /**
     * 查询指定部门指定时间段的出勤率
     */
    BigDecimal selectAttendanceRate(@Param("deptId") Integer deptId,
                                    @Param("startDate") LocalDate startDate,
                                    @Param("endDate") LocalDate endDate);

    /**
     * 查询所有部门的统计数据
     */
    List<DepartmentStatisticsDTO> selectAllDepartmentStatistics();

    /**
     * 查询各部门综合统计数据（员工总数、平均出勤率、平均薪资）
     */
    List<DepartmentStatisticsDTO> selectDepartmentOverviewStatistics();
}
