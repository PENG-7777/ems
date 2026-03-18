package com.itheima.ems.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * 考勤实体类，对应attendances表
 */
@Data
@TableName("attendances")
public class Attendances {

    /**
     * 考勤记录ID（主键）
     */
    @TableId(type = IdType.AUTO)
    private Integer attId;

    /**
     * 员工ID
     */
    @TableField("emp_id")
    private Integer empId;

    /**
     * 员工姓名（关联员工表查询，非考勤表字段）
     */
    @TableField(exist = false) // 标记为非数据库表字段
    private String empName;

    /**
     * 考勤日期
     */
    @TableField("att_date")
    private LocalDate attDate;

    /**
     * 考勤状态（正常/迟到/早退/旷工/事假/病假/年假）
     */
    @TableField("att_status")
    private String attStatus;

    /**
     * 上班打卡时间
     */
    @TableField("check_in_time")
    private LocalTime checkInTime;

    /**
     * 下班打卡时间
     */
    @TableField("check_out_time")
    private LocalTime checkOutTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "create_time", fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}