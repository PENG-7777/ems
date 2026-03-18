package com.itheima.ems.dto;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 部门统计数据DTO
 */
@Data
public class DepartmentStatisticsDTO {
    private Integer deptId;         // 部门ID
    private String deptName;        // 部门名称
    private Integer empCount;       // 员工数量
    private Integer maleCount;      // 男性员工数量
    private Integer femaleCount;    // 女性员工数量
    private Integer otherGenderCount; // 其他性别员工数量
    private BigDecimal attendanceRate; // 出勤率
    private BigDecimal avgSalary;   // 平均薪资
}
