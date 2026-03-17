package com.system.Service;

import com.system.Model.Department;
import com.system.Repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * DepartmentService
 * Service class that handles department operations.
 */
@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    /**
     * Get all departments
     * @return List of all departments
     */
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    /**
     * Create a new department
     * @param name Department name
     * @param code Department code
     * @param description Department description
     * @return true if successful, false if department already exists
     */
    public boolean createDepartment(String name, String code, String description) {
        if (departmentRepository.existsByName(name)) {
            return false;
        }
        if (departmentRepository.existsByCode(code)) {
            return false;
        }
        
        Department department = new Department(name, code.toUpperCase(), description);
        departmentRepository.save(department);
        return true;
    }

    /**
     * Delete a department by ID
     * @param id Department ID
     * @return true if successful, false if not found
     */
    public boolean deleteDepartment(Long id) {
        if (departmentRepository.existsById(id)) {
            departmentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    /**
     * Get department by ID
     * @param id Department ID
     * @return Department or null
     */
    public Department getDepartmentById(Long id) {
        return departmentRepository.findById(id).orElse(null);
    }
}
