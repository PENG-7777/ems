package com.itheima.ems.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.itheima.ems.entity.DepartmentHierarchy;
import java.util.List;

/**
 * 部门层级关系Service
 */
public interface DepartmentHierarchyService extends IService<DepartmentHierarchy> {

    /**
     * 根据父部门ID查询所有子部门
     * @param parentDeptId 父部门ID
     * @return 子部门ID列表
     */
    List<Integer> getChildDeptsByParentId(Integer parentDeptId);

    /**
     * 根据子部门ID查询父部门
     * @param childDeptId 子部门ID
     * @return 父部门ID（null表示顶级部门）
     */
    Integer getParentDeptByChildId(Integer childDeptId);
}