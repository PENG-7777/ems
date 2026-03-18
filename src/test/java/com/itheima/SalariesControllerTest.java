package com.itheima;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.itheima.ems.entity.Salaries;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
public class SalariesControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    public void setup() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    /**
     * 测试分页查询薪资（按员工ID筛选）
     */
    @Test
    public void testGetSalaryPage() throws Exception {
        mockMvc.perform(get("/salaries/page")
                        .param("pageNum", "1")
                        .param("pageSize", "10")
                        .param("empId", "1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1));
    }

    /**
     * 测试新增薪资记录
     */
    @Test
    public void testAddSalary() throws Exception {
        Salaries salary = new Salaries();
        salary.setEmpId(1);
        salary.setBasicSalary(new BigDecimal("5000"));
        salary.setPerformanceSalary(new BigDecimal("1000"));
        salary.setBonus(new BigDecimal("500"));
        salary.setDeduction(new BigDecimal("200"));
        // 不设置 real_salary 字段，因为它是计算字段
        salary.setSalaryMonth("2023-10");

        String salaryJson = objectMapper.writeValueAsString(salary);

        mockMvc.perform(post("/salaries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(salaryJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1));
    }

    /**
     * 测试修改薪资记录
     */
    @Test
    public void testUpdateSalary() throws Exception {
        // 构造一个薪资对象用于更新
        Salaries salary = new Salaries();
        salary.setSalaryId(1); // 假设要更新ID为1的记录
        salary.setEmpId(1);
        salary.setBasicSalary(new BigDecimal("5500")); // 修改基本工资
        salary.setPerformanceSalary(new BigDecimal("1200"));
        salary.setBonus(new BigDecimal("600"));
        salary.setDeduction(new BigDecimal("250"));
        // 不设置 real_salary 字段，因为它是计算字段
        salary.setSalaryMonth("2023-10");

        String salaryJson = objectMapper.writeValueAsString(salary);

        mockMvc.perform(put("/salaries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(salaryJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1));
    }

    /**
     * 测试删除薪资记录
     */
    @Test
    public void testDeleteSalary() throws Exception {
        // 注意：这里假设ID为1的薪资记录存在
        mockMvc.perform(delete("/salaries/{id}", 1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1));
    }

    /**
     * 测试根据ID查询薪资
     */
    @Test
    public void testGetSalaryById() throws Exception {
        // 注意：这里假设ID为1的薪资记录存在
        mockMvc.perform(get("/salaries/{id}", 1)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1));
    }
}
