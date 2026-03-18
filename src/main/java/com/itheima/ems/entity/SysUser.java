package com.itheima.ems.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 系统用户实体类，对应数据库表sys_users
 */
@Data
@TableName("sys_users")
public class SysUser {

    /**
     * 用户ID（主键，自增）
     */
    @TableId(type = IdType.AUTO)
    private Integer userId;

    /**
     * 关联员工ID（外键）
     */
    private Integer empId;

    /**
     * 登录账号（唯一）
     */
    private String username;

    /**
     * 登录密码（加密存储）
     */
    private String password;

    /**
     * 用户角色：管理员/部门主管/普通员工
     */
    private String role;

    /**
     * 是否启用：1=启用，0=禁用
     */
    private Integer isActive;

    /**
     * 创建时间（默认当前时间）
     */
    private LocalDateTime createTime;
}