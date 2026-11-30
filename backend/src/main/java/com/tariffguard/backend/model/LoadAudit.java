package com.tariffguard.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "load_audits")
public class LoadAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "audit_month", nullable = false, length = 20)
    private String auditMonth;

    @Column(name = "total_active_power_kw", nullable = false)
    private Double totalActivePowerKw;

    @Column(name = "measured_pf", nullable = false)
    private Double measuredPf;

    @Column(name = "target_pf", nullable = false)
    private Double targetPf;

    @Column(name = "required_capacitor_kvar", nullable = false)
    private Double requiredCapacitorKvar;

    @Column(name = "estimated_penalty_inr", nullable = false)
    private Double estimatedPenaltyInr;

    @Column(name = "estimated_savings_inr", nullable = false)
    private Double estimatedSavingsInr;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "audited_by")
    private User auditedBy;

    @Column(name = "recorded_at", insertable = false, updatable = false)
    private LocalDateTime recordedAt;

    public LoadAudit() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getAuditMonth() { return auditMonth; }
    public void setAuditMonth(String auditMonth) { this.auditMonth = auditMonth; }

    public Double getTotalActivePowerKw() { return totalActivePowerKw; }
    public void setTotalActivePowerKw(Double totalActivePowerKw) { this.totalActivePowerKw = totalActivePowerKw; }

    public Double getMeasuredPf() { return measuredPf; }
    public void setMeasuredPf(Double measuredPf) { this.measuredPf = measuredPf; }

    public Double getTargetPf() { return targetPf; }
    public void setTargetPf(Double targetPf) { this.targetPf = targetPf; }

    public Double getRequiredCapacitorKvar() { return requiredCapacitorKvar; }
    public void setRequiredCapacitorKvar(Double requiredCapacitorKvar) { this.requiredCapacitorKvar = requiredCapacitorKvar; }

    public Double getEstimatedPenaltyInr() { return estimatedPenaltyInr; }
    public void setEstimatedPenaltyInr(Double estimatedPenaltyInr) { this.estimatedPenaltyInr = estimatedPenaltyInr; }

    public Double getEstimatedSavingsInr() { return estimatedSavingsInr; }
    public void setEstimatedSavingsInr(Double estimatedSavingsInr) { this.estimatedSavingsInr = estimatedSavingsInr; }

    public User getAuditedBy() { return auditedBy; }
    public void setAuditedBy(User auditedBy) { this.auditedBy = auditedBy; }

    public LocalDateTime getRecordedAt() { return recordedAt; }
}