package com.itheima.ems.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 员工实体类，对应employees表
 */
@Data
@TableName("employees")
public class Employees {

    /**
     * 员工ID（主键）
     */
    @TableId(type = IdType.AUTO)
    private Integer empId;

    /**
     * 员工姓名
     */
    @TableField("emp_name")
    private String empName;

    /**
     * 性别（男/女/未知）
     */
    @TableField("gender")
    private String gender;

    /**
     * 出生日期
     */
    @TableField("birth_date")
    private LocalDate birthDate;

    /**
     * 身份证号
     */
    @TableField("id_card")
    private String idCard;

    /**
     * 联系电话
     */
    @TableField("phone")
    private String phone;

    /**
     * 电子邮箱
     */
    @TableField("email")
    private String email;

    /**
     * 所属部门ID
     */
    @TableField("dept_id")
    private Integer deptId;

    /**
     * 职位ID
     */
    @TableField("pos_id")
    private Integer posId;

    /**
     * 入职日期
     */
    @TableField("hire_date")
    private LocalDate hireDate;

    /**
     * 离职日期
     */
    @TableField("leave_date")
    private LocalDate leaveDate;

    /**
     * 员工状态（在职/离职/试用期）
     */
    @TableField("emp_status")
    private String empStatus;

    /**
     * 居住地址
     */
    @TableField("address")
    private String address;

    /**
     * 创建时间
     */
    @TableField(value = "create_time", fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    /**
     * 更新时间
     */
    @TableField(value = "update_time", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}