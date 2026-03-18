package com.itheima.ems.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.entity.Salaries;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

/**
 * 薪资Mapper接口
 */
@Mapper
public interface SalariesMapper extends BaseMapper<Salaries> {

    /**
     * 根据员工ID和月份查询薪资（修复：参数名改为salaryMonth，匹配业务层）
     */
    @Select("SELECT " +
            "s.salary_id AS id, " +
            "s.emp_id AS empId, " +
            "s.basic_salary AS basicSalary, " +
            "s.performance_salary AS performanceSalary, " +
            "s.bonus, " +
            "s.deduction, " +
            "s.real_salary AS realSalary, " +
            "s.salary_month AS salaryMonth, " +
            "s.create_time AS createTime, " +
            "e.emp_name AS empName " + // 关联员工姓名
            "FROM salaries s " +
            "LEFT JOIN employees e ON s.emp_id = e.emp_id " + // 修复：e.id → e.emp_id
            "WHERE s.emp_id = #{empId} AND s.salary_month = #{salaryMonth}")
    Salaries selectByEmpIdAndMonth(
            @Param("empId") Integer empId,
            @Param("salaryMonth") String salaryMonth // 修复：month → salaryMonth
    );

    /**
     * 分页查询薪资（支持按员工ID筛选，修复关联字段+完整字段映射）
     */
    @Select("SELECT " +
            "s.salary_id AS id, " +
            "s.emp_id AS empId, " +
            "s.basic_salary AS basicSalary, " +
            "s.performance_salary AS performanceSalary, " +
            "s.bonus, " +
            "s.deduction, " +
            "s.real_salary AS realSalary, " +
            "s.salary_month AS salaryMonth, " +
            "s.create_time AS createTime, " +
            "IFNULL(e.emp_name, '未知员工') AS empName " +
            "FROM salaries s " +
            "LEFT JOIN employees e ON s.emp_id = e.emp_id " + // 修复：e.id → e.emp_id
            "WHERE (#{empId} IS NULL OR s.emp_id = #{empId}) " +
            "ORDER BY s.salary_month DESC, s.create_time DESC")
    IPage<Salaries> selectSalaryByEmpId(Page<Salaries> page, @Param("empId") Integer empId);
}