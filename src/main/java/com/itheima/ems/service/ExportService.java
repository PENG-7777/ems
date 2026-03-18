package com.itheima.ems.service;

import com.itheima.ems.dto.excel.AttendanceExcelDTO;
import com.itheima.ems.dto.excel.EmployeeExcelDTO;
import com.itheima.ems.dto.excel.SalaryExcelDTO;
import java.time.LocalDate;
import java.util.List;

/**
 * Excel导出服务接口
 */
public interface ExportService {
    // 导出员工信息
    List<EmployeeExcelDTO> getEmployeeExcelData(String empName, String empStatus);

    // 导出薪资信息
    List<SalaryExcelDTO> getSalaryExcelData(Integer empId, String startMonth, String endMonth);

    // 导出考勤信息
    List<AttendanceExcelDTO> getAttendanceExcelData(Integer empId, LocalDate startDate, LocalDate endDate, String attStatus);
}