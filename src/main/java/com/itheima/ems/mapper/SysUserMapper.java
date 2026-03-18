package com.itheima.ems.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itheima.ems.entity.SysUser;
import org.apache.ibatis.annotations.Mapper;

/**
 * 系统用户Mapper接口，继承MyBatis-Plus的BaseMapper实现基础CRUD
 */
@Mapper
public interface SysUserMapper extends BaseMapper<SysUser> {
}