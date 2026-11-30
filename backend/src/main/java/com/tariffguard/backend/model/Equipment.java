package com.tariffguard.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "equipment")
public class Equipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "equipment_name", nullable = false, length = 100)
    private String equipmentName;

    @Column(name = "zone_name", nullable = false, length = 100)
    private String zoneName;

    @Column(name = "rated_power_kw", nullable = false)
    private Double ratedPowerKw;

    @Column(name = "operating_hours_per_day", nullable = false)
    private Double operatingHoursPerDay;

    @Column(name = "baseline_pf", nullable = false)
    private Double baselinePf;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    public Equipment() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getEquipmentName() { return equipmentName; }
    public void setEquipmentName(String equipmentName) { this.equipmentName = equipmentName; }

    public String getZoneName() { return zoneName; }
    public void setZoneName(String zoneName) { this.zoneName = zoneName; }

    public Double getRatedPowerKw() { return ratedPowerKw; }
    public void setRatedPowerKw(Double ratedPowerKw) { this.ratedPowerKw = ratedPowerKw; }

    public Double getOperatingHoursPerDay() { return operatingHoursPerDay; }
    public void setOperatingHoursPerDay(Double operatingHoursPerDay) { this.operatingHoursPerDay = operatingHoursPerDay; }

    public Double getBaselinePf() { return baselinePf; }
    public void setBaselinePf(Double baselinePf) { this.baselinePf = baselinePf; }

    public User getCreatedBy() { return createdBy; }
    public void setCreatedBy(User createdBy) { this.createdBy = createdBy; }
}