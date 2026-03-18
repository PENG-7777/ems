package com.itheima.ems.common;

import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import org.apache.ibatis.reflection.MetaObject;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
// 自定义元数据对象处理器
public class MyMetaObjectHandler implements MetaObjectHandler {
    /**
     * 插入操作，自动填充（先判断字段是否存在）
     */
    @Override
    public void insertFill(MetaObject metaObject) {
        // 1. 填充createTime（Department有这个字段，会执行）
        if (metaObject.hasSetter("createTime")) {
            metaObject.setValue("createTime", LocalDateTime.now());
        }
        // 2. 填充updateTime（Department有这个字段，会执行）
        if (metaObject.hasSetter("updateTime")) {
            metaObject.setValue("updateTime", LocalDateTime.now());
        }
        // 3. 填充createUser（Department没有这个字段，会跳过）
        if (metaObject.hasSetter("createUser") && BaseContext.getCurrentId() != null) {
            metaObject.setValue("createUser", BaseContext.getCurrentId());
        }
        // 4. 填充updateUser（Department没有这个字段，会跳过）
        if (metaObject.hasSetter("updateUser") && BaseContext.getCurrentId() != null) {
            metaObject.setValue("updateUser", BaseContext.getCurrentId());
        }
    }

    /**
     * 更新操作，自动填充（先判断字段是否存在）
     */
    @Override
    public void updateFill(MetaObject metaObject) {
        // 1. 填充updateTime（Department有这个字段，会执行）
        if (metaObject.hasSetter("updateTime")) {
            metaObject.setValue("updateTime", LocalDateTime.now());
        }
        // 2. 填充updateUser（Department没有这个字段，会跳过）
        if (metaObject.hasSetter("updateUser") && BaseContext.getCurrentId() != null) {
            metaObject.setValue("updateUser", BaseContext.getCurrentId());
        }
    }
}