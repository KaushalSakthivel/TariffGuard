package com.tariffguard.backend.controller;

import com.tariffguard.backend.model.Equipment;
import com.tariffguard.backend.model.LoadAudit;
import com.tariffguard.backend.service.TariffAuditService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class TariffAuditController {

    private final TariffAuditService tariffAuditService;

    public TariffAuditController(TariffAuditService tariffAuditService) {
        this.tariffAuditService = tariffAuditService;
    }

    @GetMapping("/equipment")
    public List<Equipment> getAllEquipment() {
        return tariffAuditService.getAllEquipment();
    }

    @PostMapping("/equipment")
    public Equipment addEquipment(@RequestBody Equipment equipment) {
        return tariffAuditService.addEquipment(equipment);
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

        return tariffAuditService.calculateAndSaveAudit(
                auditMonth, totalActivePowerKw, measuredPf, targetPf, operatingHoursPerMonth
        );
    }
    @DeleteMapping("/equipment/{id}")
    public void deleteEquipment(@PathVariable Long id) {
        tariffAuditService.deleteEquipment(id);
    }

    @DeleteMapping("/audits/{id}")
    public void deleteAudit(@PathVariable Long id) {
        tariffAuditService.deleteAudit(id);
    }
}