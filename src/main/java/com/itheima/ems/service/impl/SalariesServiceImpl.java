package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.itheima.ems.entity.Salaries;
import com.itheima.ems.mapper.SalariesMapper;
import com.itheima.ems.service.SalariesService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 薪资Service实现类
 */
@Service
public class SalariesServiceImpl extends ServiceImpl<SalariesMapper, Salaries> implements SalariesService {

    /**
     * 新增薪资记录（校验同一员工同一月份是否已存在）
     */
    @Override
    @Transactional
    public boolean addSalary(Salaries salaries) {
        Salaries existSalary = baseMapper.selectByEmpIdAndMonth(salaries.getEmpId(), salaries.getSalaryMonth());
        if (existSalary != null) {
            return false; // 已存在，新增失败
        }
        return save(salaries);
    }

    /**
     * 分页查询薪资
     */
    @Override
    public IPage<Salaries> getSalaryByPage(Page<Salaries> page, Integer empId) {
        return baseMapper.selectSalaryByEmpId(page, empId);
    }
}
