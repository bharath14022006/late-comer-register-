package com.system.Service;

import com.system.Model.Department;
import com.system.Model.Entry;
import com.system.Model.User;
import com.system.Repository.DepartmentRepository;
import com.system.Repository.EntryRepository;
import com.system.Repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * MySqlService
 * Service class that handles database operations for the Late Comer Management System.
 * 
 * Supports three roles:
 * - ADMIN: Full access (manage users, departments, view all reports)
 * - HOD: View reports by department (monthly/weekly/daily)
 * - STAFF: Entry data only (can add late entries)
 */
@Service
public class MySqlService {

    private final EntryRepository entryRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    public MySqlService(EntryRepository entryRepository, UserRepository userRepository, DepartmentRepository departmentRepository) {
        this.entryRepository = entryRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
    }

    // ==================== ENTRY OPERATIONS ====================

    /**
     * Retrieves all entry records from the database.
     */
    public List<Entry> getAllEntries() {
        return entryRepository.findAll();
    }

    /**
     * Creates a new entry record in the database.
     */
    public boolean createEntry(Entry entry) {
        try {
            entryRepository.save(entry);
            return true;
        } catch (Exception e) {
            System.err.println("Error creating entry: " + e.getMessage());
            return false;
        }
    }

    // ==================== REPORT METHODS ====================

    /**
     * Retrieves entries by specific date (daily report).
     * Format: YYYY-MM-DD
     */
    public List<Entry> getEntriesByDate(String date) {
        return entryRepository.findByEntryDate(date);
    }

    /**
     * Retrieves entries within a date range (weekly report).
     * Format: YYYY-MM-DD
     */
    public List<Entry> getEntriesByDateRange(String startDate, String endDate) {
        return entryRepository.findByEntryDateBetween(startDate, endDate);
    }

    /**
     * Retrieves entries by department and specific date.
     */
    public List<Entry> getEntriesByDeptAndDate(String dept, String date) {
        return entryRepository.findByDeptAndEntryDate(dept, date);
    }

    /**
     * Retrieves entries by department within a date range.
     */
    public List<Entry> getEntriesByDeptAndDateRange(String dept, String startDate, String endDate) {
        return entryRepository.findByDeptAndEntryDateBetween(dept, startDate, endDate);
    }

    /**
     * Retrieves entries for a specific month.
     * Format: YYYY-MM
     */
    public List<Entry> getEntriesByMonth(String month) {
        return entryRepository.findByEntryMonth(month);
    }

    /**
     * Retrieves entries by department for a specific month.
     * Format: YYYY-MM
     */
    public List<Entry> getEntriesByDeptAndMonth(String dept, String month) {
        return entryRepository.findByDeptAndEntryMonth(dept, month);
    }

    /**
     * Retrieves entries for a specific year.
     * Format: YYYY
     */
    public List<Entry> getEntriesByYear(String year) {
        return entryRepository.findByEntryYear(year);
    }

    /**
     * Retrieves entries by department for a specific year.
     * Format: YYYY
     */
    public List<Entry> getEntriesByDeptAndYear(String dept, String year) {
        return entryRepository.findByDeptAndEntryYear(dept, year);
    }

    // ==================== USER OPERATIONS ====================

    /**
     * Authenticates a user with username and password.
     */
    public User authenticate(String username, String password) {
        Optional<User> userOpt = userRepository.findByUsername(username);
if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPassword().equals(password)) {
                return user;
            }
        }
        return null;
    }

    /**
     * Creates a new user in the database.
     */
    public boolean createUser(User user) {
        try {
            if (userRepository.existsByUsername(user.getUsername())) {
                return false;
            }
            userRepository.save(user);
            return true;
        } catch (Exception e) {
            System.err.println("Error creating user: " + e.getMessage());
            return false;
        }
    }

    /**
     * Retrieves all users from the database.
     */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /**
     * Deletes a user by ID.
     */
    public boolean deleteUser(Long userId) {
        try {
            if (userRepository.existsById(userId)) {
                userRepository.deleteById(userId);
                return true;
            }
            return false;
        } catch (Exception e) {
            System.err.println("Error deleting user: " + e.getMessage());
            return false;
        }
    }

    // ==================== DEPARTMENT OPERATIONS ====================

    /**
     * Retrieves all departments from the database.
     */
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    /**
     * Creates a new department in the database.
     */
    public boolean createDepartment(Department department) {
        try {
            if (departmentRepository.existsByName(department.getName())) {
                return false;
            }
            if (departmentRepository.existsByCode(department.getCode())) {
                return false;
            }
            departmentRepository.save(department);
            return true;
        } catch (Exception e) {
            System.err.println("Error creating department: " + e.getMessage());
            return false;
        }
    }

    /**
     * Deletes a department by ID.
     */
    public boolean deleteDepartment(Long deptId) {
        try {
            if (departmentRepository.existsById(deptId)) {
                departmentRepository.deleteById(deptId);
                return true;
            }
            return false;
        } catch (Exception e) {
            System.err.println("Error deleting department: " + e.getMessage());
            return false;
        }
    }
}
