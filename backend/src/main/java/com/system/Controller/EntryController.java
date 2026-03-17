package com.system.Controller;

import com.system.Model.Entry;
import com.system.Service.MySqlService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * EntryController
 * Handles entry management endpoints.
 * - GET /api/entries - Get all late entry records
 * - GET /api/entries/date/{date} - Get entries by date
 * - GET /api/entries/range - Get entries by date range
 * - GET /api/entries/dept/{dept}/date/{date} - Get entries by dept and date
 * - GET /api/entries/dept/{dept}/range - Get entries by dept and date range
 * - POST /api/entries - Create a new late entry record
 */
@RestController
@RequestMapping("/api/entries")
public class EntryController {

    private final MySqlService mySqlService;

    public EntryController(MySqlService mySqlService) {
        this.mySqlService = mySqlService;
    }

    /**
     * GET /api/entries
     * Retrieves all late entry records.
     * @return List of Entry objects
     */
    @GetMapping
    public ResponseEntity<List<Entry>> getAllEntries() {
        List<Entry> entries = mySqlService.getAllEntries();
        return ResponseEntity.ok(entries);
    }

    /**
     * GET /api/entries/date/{date}
     * Retrieves entries by specific date (format: yyyy-MM-dd)
     */
    @GetMapping("/date/{date}")
    public ResponseEntity<List<Entry>> getEntriesByDate(@PathVariable String date) {
        List<Entry> entries = mySqlService.getEntriesByDate(date);
        return ResponseEntity.ok(entries);
    }

    /**
     * GET /api/entries/range
     * Retrieves entries within a date range
     * Query params: startDate and endDate (format: yyyy-MM-dd)
     */
    @GetMapping("/range")
    public ResponseEntity<List<Entry>> getEntriesByDateRange(
            @RequestParam String startDate, 
            @RequestParam String endDate) {
        List<Entry> entries = mySqlService.getEntriesByDateRange(startDate, endDate);
        return ResponseEntity.ok(entries);
    }

    /**
     * GET /api/entries/dept/{dept}/date/{date}
     * Retrieves entries by department and specific date
     */
    @GetMapping("/dept/{dept}/date/{date}")
    public ResponseEntity<List<Entry>> getEntriesByDeptAndDate(
            @PathVariable String dept, 
            @PathVariable String date) {
        List<Entry> entries = mySqlService.getEntriesByDeptAndDate(dept, date);
        return ResponseEntity.ok(entries);
    }

    /**
     * GET /api/entries/dept/{dept}/range
     * Retrieves entries by department within a date range
     */
    @GetMapping("/dept/{dept}/range")
    public ResponseEntity<List<Entry>> getEntriesByDeptAndDateRange(
            @PathVariable String dept,
            @RequestParam String startDate, 
            @RequestParam String endDate) {
        List<Entry> entries = mySqlService.getEntriesByDeptAndDateRange(dept, startDate, endDate);
        return ResponseEntity.ok(entries);
    }

    /**
     * POST /api/entries
     * Creates a new late entry record.
     * @param entryData Map containing entry data from request body
     * @return Success or error response
     */
    @PostMapping
    public ResponseEntity<?> createEntry(@RequestBody Map<String, String> entryData) {
        // Validate required fields
        if (entryData.get("name") == null || entryData.get("name").isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Name is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        if (entryData.get("roll_no") == null || entryData.get("roll_no").isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Roll number is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        // Create Entry object from request data
        Entry entry = new Entry();
        entry.setName(entryData.get("name"));
        entry.setRollNo(entryData.get("roll_no"));
        entry.setDept(entryData.get("dept"));
        entry.setYear(entryData.get("year"));
        entry.setClassName(entryData.get("class"));
        entry.setTransport(entryData.get("transport"));
        entry.setReason(entryData.get("reason"));
        entry.setRecordedBy(entryData.get("recorded_by"));
        
        // Auto-generate time if not provided
        String time = entryData.get("time");
        if (time == null || time.isEmpty()) {
            LocalDateTime now = LocalDateTime.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            time = now.format(formatter);
        }
        entry.setTime(time);

        boolean success = mySqlService.createEntry(entry);

        if (success) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Entry recorded successfully");
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to save entry to database");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
