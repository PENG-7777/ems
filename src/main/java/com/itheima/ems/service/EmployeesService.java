package com.itheima.ems.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.itheima.ems.entity.Employees;

import java.util.List;

/**
 * 员工Service接口
 */
public interface EmployeesService extends IService<Employees> {

    /**
     * 分页+条件查询员工
     * @param page 分页对象
     * @param empName 员工姓名
     * @param empStatus 员工状态
     * @return 分页结果
     */
    IPage<Employees> getEmpByPage(Page<Employees> page, String empName, String empStatus);

    /**
     * 批量删除员工
     * @param ids 员工ID列表
     * @return 是否成功
     */
    boolean batchDeleteEmp(List<Integer> ids);
}