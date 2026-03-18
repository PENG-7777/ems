package com.itheima.ems.dto.excel;

import com.alibaba.excel.annotation.ExcelProperty;
import com.itheima.ems.converter.LocalDateConverter;
import com.itheima.ems.converter.LocalTimeConverter;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * 考勤信息导出DTO
 * @ExcelProperty：Excel列属性
 * @ExcelProperty(value = "考勤ID", index = 0)：Excel列名称和索引
 * @ExcelProperty(value = "考勤日期", index = 3, converter = LocalDateConverter.class)：Excel列转换器
 */
@Data
public class AttendanceExcelDTO {
    @ExcelProperty(value = "考勤ID", index = 0)
    private Integer attId;

    @ExcelProperty(value = "员工ID", index = 1)
    private Integer empId;

    @ExcelProperty(value = "员工姓名", index = 2) // 关联查询补充
    private String empName;

    @ExcelProperty(value = "考勤日期", index = 3, converter = LocalDateConverter.class)
    private LocalDate attDate;

    @ExcelProperty(value = "考勤状态", index = 4)
    private String attStatus;

    @ExcelProperty(value = "上班时间", index = 5, converter = LocalTimeConverter.class)
    private LocalTime checkInTime;

    @ExcelProperty(value = "下班时间", index = 6, converter = LocalTimeConverter.class)
    private LocalTime checkOutTime;

    @ExcelProperty(value = "备注", index = 7)
    private String remark;
}