package com.itheima.ems.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.Employees;
import com.itheima.ems.service.EmployeesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 员工管理Controller
 */
@RestController
@RequestMapping("/employees")
public class EmployeesController {

    @Autowired
    private EmployeesService employeesService;

    /**
     * 分页+条件查询员工
     * @param pageNum 当前页码
     * @param pageSize 每页条数
     * @param empName 员工姓名（模糊）
     * @param empStatus 员工状态
     * @return 分页结果
     */
    @GetMapping("/page")
    public R<IPage<Employees>> getEmpPage(@RequestParam(defaultValue = "1") Integer pageNum,
                                          @RequestParam(defaultValue = "10") Integer pageSize,
                                          @RequestParam(required = false) String empName,
                                          @RequestParam(required = false) String empStatus) {
        Page<Employees> page = new Page<>(pageNum, pageSize);
        IPage<Employees> empPage = employeesService.getEmpByPage(page, empName, empStatus);
        return R.success(empPage);
    }

    /**
     * 新增员工
     * @param employees 员工对象
     * @return 新增结果
     */
    @PostMapping
    public R<String> addEmp(@RequestBody Employees employees) {
        boolean save = employeesService.save(employees);
        return save ? R.success("新增员工成功") : R.error("新增员工失败");
    }

    /**
     * 修改员工
     * @param employees 员工对象
     * @return 修改结果
     */
    @PutMapping
    public R<String> updateEmp(@RequestBody Employees employees) {
        boolean update = employeesService.updateById(employees);
        return update ? R.success("修改员工成功") : R.error("修改员工失败");
    }

    /**
     * 单个删除员工
     * @param id 员工ID
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    public R<String> deleteEmp(@PathVariable Integer id) {
        boolean remove = employeesService.removeById(id);
        return remove ? R.success("删除员工成功") : R.error("删除员工失败");
    }

    /**
     * 批量删除员工
     * @param ids 员工ID列表
     * @return 删除结果
     */
    @DeleteMapping("/batch")
    public R<String> batchDeleteEmp(@RequestBody List<Integer> ids) {
        boolean remove = employeesService.batchDeleteEmp(ids);
        return remove ? R.success("批量删除员工成功") : R.error("批量删除员工失败");
    }

    /**
     * 根据ID查询员工
     * @param id 员工ID
     * @return 员工信息
     */
    @GetMapping("/{id}")
    public R<Employees> getEmpById(@PathVariable Integer id) {
        Employees emp = employeesService.getById(id);
        return emp != null ? R.success(emp) : R.error("员工不存在");
    }
}