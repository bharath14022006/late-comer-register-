package com.system.Service;

import com.system.Model.Department;
import com.system.Model.User;
import com.system.Repository.DepartmentRepository;
import com.system.Repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * DataInitializer
 * Creates default users and departments on application startup if they don't exist.
 */
@Configuration
public class DataInitializer {

@Bean
    CommandLineRunner initDatabase(UserRepository userRepository, DepartmentRepository departmentRepository) {
        return args -> {
            // Create default admin user if not exists
if (!userRepository.existsByUsername("admin")) {
                User admin = new User("admin", "password123", "ADMIN");
                userRepository.save(admin);
                System.out.println("Default admin user created: admin / password123");
            }
            
            // Create default security staff if not exists
            if (!userRepository.existsByUsername("security")) {
                User security = new User("security", "security123", "STAFF", null);
                userRepository.save(security);
                System.out.println("Default security user created: security / security123");
            }
            
            // Create default departments if not exists
            if (departmentRepository.count() == 0) {
                departmentRepository.save(new Department("Computer Science", "CS", "Department of Computer Science"));
                departmentRepository.save(new Department("Mechanical Engineering", "ME", "Department of Mechanical Engineering"));
                departmentRepository.save(new Department("Electrical Engineering", "EE", "Department of Electrical Engineering"));
                departmentRepository.save(new Department("Civil Engineering", "CE", "Department of Civil Engineering"));
                departmentRepository.save(new Department("Information Technology", "IT", "Department of Information Technology"));
                System.out.println("Default departments created: CS, ME, EE, CE, IT");
            }
            
            System.out.println("Database initialization completed!");
        };
    }
}
