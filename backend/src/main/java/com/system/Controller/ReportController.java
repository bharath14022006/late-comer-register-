package com.system.Controller;

import com.system.Model.Entry;
import com.system.Service.MySqlService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * ReportController
 * Handles report generation endpoints for HOD/DEAN role.
 * - GET /api/reports/daily - Get daily report
 * - GET /api/reports/weekly - Get weekly report
 * - GET /api/reports/monthly - Get monthly report
 * - GET /api/reports/yearly - Get yearly report
 * 
 * Role: HOD or ADMIN
 */
@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final MySqlService mySqlService;

    public ReportController(MySqlService mySqlService) {
        this.mySqlService = mySqlService;
    }

    /**
     * GET /api/reports/daily
     * Retrieves entries for a specific date.
     * Query params: date (YYYY-MM-DD), role, dept
     */
    @GetMapping("/daily")
    public ResponseEntity<?> getDailyReport(
            @RequestParam String date,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String dept) {
        
        List<Entry> entries;
        String effectiveDept;
        
        if ("HOD".equals(role) && dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndDate(dept, date);
            effectiveDept = dept;
        } else if (dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndDate(dept, date);
            effectiveDept = dept;
        } else {
            entries = mySqlService.getEntriesByDate(date);
            effectiveDept = "ALL";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("reportType", "DAILY");
        response.put("date", date);
        response.put("department", effectiveDept);
        response.put("totalEntries", entries.size());
        response.put("entries", entries);
        
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/reports/weekly
     * Retrieves entries for a date range (weekly report).
     * Query params: startDate, endDate (YYYY-MM-DD), role, dept
     */
    @GetMapping("/weekly")
    public ResponseEntity<?> getWeeklyReport(
            @RequestParam String startDate,
            @RequestParam String endDate,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String dept) {
        
        List<Entry> entries;
        String effectiveDept;
        
        if ("HOD".equals(role) && dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndDateRange(dept, startDate, endDate);
            effectiveDept = dept;
        } else if (dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndDateRange(dept, startDate, endDate);
            effectiveDept = dept;
        } else {
            entries = mySqlService.getEntriesByDateRange(startDate, endDate);
            effectiveDept = "ALL";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("reportType", "WEEKLY");
        response.put("startDate", startDate);
        response.put("endDate", endDate);
        response.put("department", effectiveDept);
        response.put("totalEntries", entries.size());
        response.put("entries", entries);
        
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/reports/monthly
     * Retrieves entries for a specific month.
     * Query params: month (YYYY-MM), role, dept
     */
    @GetMapping("/monthly")
    public ResponseEntity<?> getMonthlyReport(
            @RequestParam String month,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String dept) {
        
        List<Entry> entries;
        String effectiveDept;
        
        if ("HOD".equals(role) && dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndMonth(dept, month);
            effectiveDept = dept;
        } else if (dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndMonth(dept, month);
            effectiveDept = dept;
        } else {
            entries = mySqlService.getEntriesByMonth(month);
            effectiveDept = "ALL";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("reportType", "MONTHLY");
        response.put("month", month);
        response.put("department", effectiveDept);
        response.put("totalEntries", entries.size());
        response.put("entries", entries);
        
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/reports/yearly
     * Retrieves entries for a specific year.
     * Query params: year (YYYY), role, dept
     */
    @GetMapping("/yearly")
    public ResponseEntity<?> getYearlyReport(
            @RequestParam String year,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String dept) {
        
        List<Entry> entries;
        String effectiveDept;
        
        if ("HOD".equals(role) && dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndYear(dept, year);
            effectiveDept = dept;
        } else if (dept != null && !dept.isEmpty()) {
            entries = mySqlService.getEntriesByDeptAndYear(dept, year);
            effectiveDept = dept;
        } else {
            entries = mySqlService.getEntriesByYear(year);
            effectiveDept = "ALL";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("reportType", "YEARLY");
        response.put("year", year);
        response.put("department", effectiveDept);
        response.put("totalEntries", entries.size());
        response.put("entries", entries);
        
        return ResponseEntity.ok(response);
    }
}
