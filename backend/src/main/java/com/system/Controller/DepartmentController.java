package com.system.Controller;

import com.system.Model.Department;
import com.system.Service.DepartmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * DepartmentController
 * Handles department management endpoints.
 * - GET /api/departments - Get all departments
 * - POST /api/departments - Create new department (Admin only)
 * - DELETE /api/departments/{id} - Delete department (Admin only)
 */
@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    /**
     * GET /api/departments
     * Retrieves all departments.
     * @return List of Department objects
     */
    @GetMapping
    public ResponseEntity<?> getAllDepartments() {
        List<Department> departments = departmentService.getAllDepartments();
        
        List<Map<String, String>> deptList = departments.stream().map(dept -> {
            Map<String, String> deptMap = new HashMap<>();
            deptMap.put("id", dept.getId().toString());
            deptMap.put("name", dept.getName());
            deptMap.put("code", dept.getCode());
            deptMap.put("description", dept.getDescription());
            return deptMap;
        }).toList();
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", "true");
        response.put("departments", deptList);
        return ResponseEntity.ok(response);
    }

    /**
     * POST /api/departments
     * Creates a new department.
     * @param deptData Map containing department data
     * @return Success or error response
     */
    @PostMapping
    public ResponseEntity<?> createDepartment(@RequestBody Map<String, String> deptData) {
        String name = deptData.get("name");
        String code = deptData.get("code");
        String description = deptData.get("description");

        if (name == null || name.isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Department name is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        if (code == null || code.isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Department code is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        boolean success = departmentService.createDepartment(name, code, description);

        if (success) {
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "Department '" + name + "' created successfully");
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Department with this name or code already exists");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }
    }

    /**
     * DELETE /api/departments/{id}
     * Deletes a department by ID.
     * @param id Department ID
     * @return Success or error response
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDepartment(@PathVariable Long id) {
        boolean success = departmentService.deleteDepartment(id);

        if (success) {
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "Department deleted successfully");
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Department not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }
}
