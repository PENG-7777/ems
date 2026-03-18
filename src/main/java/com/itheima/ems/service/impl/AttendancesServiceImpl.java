package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.itheima.ems.entity.Attendances;
import com.itheima.ems.mapper.AttendancesMapper;
import com.itheima.ems.service.AttendancesService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 考勤Service实现类
 */
@Service
public class AttendancesServiceImpl extends ServiceImpl<AttendancesMapper, Attendances> implements AttendancesService {

    /**
     * 新增考勤记录（校验同一员工同一天是否已存在）
     */
    @Override
    @Transactional
    public boolean addAttendance(Attendances attendances) {
        Attendances existAtt = baseMapper.selectByEmpIdAndDate(attendances.getEmpId(), attendances.getAttDate().toString());
        if (existAtt != null) {
            return false; // 已存在，新增失败
        }
        return save(attendances);
    }

    /**
     * 分页+条件查询考勤
     */
    @Override
    public IPage<Attendances> getAttByPage(Page<Attendances> page, Integer empId, String attStatus) {
        return baseMapper.selectAttByCondition(page, empId, attStatus);
    }
}