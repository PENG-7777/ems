package com.itheima.ems.controller;

import com.alibaba.excel.EasyExcel;
import com.itheima.ems.dto.excel.AttendanceExcelDTO;
import com.itheima.ems.dto.excel.EmployeeExcelDTO;
import com.itheima.ems.dto.excel.SalaryExcelDTO;
import com.itheima.ems.service.ExportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

/**
 * Excel导出控制器
 */
@RestController
@RequestMapping("/export")
public class ExportController {

    @Autowired
    private ExportService exportService;

    /**
     * 导出员工信息
     */
    @GetMapping("/employees")
    public void exportEmployees(HttpServletResponse response,
                                @RequestParam(required = false) String empName,
                                @RequestParam(required = false) String empStatus) throws IOException {
        // 设置响应头
        setResponseHeader(response, "员工信息");

        // 获取导出数据
        List<EmployeeExcelDTO> data = exportService.getEmployeeExcelData(empName, empStatus);

        // 写入Excel
        EasyExcel.write(response.getOutputStream(), EmployeeExcelDTO.class)
                .sheet("员工列表")
                .doWrite(data);
    }

    /**
     * 导出薪资信息
     */
    @GetMapping("/salaries")
    public void exportSalaries(HttpServletResponse response,
                               @RequestParam(required = false) Integer empId,
                               @RequestParam(required = false) String startMonth,
                               @RequestParam(required = false) String endMonth) throws IOException {
        setResponseHeader(response, "薪资信息");

        List<SalaryExcelDTO> data = exportService.getSalaryExcelData(empId, startMonth, endMonth);
        EasyExcel.write(response.getOutputStream(), SalaryExcelDTO.class)
                .sheet("薪资列表")
                .doWrite(data);
    }

    /**
     * 导出考勤信息
     */
    @GetMapping("/attendances")
    public void exportAttendances(HttpServletResponse response,
                                  @RequestParam(required = false) Integer empId,
                                  @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
                                  @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
                                  @RequestParam(required = false) String attStatus) throws IOException {
        setResponseHeader(response, "考勤信息");

        List<AttendanceExcelDTO> data = exportService.getAttendanceExcelData(empId, startDate, endDate, attStatus);
        EasyExcel.write(response.getOutputStream(), AttendanceExcelDTO.class)
                .sheet("考勤列表")
                .doWrite(data);
    }

    /**
     * 设置Excel下载响应头
     */
    private void setResponseHeader(HttpServletResponse response, String fileName) throws IOException {
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        // 文件名编码（防止中文乱码）
        String encodedFileName = URLEncoder.encode(fileName + System.currentTimeMillis(), StandardCharsets.UTF_8.name());
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION,
                "attachment;filename*=UTF-8''" + encodedFileName + ".xlsx");
    }
}
