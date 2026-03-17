package com.system.Controller;

import com.system.Model.User;
import com.system.Service.MySqlService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * AuthController
 * Handles authentication-related endpoints.
 * - POST /api/auth - Authenticate user
 * - POST /api/auth/register - Admin creates new user
 * - GET /api/auth/users - Admin lists all users
 * - DELETE /api/auth/users/{id} - Admin deletes user
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final MySqlService mySqlService;

    public AuthController(MySqlService mySqlService) {
        this.mySqlService = mySqlService;
    }

    /**
     * POST /api/auth
     * Authenticates a user with username and password.
     */
    @PostMapping
    public ResponseEntity<?> authenticate(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        if (username == null || username.isEmpty() || password == null || password.isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Username and password are required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        User user = mySqlService.authenticate(username, password);

        if (user != null) {
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "Login successful! Welcome " + user.getUsername());
            response.put("username", user.getUsername());
            response.put("role", user.getRole() != null ? user.getRole() : "STAFF");
            response.put("department", user.getDepartment() != null ? user.getDepartment() : "");
            response.put("token", UUID.randomUUID().toString());
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Invalid credentials. Please check your username and password.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }

    /**
     * POST /api/auth/register
     * Admin creates a new user with username, password, and role.
     */
    @PostMapping("/register")
    public ResponseEntity<?> createUser(@RequestBody Map<String, String> userData) {
        String username = userData.get("username");
        String password = userData.get("password");
        String role = userData.get("role");
        String department = userData.get("department");

        if (username == null || username.isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Username is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        if (password == null || password.isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Password is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        if (role == null || role.isEmpty()) {
            role = "STAFF";
        }

        User newUser = new User(username, password, role, department);
        boolean success = mySqlService.createUser(newUser);

        if (success) {
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "User '" + username + "' created successfully with role '" + role + "'");
            response.put("username", username);
            response.put("role", role);
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "Username '" + username + "' already exists.");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }
    }

    /**
     * GET /api/auth/users
     * Admin gets all users (passwords hidden).
     */
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        List<User> users = mySqlService.getAllUsers();
        
        List<Map<String, String>> userList = users.stream().map(user -> {
            Map<String, String> userMap = new HashMap<>();
            userMap.put("id", user.getId().toString());
            userMap.put("username", user.getUsername());
            userMap.put("role", user.getRole() != null ? user.getRole() : "STAFF");
            userMap.put("department", user.getDepartment() != null ? user.getDepartment() : "");
            return userMap;
        }).toList();
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", "true");
        response.put("message", "Users retrieved successfully");
        response.put("users", userList);
        return ResponseEntity.ok(response);
    }

    /**
     * DELETE /api/auth/users/{id}
     * Admin deletes a user by ID.
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        boolean success = mySqlService.deleteUser(id);
        
        if (success) {
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "User deleted successfully");
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("message", "User not found or cannot be deleted");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }
}
