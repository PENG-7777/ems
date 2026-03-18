package com.itheima.ems.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Pattern;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("salaries")  // 对应数据库薪资表
public class Salaries {
    /** 薪资记录ID（主键，映射salary_id） */
    @TableId(value = "salary_id", type = IdType.AUTO)
    private Integer id;

    /** 员工ID（外键） */
    @NotNull(message = "员工ID不能为空")
    @Min(value = 1, message = "员工ID必须为正整数")
    private Integer empId;

    /** 基本工资（匹配basic_salary） */
    @NotNull(message = "基本工资不能为空")
    @Min(value = 0, message = "基本工资必须为非负数")
    private BigDecimal basicSalary;

    /** 绩效工资（匹配performance_salary） */
    @Min(value = 0, message = "绩效工资必须为非负数")
    private BigDecimal performanceSalary = BigDecimal.ZERO;

    /** 奖金 */
    @Min(value = 0, message = "奖金必须为非负数")
    private BigDecimal bonus = BigDecimal.ZERO;

    /** 扣除项 */
    @Min(value = 0, message = "扣除项必须为非负数")
    private BigDecimal deduction = BigDecimal.ZERO;

    /** 实发工资（计算字段，非手动赋值） */
    @TableField(exist = false)  // 数据库是计算字段，无需持久化
    private BigDecimal realSalary;

    /** 薪资月份（格式：YYYY-MM） */
    @NotBlank(message = "月份不能为空")
    @Pattern(regexp = "^\\d{4}-\\d{2}$", message = "月份格式必须为yyyy-MM")
    private String salaryMonth;

    /** 创建时间 */
    private LocalDateTime createTime;

    /** 员工姓名（非数据库字段，关联员工表） */
    @TableField(exist = false)
    private String empName;
}