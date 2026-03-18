package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.itheima.ems.entity.Employees;
import com.itheima.ems.mapper.EmployeesMapper;
import com.itheima.ems.service.EmployeesService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 员工Service实现类
 */
@Service
public class EmployeesServiceImpl extends ServiceImpl<EmployeesMapper, Employees> implements EmployeesService {

    /**
     * 分页+条件查询员工
     */
    @Override
    public IPage<Employees> getEmpByPage(Page<Employees> page, String empName, String empStatus) {
        return baseMapper.selectEmpByCondition(page, empName, empStatus);
    }

    /**
     * 批量删除员工（开启事务）
     */
    @Override
    @Transactional
    public boolean batchDeleteEmp(List<Integer> ids) {
        return removeByIds(ids);
    }
}