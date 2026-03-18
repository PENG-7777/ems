package com.itheima.ems.controller;

import com.itheima.ems.common.R;
import com.itheima.ems.entity.Department;
import com.itheima.ems.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * 部门管理控制器
 * 处理部门相关的HTTP请求
 */
@RestController  // 标注为REST控制器，返回JSON数据
@RequestMapping("/departments")  // 接口根路径
public class DepartmentController {

    @Autowired  // 自动注入DepartmentService
    private DepartmentService departmentService;

    /**
     * 添加部门
     * @param department 部门对象（JSON参数）
     * @return 响应结果
     */
    @PostMapping
    public R<?> addDepartment(@RequestBody Department department) {
        // 核心校验：部门名称不能为空
        if (department.getDeptName() == null || department.getDeptName().trim().isEmpty()) {
            return R.error("部门名称不能为空");
        }
        boolean save = departmentService.save(department);
        if (save) {
            return R.success("部门添加成功");
        } else {
            return R.error("添加部门失败");
        }
    }

    /**
     * 修改部门
     * @param department 部门对象（含ID）
     * @return 响应结果
     */
    @PutMapping
    public R<?> updateDepartment(@RequestBody Department department) {
        // 校验ID和部门名称非空
        if (department.getDeptId() == null || department.getDeptId() <= 0) {
            return R.error("部门ID不合法");
        }
        if (department.getDeptName() == null || department.getDeptName().trim().isEmpty()) {
            return R.error("部门名称不能为空");
        }
        boolean update = departmentService.updateById(department);
        if (update) {
            return R.success("部门修改成功");
        } else {
            return R.error("修改部门失败");
        }
    }

    /**
     * 删除单个部门
     * @param id 部门ID
     * @return 响应结果
     */
    @DeleteMapping("/{id}")
    public R<?> deleteDepartment(@PathVariable Integer id) {
        if (id == null || id <= 0) {
            return R.error("部门ID不合法");
        }
        boolean remove = departmentService.removeById(id);
        if (remove) {
            return R.success("部门删除成功");
        } else {
            return R.error("删除部门失败");
        }
    }

    /**
     * 批量删除部门
     * @param ids 部门ID列表（请求体传参）
     * @return 响应结果
     */
    @DeleteMapping("/batch")
    public R<?> batchDeleteDepartment(@RequestBody List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return R.error("请选择要删除的部门");
        }
        boolean delete = departmentService.batchDelete(ids);
        if (delete) {
            return R.success("批量删除部门成功");
        } else {
            return R.error("批量删除部门失败");
        }
    }

    /**
     * 根据ID查询部门
     * @param id 部门ID
     * @return 部门信息
     */
    @GetMapping("/{id}")
    public R<Department> getDepartmentById(@PathVariable Integer id) {
        if (id == null || id <= 0) {
            return R.error("部门ID不合法");
        }
        Department department = departmentService.getById(id);
        return R.success(department);
    }

    /**
     * 查询所有部门（支持部门名称模糊搜索）
     * @param deptName 部门名称（可选）
     * @return 部门列表
     */
    @GetMapping
    public R<List<Department>> getAllDepartments(@RequestParam(required = false) String deptName) {
        List<Department> list;
        if (deptName == null || deptName.trim().isEmpty()) {
            list = departmentService.list();
        } else {
            // 模糊查询部门名称
            list = departmentService.lambdaQuery()
                    .like(Department::getDeptName, deptName.trim())
                    .list();
        }
        return R.success(list).add("total", list.size()); // 演示动态添加数据（如总数）
    }
}