package com.itheima.ems.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itheima.ems.common.R;
import com.itheima.ems.entity.Attendances;
import com.itheima.ems.service.AttendancesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

/**
 * 考勤管理Controller
 */
@RestController // 返回json数据
@RequestMapping("/attendances") // 请求路径
public class AttendancesController {

    @Autowired // 自动注入
    private AttendancesService attendancesService;

    /**
     * 分页+条件查询考勤
     * @param pageNum 当前页码
     * @param pageSize 每页条数
     * @param empId 员工ID
     * @param attStatus 考勤状态
     * @return 分页结果
     */
    @GetMapping("/page") // 请求路径
    public R<IPage<Attendances>> getAttPage(@RequestParam(defaultValue = "1") Integer pageNum,
                                            @RequestParam(defaultValue = "10") Integer pageSize,
                                            @RequestParam(required = false) Integer empId,
                                            @RequestParam(required = false) String attStatus) {
        Page<Attendances> page = new Page<>(pageNum, pageSize);
        IPage<Attendances> attPage = attendancesService.getAttByPage(page, empId, attStatus);
        return R.success(attPage);
    }

    /**
     * 新增考勤记录
     * @param attendances 考勤对象
     * @return 新增结果
     */
    @PostMapping
    public R<String> addAttendance(@RequestBody Attendances attendances) {
        boolean save = attendancesService.addAttendance(attendances);
        return save ? R.success("新增考勤成功") : R.error("该员工当日考勤记录已存在");
    }

    /**
     * 修改考勤记录
     * @param attendances 考勤对象
     * @return 修改结果
     */
    @PutMapping
    public R<String> updateAttendance(@RequestBody Attendances attendances) {
        boolean update = attendancesService.updateById(attendances);
        return update ? R.success("修改考勤成功") : R.error("修改考勤失败");
    }

    /**
     * 删除考勤记录
     * @param id 考勤ID
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    public R<String> deleteAttendance(@PathVariable Integer id) {
        boolean remove = attendancesService.removeById(id);
        return remove ? R.success("删除考勤成功") : R.error("删除考勤失败");
    }

    /**
     * 根据ID查询考勤
     * @param id 考勤ID
     * @return 考勤信息
     */
    @GetMapping("/{id}")
    public R<Attendances> getAttById(@PathVariable Integer id) {
        Attendances att = attendancesService.getById(id);
        return att != null ? R.success(att) : R.error("考勤记录不存在");
    }
}