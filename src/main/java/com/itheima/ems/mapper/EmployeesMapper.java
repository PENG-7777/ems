package com.itheima.ems.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.entity.Employees;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 员工Mapper接口
 */
@Mapper
public interface EmployeesMapper extends BaseMapper<Employees> {

    /**
     * 模糊查询员工（分页）
     * @param page 分页对象
     * @param empName 员工姓名（模糊）
     * @param empStatus 员工状态
     * @return 分页结果
     */
    IPage<Employees> selectEmpByCondition(Page<Employees> page,
                                         @Param("empName") String empName,
                                         @Param("empStatus") String empStatus);
}