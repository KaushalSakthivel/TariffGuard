package com.tariffguard.backend.service;

import com.tariffguard.backend.model.Equipment;
import com.tariffguard.backend.model.LoadAudit;
import com.tariffguard.backend.repository.EquipmentRepository;
import com.tariffguard.backend.repository.LoadAuditRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@Service
public class TariffAuditService {

    private final EquipmentRepository equipmentRepository;
    private final LoadAuditRepository loadAuditRepository;

    // Illustrative industrial tariff rates (INR) — adjust to match TANGEDCO HT/LT slab rules
    private static final double ENERGY_RATE_PER_KWH_INR = 7.50;
    private static final double LOW_PF_PENALTY_RATE_PER_PERCENT_INR = 0.015;
    private static final double MIN_THRESHOLD_PF = 0.90;

    public TariffAuditService(EquipmentRepository equipmentRepository, LoadAuditRepository loadAuditRepository) {
        this.equipmentRepository = equipmentRepository;
        this.loadAuditRepository = loadAuditRepository;
    }

    public List<Equipment> getAllEquipment() {
        return equipmentRepository.findAll();
    }

    public Equipment addEquipment(Equipment equipment) {
        return equipmentRepository.save(equipment);
    }

    public List<LoadAudit> getAllAudits() {
        return loadAuditRepository.findAll();
    }
    public void deleteEquipment(Long id) {
        equipmentRepository.deleteById(id);
    }

    public void deleteAudit(Long id) {
        loadAuditRepository.deleteById(id);
    }
    public LoadAudit calculateAndSaveAudit(String auditMonth, double totalActivePowerKw,
                                           double measuredPf, double targetPf,
                                           double operatingHoursPerMonth) {
        // Clamp PF values safely into (0.1, 1.0] to avoid NaN/Infinity in acos()
        double safeMeasuredPf = Math.max(0.1, Math.min(1.0, measuredPf));
        double safeTargetPf = Math.max(safeMeasuredPf, Math.min(1.0, targetPf));

        // 1. Required reactive power compensation: Qc = P * (tan(phi1) - tan(phi2))
        double phi1 = Math.acos(safeMeasuredPf);
        double phi2 = Math.acos(safeTargetPf);
        double requiredCapacitorKvar = totalActivePowerKw * (Math.tan(phi1) - Math.tan(phi2));

        // 2. Estimated monthly energy cost & PF penalty when measured PF < 0.90
        double monthlyEnergyKwh = totalActivePowerKw * operatingHoursPerMonth;
        double baseMonthlyBillInr = monthlyEnergyKwh * ENERGY_RATE_PER_KWH_INR;

        double penaltyInr = 0.0;
        if (safeMeasuredPf < MIN_THRESHOLD_PF) {
            double shortfallPercent = (MIN_THRESHOLD_PF - safeMeasuredPf) * 100.0;
            penaltyInr = baseMonthlyBillInr * (shortfallPercent * LOW_PF_PENALTY_RATE_PER_PERCENT_INR);
        }

        // 3. Estimated savings after correcting PF to targetPf (>= 0.90 eliminates penalty)
        double postCorrectionPenaltyInr = 0.0;
        if (safeTargetPf < MIN_THRESHOLD_PF) {
            double remainingShortfall = (MIN_THRESHOLD_PF - safeTargetPf) * 100.0;
            postCorrectionPenaltyInr = baseMonthlyBillInr * (remainingShortfall * LOW_PF_PENALTY_RATE_PER_PERCENT_INR);
        }
        double estimatedSavingsInr = Math.max(0.0, penaltyInr - postCorrectionPenaltyInr);

        LoadAudit audit = new LoadAudit();
        audit.setAuditMonth(auditMonth);
        audit.setTotalActivePowerKw(round2(totalActivePowerKw));
        audit.setMeasuredPf(round2(safeMeasuredPf));
        audit.setTargetPf(round2(safeTargetPf));
        audit.setRequiredCapacitorKvar(round2(requiredCapacitorKvar));
        audit.setEstimatedPenaltyInr(round2(penaltyInr));
        audit.setEstimatedSavingsInr(round2(estimatedSavingsInr));

        return loadAuditRepository.save(audit);
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}