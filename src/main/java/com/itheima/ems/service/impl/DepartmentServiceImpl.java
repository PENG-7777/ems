package com.itheima.ems.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.itheima.ems.entity.Department;
import com.itheima.ems.mapper.DepartmentMapper;
import com.itheima.ems.service.DepartmentService;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * 部门Service实现类
 * 继承ServiceImpl，实现DepartmentService接口
 */
@Service  // 标注为Spring的Service组件
public class DepartmentServiceImpl extends ServiceImpl<DepartmentMapper, Department> implements DepartmentService {

    /**
     * 批量删除部门
     * 使用MyBatis-Plus的removeByIds方法实现
     */
    @Override
    public boolean batchDelete(List<Integer> ids) {
        return this.removeByIds(ids);
    }
}