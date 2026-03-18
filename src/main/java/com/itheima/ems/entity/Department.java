package com.itheima.ems.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 部门实体类，对应数据库departments表
 */
@Data  // Lombok注解，自动生成getter/setter/toString等方法
@TableName("departments")  // 指定数据库表名
public class Department {

    /**
     * 部门ID（主键）
     */
    @TableId(type = IdType.AUTO)  // 主键自增策略
    private Integer deptId;

    /**
     * 部门名称
     */
    @TableField("dept_name")  // 数据库字段名（若驼峰命名可省略，此处显式标注更清晰）
    private String deptName;

    /**
     * 部门描述
     */
    @TableField("dept_desc")
    private String deptDesc;

    /**
     * 创建时间
     */
    @TableField(value = "create_time", fill = FieldFill.INSERT)  // 插入时自动填充
    private LocalDateTime createTime;

    /**
     * 更新时间
     */
    @TableField(value = "update_time", fill = FieldFill.INSERT_UPDATE)  // 插入/更新时自动填充
    private LocalDateTime updateTime;
}