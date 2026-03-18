package com.itheima.ems.common;

public class BaseContext {
    // threadLocal ： 线程变量
    // 线程变量，用于保存当前登录用户的ID

    private static ThreadLocal<Long> threadLocal = new ThreadLocal<>();

    /**
     * 设置值
     */
    public static void setCurrentId(Long id){
        threadLocal.set(id);
    }

    /**
     * 获取值
     */
    public static Long getCurrentId(){
        return threadLocal.get();
    }

    /**
     * 清除ThreadLocal中的值（解决登出时的清理需求）
     */
    public static void clearCurrentId(){
        threadLocal.remove();
    }
}