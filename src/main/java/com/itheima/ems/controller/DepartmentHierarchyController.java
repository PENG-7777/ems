package com.itheima.ems.controller;

import com.itheima.ems.common.R;
import com.itheima.ems.entity.DepartmentHierarchy;
import com.itheima.ems.service.DepartmentHierarchyService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 部门层级关系控制层（适配R<T>返回格式）
 */
@RestController
@RequestMapping("/department-hierarchy")

public class DepartmentHierarchyController {

    @Autowired
    private DepartmentHierarchyService departmentHierarchyService;

    /**
     * 根据父部门ID查询所有子部门ID
     * @param parentDeptId 父部门ID
     * @return 包含子部门ID列表的R对象
     */
    @GetMapping("/parent/{parentDeptId}/children")

    public R<List<Integer>> getChildDeptsByParentId(@PathVariable Integer parentDeptId) {
        List<Integer> childDeptIds = departmentHierarchyService.getChildDeptsByParentId(parentDeptId);
        // 使用R.success返回数据，并通过add方法添加额外消息
        return R.success(childDeptIds).add("msg", "子部门查询成功");
    }

    /**
     * 根据子部门ID查询父部门ID
     * @param childDeptId 子部门ID
     * @return 包含父部门ID的R对象
     */
    @GetMapping("/child/{childDeptId}/parent")

    public R<Integer> getParentDeptByChildId(@PathVariable Integer childDeptId) {
        Integer parentDeptId = departmentHierarchyService.getParentDeptByChildId(childDeptId);
        return R.success(parentDeptId).add("msg", "父部门查询成功");
    }

    /**
     * 添加部门层级关系
     * @param hierarchy 层级关系对象（包含childDeptId和parentDeptId）
     * @return 操作结果的R对象
     */
    @PostMapping

    public R<String> addHierarchy(@RequestBody DepartmentHierarchy hierarchy) {
        // 校验子部门ID是否存在
        if (hierarchy.getChildDeptId() == null) {
            return R.error("子部门ID不能为空");
        }
        // 校验是否已存在该子部门的层级关系（避免重复添加）
        boolean exists = departmentHierarchyService.lambdaQuery()
                .eq(DepartmentHierarchy::getChildDeptId, hierarchy.getChildDeptId())
                .exists();
        if (exists) {
            return R.error("该部门已存在层级关系，请勿重复添加");
        }
        departmentHierarchyService.save(hierarchy);
        return R.success("层级关系添加成功");
    }

    /**
     * 更新部门的父部门
     * @param childDeptId 子部门ID
     * @param newParentDeptId 新的父部门ID
     * @return 操作结果的R对象
     */
    @PutMapping("/child/{childDeptId}/parent")

    public R<String> updateParentDept(
            @PathVariable Integer childDeptId,
            @RequestParam Integer newParentDeptId) {
        // 防止循环引用（子部门不能成为自己的祖先）
        if (isAncestor(childDeptId, newParentDeptId)) {
            return R.error("不能将子部门设置为其自身的祖先部门，会导致循环引用");
        }

        DepartmentHierarchy hierarchy = departmentHierarchyService.lambdaQuery()
                .eq(DepartmentHierarchy::getChildDeptId, childDeptId)
                .one();

        if (hierarchy == null) {
            return R.error("该部门不存在层级关系记录");
        }

        hierarchy.setParentDeptId(newParentDeptId);
        departmentHierarchyService.updateById(hierarchy);
        return R.success("父部门更新成功");
    }

    /**
     * 删除部门的层级关系
     * @param childDeptId 子部门ID
     * @return 操作结果的R对象
     */
    @DeleteMapping("/child/{childDeptId}")

    public R<String> deleteHierarchy(@PathVariable Integer childDeptId) {
        boolean isDeleted = departmentHierarchyService.lambdaUpdate()
                .eq(DepartmentHierarchy::getChildDeptId, childDeptId)
                .remove();
        
        if (isDeleted) {
            return R.success("层级关系删除成功");
        } else {
            return R.error("删除失败，该部门不存在层级关系记录");
        }
    }

    /**
     * 辅助方法：判断parentDeptId是否是childDeptId的祖先部门（防止循环引用）
     * @param childDeptId 子部门ID
     * @param parentDeptId 待设置的父部门ID
     * @return true-是祖先部门（会导致循环），false-安全
     */
    private boolean isAncestor(Integer childDeptId, Integer parentDeptId) {
        if (parentDeptId == null) {
            return false; // 顶级部门不可能是子部门的后代
        }
        // 递归查询parentDeptId的所有祖先，看是否包含childDeptId
        Integer currentParent = parentDeptId;
        while (currentParent != null) {
            if (currentParent.equals(childDeptId)) {
                return true; // 找到循环引用
            }
            currentParent = departmentHierarchyService.getParentDeptByChildId(currentParent);
        }
        return false;
    }
}