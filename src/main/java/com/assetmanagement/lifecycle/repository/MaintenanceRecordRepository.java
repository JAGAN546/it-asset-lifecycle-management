
package com.assetmanagement.lifecycle.repository;

import com.assetmanagement.lifecycle.entity.MaintenanceRecord;
import com.assetmanagement.lifecycle.entity.Asset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaintenanceRecordRepository
        extends JpaRepository<MaintenanceRecord, Long> {

    List<MaintenanceRecord> findByAsset(Asset asset);

    List<MaintenanceRecord> findByRepairStatus(String repairStatus);

    long countByRepairStatus(String repairStatus);
}
