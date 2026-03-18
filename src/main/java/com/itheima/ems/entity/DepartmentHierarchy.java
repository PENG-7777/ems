package com.itheima.ems.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 部门层级关系实体类
 */
@Data
@TableName("department_hierarchy")
public class DepartmentHierarchy {

    /**
     * 自增主键
     */
    @TableId(type = IdType.AUTO)
    private Integer id;

    /**
     * 子部门ID（外键）
     */
    @TableField("child_dept_id")
    private Integer childDeptId;

    /**
     * 父部门ID（外键，可为null）
     */
    @TableField("parent_dept_id")
    private Integer parentDeptId;

    /**
     * 创建时间（自动填充）
     */
    @TableField(value = "create_time", fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    /**
     * 更新时间（自动填充）
     */
    @TableField(value = "update_time", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}