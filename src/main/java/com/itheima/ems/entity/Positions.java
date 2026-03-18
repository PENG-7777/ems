package com.itheima.ems.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * 职位实体类，对应positions表
 */
@Data
@TableName("positions")
public class Positions {

    /**
     * 职位ID（主键）
     */
    @TableId(type = IdType.AUTO)
    private Integer posId;

    /**
     * 职位名称
     */
    @TableField("pos_name")
    private String posName;

    /**
     * 职位等级
     */
    @TableField("pos_level")
    private String posLevel;

    /**
     * 职位描述
     */
    @TableField("pos_desc")
    private String posDesc;

    /**
     * 创建时间
     */
    @TableField(value = "create_time", fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}