package com.itheima.ems.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.itheima.ems.entity.Salaries;

/**
 * 薪资Service接口
 */
public interface SalariesService extends IService<Salaries> {

    /**
     * 新增薪资记录（校验唯一性）
     * @param salaries 薪资对象
     * @return 是否成功
     */
    boolean addSalary(Salaries salaries);

    /**
     * 分页查询薪资（按员工ID筛选）
     * @param page 分页对象
     * @param empId 员工ID
     * @return 分页结果
     */
    IPage<Salaries> getSalaryByPage(Page<Salaries> page, Integer empId);
}
