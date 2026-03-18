package com.itheima.ems.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.itheima.ems.entity.Attendances;

/**
 * 考勤Service接口
 */
public interface AttendancesService extends IService<Attendances> {

    /**
     * 新增考勤记录（校验唯一性）
     * @param attendances 考勤对象
     * @return 是否成功
     */
    boolean addAttendance(Attendances attendances);

    /**
     * 分页+条件查询考勤
     * @param page 分页对象
     * @param empId 员工ID
     * @param attStatus 考勤状态
     * @return 分页结果
     */
    IPage<Attendances> getAttByPage(Page<Attendances> page, Integer empId, String attStatus);
}