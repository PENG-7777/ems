package com.itheima.ems.dto.excel;

import com.alibaba.excel.annotation.ExcelProperty;
import lombok.Data;
import java.math.BigDecimal;

/**
 * 薪资信息导出DTO
 */
@Data
public class SalaryExcelDTO {
    @ExcelProperty(value = "薪资ID", index = 0)
    private Integer salaryId;

    @ExcelProperty(value = "员工ID", index = 1)
    private Integer empId;

    @ExcelProperty(value = "员工姓名", index = 2) // 关联查询补充
    private String empName;

    @ExcelProperty(value = "基本工资", index = 3)
    private BigDecimal basicSalary;

    @ExcelProperty(value = "绩效工资", index = 4)
    private BigDecimal performanceSalary;

    @ExcelProperty(value = "奖金", index = 5)
    private BigDecimal bonus;

    @ExcelProperty(value = "扣除项", index = 6)
    private BigDecimal deduction;

    @ExcelProperty(value = "实发工资", index = 7)
    private BigDecimal realSalary;

    @ExcelProperty(value = "薪资月份", index = 8)
    private String salaryMonth;
}