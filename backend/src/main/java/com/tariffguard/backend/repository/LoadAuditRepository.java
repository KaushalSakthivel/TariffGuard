package com.tariffguard.backend.repository;

import com.tariffguard.backend.model.LoadAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LoadAuditRepository extends JpaRepository<LoadAudit, Integer> {
    List<LoadAudit> findByAuditMonth(String auditMonth);
}