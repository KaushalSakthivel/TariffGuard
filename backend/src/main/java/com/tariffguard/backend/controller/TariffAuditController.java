package com.tariffguard.backend.controller;

import com.tariffguard.backend.model.Equipment;
import com.tariffguard.backend.model.LoadAudit;
import com.tariffguard.backend.service.TariffAuditService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TariffAuditController {

    private final TariffAuditService tariffAuditService;
    private static final DateTimeFormatter IST_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public TariffAuditController(TariffAuditService tariffAuditService) {
        this.tariffAuditService = tariffAuditService;
    }

    private String nowIst() {
        return LocalDateTime.now(ZoneId.of("Asia/Kolkata")).format(IST_FORMAT) + " IST";
    }

    @PostMapping("/auth/login")
    public Map<String, String> logUserLogin(@RequestBody Map<String, String> payload) {
        String name = payload.getOrDefault("engineerName", "Unknown");
        String role = payload.getOrDefault("role", "Auditor");
        String facility = payload.getOrDefault("facilityId", "N/A");
        String time = nowIst();
        System.out.println("[TARIFFGUARD LOGIN] " + time + " | User: " + name + " | Role: " + role + " | Facility: " + facility);
        return Map.of("status", "logged", "timestamp", time);
    }

    @GetMapping("/equipment")
    public List<Equipment> getAllEquipment() {
        return tariffAuditService.getAllEquipment();
    }

    @PostMapping("/equipment")
    public Equipment addEquipment(@RequestBody Equipment equipment) {
        Equipment saved = tariffAuditService.addEquipment(equipment);
        System.out.println("[EQUIPMENT ADDED] " + nowIst() + " | By: " + saved.getCreatedBy() + " | Equipment: " + saved.getEquipmentName() + " (" + saved.getRatedPowerKw() + " kW)");
        return saved;
    }

    @GetMapping("/audits")
    public List<LoadAudit> getAllAudits() {
        return tariffAuditService.getAllAudits();
    }

    @PostMapping("/audits/calculate")
    public LoadAudit calculateAndSaveAudit(@RequestBody Map<String, Object> payload) {
        String auditMonth = payload.get("auditMonth").toString();
        double totalActivePowerKw = Double.parseDouble(payload.get("totalActivePowerKw").toString());
        double measuredPf = Double.parseDouble(payload.get("measuredPf").toString());
        double targetPf = Double.parseDouble(payload.get("targetPf").toString());
        double operatingHoursPerMonth = Double.parseDouble(payload.get("operatingHoursPerMonth").toString());
        String auditedBy = payload.getOrDefault("auditedBy", "Plant Engineer").toString();

        LoadAudit saved = tariffAuditService.calculateAndSaveAudit(
                auditMonth, totalActivePowerKw, measuredPf, targetPf, operatingHoursPerMonth
        );
        saved.setAuditedBy(auditedBy);
        saved.setRecordedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        LoadAudit updated = tariffAuditService.saveAudit(saved);

        System.out.println("[AUDIT SAVED] " + nowIst() + " | By: " + auditedBy + " | Month: " + auditMonth + " | PF: " + measuredPf + "->" + targetPf + " | Capacitor: " + updated.getRequiredCapacitorKvar() + " kVAR");
        return updated;
    }

    @DeleteMapping("/equipment/{id}")
    public void deleteEquipment(@PathVariable Integer id) {
        System.out.println("[EQUIPMENT DELETED] " + nowIst() + " | ID: " + id);
        tariffAuditService.deleteEquipment(id);
    }

    @DeleteMapping("/audits/{id}")
    public void deleteAudit(@PathVariable Integer id) {
        System.out.println("[AUDIT DELETED] " + nowIst() + " | ID: " + id);
        tariffAuditService.deleteAudit(id);
    }
}