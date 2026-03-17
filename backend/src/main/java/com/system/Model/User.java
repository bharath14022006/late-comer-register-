package com.system.Model;

import jakarta.persistence.*;

/**
 * User Entity
 * Represents a user in the Late Comer Management System.
 * Used for authentication and role-based access control.
 * 
 * Roles:
 * - ADMIN: Full access (manage users, departments, view all reports)
 * - HOD: Department head (view reports by monthly/weekly/daily)
 * - STAFF: Entry data only (can add late entries)
 */
@Entity
@Table(name = "users")
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "username", nullable = false, unique = true)
    private String username;
    
@Column(name = "password", nullable = false, length = 255)
    private String password;

    @Column(name = "role")
    private String role;
    
    @Column(name = "department")
    private String department;

    // Default constructor
    public User() {
    }

    // Constructor with fields
    public User(String username, String password, String role) {
        this.username = username;
        this.password = password;
        this.role = role;
    }

    // Constructor with all fields
    public User(String username, String password, String role, String department) {
        this.username = username;
        this.password = password;
        this.role = role;
        this.department = department;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    @Override
    public String toString() {
        return "User{" +
                "id=" + id +
                ", username='" + username + '\'' +
                ", role='" + role + '\'' +
                ", department='" + department + '\'' +
                '}';
    }
}
