package com.itheima.ems.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itheima.ems.entity.Department;
import org.apache.ibatis.annotations.Mapper;

/**
 * 部门Mapper接口
 * 继承MyBatis-Plus的BaseMapper，获得通用CRUD方法
 */
@Mapper  // 标注为MyBatis的Mapper接口
public interface DepartmentMapper extends BaseMapper<Department> {
    // 无需编写基础CRUD方法，BaseMapper已提供
}