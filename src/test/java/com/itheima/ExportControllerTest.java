package com.itheima;

import com.itheima.ems.common.R;
import com.itheima.ems.entity.SysUser;
import com.itheima.ems.service.SysUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

/**
 * Excel导出功能测试类
 * 测试员工、薪资、考勤信息的Excel导出功能，并将文件保存到本地
 */
@SpringBootTest(classes = EmsApplication.class)
@AutoConfigureMockMvc // 启用MockMvc支持，用于模拟HTTP请求
public class ExportControllerTest {

    @Autowired
    private MockMvc mockMvc; // 用于模拟HTTP请求

    @Autowired
    private SysUserService sysUserService; // 用户服务，用于登录认证

    // 导出文件保存路径（项目根目录下的export文件夹）
    private static final String EXPORT_DIR = "export/";

    /**
     * 测试前准备：创建导出目录
     */
    @BeforeEach
    public void setUp() {
        // 1. 创建导出目录（关键：否则保存文件会报找不到路径）
        createExportDirectory();
    }

    /**
     * 创建导出目录
     */
    private void createExportDirectory() {
        File dir = new File(EXPORT_DIR);
        if (!dir.exists()) {
            boolean created = dir.mkdirs();
            assertTrue(created, "导出目录创建失败");
        }
    }

    /**
     * 测试导出员工信息Excel
     */
    @Test
    @Transactional
    public void testExportEmployees() throws Exception {
        // 模拟发送导出员工信息的GET请求，使用SecurityMockMvcRequestPostProcessors添加用户认证
        MvcResult result = mockMvc.perform(get("/export/employees")
                        .param("empName", "") // 测试空参数导出所有
                        .param("empStatus", "在职") // 测试按状态筛选
                        .with(user("admin")) // 添加用户认证信息
                        .contentType(MediaType.APPLICATION_OCTET_STREAM))
                .andExpect(status().isOk()) // 验证响应状态码200
                .andReturn();

        // 获取响应结果
        MockHttpServletResponse response = result.getResponse();

        // 保存Excel文件到本地
        String fileName = "员工信息_" + System.currentTimeMillis() + ".xlsx";
        saveResponseToFile(response, fileName);

        // 验证文件是否成功生成
        File excelFile = new File(EXPORT_DIR + fileName);
        assertTrue(excelFile.exists(), "员工信息Excel文件未生成");
        assertTrue(excelFile.length() > 0, "员工信息Excel文件为空");

        System.out.println("员工信息Excel已导出至：" + excelFile.getAbsolutePath());
    }

    /**
     * 测试导出薪资信息Excel
     */
    @Test
    @Transactional
    public void testExportSalaries() throws Exception {
        // 模拟发送导出薪资信息的GET请求
        MvcResult result = mockMvc.perform(get("/export/salaries")
                        .param("empId", "2") // 测试按员工ID筛选
                        .param("startMonth", "2025-01")
                        .param("endMonth", "2025-11")
                        .with(user("admin")) // 添加用户认证信息
                        .contentType(MediaType.APPLICATION_OCTET_STREAM))
                .andExpect(status().isOk())
                .andReturn();

        // 保存Excel文件到本地
        String fileName = "薪资信息_" + System.currentTimeMillis() + ".xlsx";
        saveResponseToFile(result.getResponse(), fileName);

        // 验证文件
        File excelFile = new File(EXPORT_DIR + fileName);
        assertTrue(excelFile.exists(), "薪资信息Excel文件未生成");
        assertTrue(excelFile.length() > 0, "薪资信息Excel文件为空");

        System.out.println("薪资信息Excel已导出至：" + excelFile.getAbsolutePath());
    }

    /**
     * 测试导出考勤信息Excel
     */
    @Test
    @Transactional
    public void testExportAttendances() throws Exception {
        // 模拟发送导出考勤信息的GET请求
        MvcResult result = mockMvc.perform(get("/export/attendances")
                        .param("empId", "1")
                        .param("attStatus", "正常")
                        .with(user("admin")) // 添加用户认证信息
                        .contentType(MediaType.APPLICATION_OCTET_STREAM))
                .andExpect(status().isOk())
                .andReturn();

        // 保存Excel文件到本地
        String fileName = "考勤信息_" + System.currentTimeMillis() + ".xlsx";
        saveResponseToFile(result.getResponse(), fileName);

        // 验证文件
        File excelFile = new File(EXPORT_DIR + fileName);
        assertTrue(excelFile.exists(), "考勤信息Excel文件未生成");
        assertTrue(excelFile.length() > 0, "考勤信息Excel文件为空");

        System.out.println("考勤信息Excel已导出至：" + excelFile.getAbsolutePath());
    }

    /**
     * 将响应内容保存为文件
     * @param response MockMvc响应对象
     * @param fileName 保存的文件名
     * @throws IOException IO异常
     */
    private void saveResponseToFile(MockHttpServletResponse response, String fileName) throws IOException {
        try (OutputStream outputStream = new FileOutputStream(EXPORT_DIR + fileName)) {
            outputStream.write(response.getContentAsByteArray());
            outputStream.flush();
        }
    }
}
