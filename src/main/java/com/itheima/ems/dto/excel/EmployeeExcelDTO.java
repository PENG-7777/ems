package com.itheima.ems.dto.excel;

import com.alibaba.excel.annotation.ExcelProperty;
import com.itheima.ems.converter.LocalDateConverter;
import lombok.Data;
import java.time.LocalDate;

/**
 * 员工信息导出DTO
 */
@Data
public class EmployeeExcelDTO {
    @ExcelProperty(value = "员工ID", index = 0)
    private Integer empId;

    @ExcelProperty(value = "员工姓名", index = 1)
    private String empName;

    @ExcelProperty(value = "性别", index = 2)
    private String gender;

    @ExcelProperty(value = "出生日期", index = 3, converter = LocalDateConverter.class)
    private LocalDate birthDate;

    @ExcelProperty(value = "身份证号", index = 4)
    private String idCard;

    @ExcelProperty(value = "联系电话", index = 5)
    private String phone;

    @ExcelProperty(value = "电子邮箱", index = 6)
    private String email;

    @ExcelProperty(value = "所属部门ID", index = 7)
    private Integer deptId;

    @ExcelProperty(value = "职位ID", index = 8)
    private Integer posId;

    @ExcelProperty(value = "入职日期", index = 9, converter = LocalDateConverter.class)
    private LocalDate hireDate;

    @ExcelProperty(value = "离职日期", index = 10, converter = LocalDateConverter.class)
    private LocalDate leaveDate;

    @ExcelProperty(value = "员工状态", index = 11)
    private String empStatus;

    @ExcelProperty(value = "居住地址", index = 12)
    private String address;
}