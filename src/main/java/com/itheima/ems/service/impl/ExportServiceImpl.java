package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.dto.excel.AttendanceExcelDTO;
import com.itheima.ems.dto.excel.EmployeeExcelDTO;
import com.itheima.ems.dto.excel.SalaryExcelDTO;
import com.itheima.ems.entity.Attendances;
import com.itheima.ems.entity.Employees;
import com.itheima.ems.entity.Salaries;
import com.itheima.ems.mapper.AttendancesMapper;
import com.itheima.ems.mapper.EmployeesMapper;
import com.itheima.ems.mapper.SalariesMapper;
import com.itheima.ems.service.ExportService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExportServiceImpl implements ExportService {

    @Autowired
    private EmployeesMapper employeesMapper;

    @Autowired
    private SalariesMapper salariesMapper;

    @Autowired
    private AttendancesMapper attendancesMapper;

    /**
     * 员工信息导出数据处理
     */
    @Override
    public List<EmployeeExcelDTO> getEmployeeExcelData(String empName, String empStatus) {
        // 查询所有符合条件的员工（不分页）
        Page<Employees> page = new Page<>(1, Integer.MAX_VALUE);
        IPage<Employees> empPage = employeesMapper.selectEmpByCondition(page, empName, empStatus);
        
        return empPage.getRecords().stream().map(emp -> {
            EmployeeExcelDTO dto = new EmployeeExcelDTO();
            BeanUtils.copyProperties(emp, dto);
            return dto;
        }).collect(Collectors.toList());
    }

    /**
     * 薪资信息导出数据处理
     */
    @Override
    public List<SalaryExcelDTO> getSalaryExcelData(Integer empId, String startMonth, String endMonth) {
        // 查询所有符合条件的薪资记录（不分页）
        Page<Salaries> page = new Page<>(1, Integer.MAX_VALUE);
        IPage<Salaries> salaryPage = salariesMapper.selectSalaryByEmpId(page, empId);
        
        return salaryPage.getRecords().stream()
                .filter(salary -> {
                    // 月份范围过滤
                    if (startMonth != null && salary.getSalaryMonth().compareTo(startMonth) < 0) {
                        return false;
                    }
                    if (endMonth != null && salary.getSalaryMonth().compareTo(endMonth) > 0) {
                        return false;
                    }
                    return true;
                })
                .map(salary -> {
                    SalaryExcelDTO dto = new SalaryExcelDTO();
                    BeanUtils.copyProperties(salary, dto);
                    // 补充员工姓名
                    Employees emp = employeesMapper.selectById(salary.getEmpId());
                    dto.setEmpName(emp != null ? emp.getEmpName() : "未知");
                    return dto;
                }).collect(Collectors.toList());
    }

    /**
     * 考勤信息导出数据处理
     */
    @Override
    public List<AttendanceExcelDTO> getAttendanceExcelData(Integer empId, LocalDate startDate, LocalDate endDate, String attStatus) {
        // 查询所有符合条件的考勤记录（不分页）
        Page<Attendances> page = new Page<>(1, Integer.MAX_VALUE);
        IPage<Attendances> attPage = attendancesMapper.selectAttByCondition(page, empId, attStatus);
        
        return attPage.getRecords().stream()
                .filter(att -> {
                    // 日期范围过滤
                    if (startDate != null && att.getAttDate().isBefore(startDate)) {
                        return false;
                    }
                    if (endDate != null && att.getAttDate().isAfter(endDate)) {
                        return false;
                    }
                    return true;
                })
                .map(att -> {
                    AttendanceExcelDTO dto = new AttendanceExcelDTO();
                    BeanUtils.copyProperties(att, dto);
                    // 补充员工姓名
                    Employees emp = employeesMapper.selectById(att.getEmpId());
                    dto.setEmpName(emp != null ? emp.getEmpName() : "未知");
                    return dto;
                }).collect(Collectors.toList());
    }
}