package com.itheima.ems.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * 密码加密配置类：提供BCrypt加密器
 */
@Configuration
public class PasswordConfig {

    @Bean
    // BCryptPasswordEncoder 加密器
    public BCryptPasswordEncoder bCryptPasswordEncoder() {
        return new BCryptPasswordEncoder();
    }
}