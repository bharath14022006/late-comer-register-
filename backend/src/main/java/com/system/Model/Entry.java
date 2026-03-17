package com.system.Model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDate;
import java.time.LocalDateTime;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;

/**
 * Entry Entity
 * Represents a late entry record in the Late Comer Management System.
 * Maps to the entries table in MySQL database.
 */
@Entity
@Table(name = "entries")
public class Entry {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "name", nullable = false)
    private String name;
    
    @Column(name = "roll_no", nullable = false)
    private String rollNo;
    
    @Column(name = "dept")
    private String dept;
    
    @Column(name = "student_year")
    private String year;
    
    @Column(name = "class_name")
    private String className;
    
    @Column(name = "transport")
    private String transport;
    
    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;
    
    @Column(name = "entry_time")
    private String time;
    
    @Column(name = "recorded_by")
    private String recordedBy;

    // Additional fields for date-based filtering
@Column(name = "entry_date")
    private String entryDate;
    
@Column(name = "entry_month")
    private String entryMonth;
    
@Column(name = "entry_year")
    private String entryYear;

    // Default constructor
    public Entry() {
    }

    // Constructor with fields
    public Entry(String name, String rollNo, String dept, String year, 
                 String className, String transport, String reason, 
                 String time, String recordedBy) {
        this.name = name;
        this.rollNo = rollNo;
        this.dept = dept;
        this.year = year;
        this.className = className;
        this.transport = transport;
        this.reason = reason;
        this.time = time;
        this.recordedBy = recordedBy;
        
        // Extract date components for filtering
        if (time != null && time.length() >= 10) {
            this.entryDate = time.substring(0, 10);
            if (time.length() >= 7) {
                this.entryMonth = time.substring(0, 7);
            }
            if (time.length() >= 4) {
                this.entryYear = time.substring(0, 4);
            }
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRollNo() {
        return rollNo;
    }

    public void setRollNo(String rollNo) {
        this.rollNo = rollNo;
    }

    public String getDept() {
        return dept;
    }

    public void setDept(String dept) {
        this.dept = dept;
    }

    public String getYear() {
        return year;
    }

    public void setYear(String year) {
        this.year = year;
    }

    public String getClassName() {
        return className;
    }

    public void setClassName(String className) {
        this.className = className;
    }

    public String getTransport() {
        return transport;
    }

    public void setTransport(String transport) {
        this.transport = transport;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
        // Extract date components for filtering
        if (time != null && time.length() >= 10) {
            this.entryDate = time.substring(0, 10);
            if (time.length() >= 7) {
                this.entryMonth = time.substring(0, 7);
            }
            if (time.length() >= 4) {
                this.entryYear = time.substring(0, 4);
            }
        }
    }

    public String getRecordedBy() {
        return recordedBy;
    }

    public void setRecordedBy(String recordedBy) {
        this.recordedBy = recordedBy;
    }

    public String getEntryDate() {
        return entryDate;
    }

    public void setEntryDate(String entryDate) {
        this.entryDate = entryDate;
    }

    public String getEntryMonth() {
        return entryMonth;
    }

    public void setEntryMonth(String entryMonth) {
        this.entryMonth = entryMonth;
    }

    public String getEntryYear() {
        return entryYear;
    }

    public void setEntryYear(String entryYear) {
        this.entryYear = entryYear;
    }

    @Override
    public String toString() {
        return "Entry{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", rollNo='" + rollNo + '\'' +
                ", dept='" + dept + '\'' +
                ", year='" + year + '\'' +
                ", className='" + className + '\'' +
                ", transport='" + transport + '\'' +
                ", reason='" + reason + '\'' +
                ", time='" + time + '\'' +
                ", recordedBy='" + recordedBy + '\'' +
                '}';
    }
}
