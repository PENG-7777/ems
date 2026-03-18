package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.itheima.ems.entity.DepartmentHierarchy;
import com.itheima.ems.mapper.DepartmentHierarchyMapper;
import com.itheima.ems.service.DepartmentHierarchyService;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 部门层级关系Service实现
 */
@Service
public class DepartmentHierarchyServiceImpl extends ServiceImpl<DepartmentHierarchyMapper, DepartmentHierarchy> 
        implements DepartmentHierarchyService {

    @Override
    public List<Integer> getChildDeptsByParentId(Integer parentDeptId) {
        QueryWrapper<DepartmentHierarchy> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("parent_dept_id", parentDeptId);
        return baseMapper.selectList(queryWrapper).stream()
                .map(DepartmentHierarchy::getChildDeptId)
                .collect(Collectors.toList());
    }

    @Override
    public Integer getParentDeptByChildId(Integer childDeptId) {
        QueryWrapper<DepartmentHierarchy> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("child_dept_id", childDeptId);
        DepartmentHierarchy hierarchy = baseMapper.selectOne(queryWrapper);
        return hierarchy != null ? hierarchy.getParentDeptId() : null;
    }
}