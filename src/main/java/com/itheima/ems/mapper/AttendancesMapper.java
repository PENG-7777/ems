package com.itheima.ems.mapper;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itheima.ems.entity.Attendances;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 考勤Mapper接口
 */
@Mapper
public interface AttendancesMapper extends BaseMapper<Attendances> {

    /**
     * 按员工ID和日期查询考勤记录
     */
    Attendances selectByEmpIdAndDate(@Param("empId") Integer empId, @Param("attDate") String attDate);

    /**
     * 分页+条件查询考勤（关联员工表）
     */
    IPage<Attendances> selectAttByCondition(Page<Attendances> page,
                                            @Param("empId") Integer empId,
                                            @Param("attStatus") String attStatus);
}