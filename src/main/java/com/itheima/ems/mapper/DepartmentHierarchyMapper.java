package com.itheima.ems.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itheima.ems.entity.DepartmentHierarchy;
import org.apache.ibatis.annotations.Mapper;

/**
 * 部门层级关系Mapper
 */
@Mapper
public interface DepartmentHierarchyMapper extends BaseMapper<DepartmentHierarchy> {
}