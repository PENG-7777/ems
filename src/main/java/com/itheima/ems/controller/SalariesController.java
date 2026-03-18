package com.itheima.ems.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.Salaries;
import com.itheima.ems.service.SalariesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import javax.validation.Valid; // 导入校验注解

/**
 * 薪资管理Controller
 */
@RestController
@RequestMapping("/salaries")
public class SalariesController {

    @Autowired
    private SalariesService salariesService;

    /**
     * 分页查询薪资（按员工ID筛选）
     * @param pageNum 当前页码
     * @param pageSize 每页条数
     * @param empId 员工ID
     * @return 分页结果
     */
    @GetMapping("/page")
    public R<IPage<Salaries>> getSalaryPage(@RequestParam(defaultValue = "1") Integer pageNum,
                                            @RequestParam(defaultValue = "10") Integer pageSize,
                                            @RequestParam(required = false) Integer empId) {
        Page<Salaries> page = new Page<>(pageNum, pageSize);
        IPage<Salaries> salaryPage = salariesService.getSalaryByPage(page, empId);
        return R.success(salaryPage);
    }

    /**
     * 新增薪资记录（添加@Valid触发校验 + BindingResult处理错误）
     * @param salaries 薪资对象
     * @param bindingResult 校验结果
     * @return 新增结果
     */
    @PostMapping
    public R<String> addSalary(@Valid @RequestBody Salaries salaries, BindingResult bindingResult) {
        // 处理参数校验错误
        if (bindingResult.hasErrors()) {
            String errorMsg = bindingResult.getFieldError().getDefaultMessage();
            return R.error(errorMsg); // 返回具体错误提示（如“月份格式必须为yyyy-MM”）
        }
        boolean save = salariesService.addSalary(salaries);
        return save ? R.success("新增薪资成功") : R.error("该员工当月薪资记录已存在");
    }

    /**
     * 修改薪资记录（添加校验 + ID有效性检查）
     * @param salaries 薪资对象
     * @param bindingResult 校验结果
     * @return 修改结果
     */
    @PutMapping
    public R<String> updateSalary(@Valid @RequestBody Salaries salaries, BindingResult bindingResult) {
        // 处理参数校验错误
        if (bindingResult.hasErrors()) {
            String errorMsg = bindingResult.getFieldError().getDefaultMessage();
            return R.error(errorMsg);
        }
        // 校验薪资ID
        if (salaries.getId() == null || salaries.getId() <= 0) {
            return R.error("薪资ID不能为空且必须为正整数");
        }
        boolean update = salariesService.updateById(salaries);
        return update ? R.success("修改薪资成功") : R.error("修改薪资失败：记录不存在或未修改");
    }

    /**
     * 删除薪资记录（校验ID有效性）
     * @param id 薪资ID
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    public R<String> deleteSalary(@PathVariable Integer id) {
        // 校验ID有效性
        if (id == null || id <= 0) {
            return R.error("薪资ID必须为正整数");
        }
        boolean remove = salariesService.removeById(id);
        return remove ? R.success("删除薪资成功") : R.error("删除薪资失败：记录不存在");
    }

    /**
     * 根据ID查询薪资
     * @param id 薪资ID
     * @return 薪资信息
     */
    @GetMapping("/{id}")
    public R<Salaries> getSalaryById(@PathVariable Integer id) {
        // 校验ID有效性
        if (id == null || id <= 0) {
            return R.error("薪资ID必须为正整数");
        }
        Salaries salary = salariesService.getById(id);
        return salary != null ? R.success(salary) : R.error("薪资记录不存在");
    }
}