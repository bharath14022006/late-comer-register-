package com.system.Repository;

import com.system.Model.Entry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * EntryRepository
 * Spring Data JPA repository for Entry entity.
 */
@Repository
public interface EntryRepository extends JpaRepository<Entry, Long> {
    
    // Custom query methods can be added here if needed
    List<Entry> findByRecordedBy(String recordedBy);
    
    // Date-based filtering methods (using String for compatibility)
    List<Entry> findByEntryDate(String entryDate);
    
    List<Entry> findByEntryDateBetween(String startDate, String endDate);
    
    List<Entry> findByEntryMonth(String entryMonth);
    
    List<Entry> findByEntryYear(String entryYear);
    
    List<Entry> findByDept(String dept);
    
    List<Entry> findByDeptAndEntryDate(String dept, String entryDate);
    
    List<Entry> findByDeptAndEntryDateBetween(String dept, String startDate, String endDate);
    
    List<Entry> findByDeptAndEntryMonth(String dept, String entryMonth);
    
    List<Entry> findByDeptAndEntryYear(String dept, String entryYear);
}
