
package com.assetmanagement.lifecycle.repository;

import com.assetmanagement.lifecycle.entity.Assignment;
import com.assetmanagement.lifecycle.entity.Asset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    List<Assignment> findByAsset(Asset asset);

    List<Assignment> findByReturnedDateIsNull();

    Optional<Assignment> findByAssetAndReturnedDateIsNull(Asset asset);

    List<Assignment> findByEmployeeId(Long employeeId);

    long countByReturnedDateIsNull();
}
