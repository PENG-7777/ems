package com.itheima.ems.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.itheima.ems.entity.Department;
import java.util.List;

/**
 * 部门Service接口
 * 继承MyBatis-Plus的IService，获得Service层通用CRUD方法
 */
public interface DepartmentService extends IService<Department> {

    /**
     * 批量删除部门
     * @param ids 部门ID列表
     * @return 是否删除成功
     */
    boolean batchDelete(List<Integer> ids);
}