package com.tariffguard.backend.repository;

import com.tariffguard.backend.model.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Integer> {
    List<Equipment> findByZoneName(String zoneName);
}