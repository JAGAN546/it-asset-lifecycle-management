
package com.assetmanagement.lifecycle.repository;

import com.assetmanagement.lifecycle.entity.Asset;
import org.springframework.data.jpa.repository.JpaRepository;

import com.assetmanagement.lifecycle.enums.AssetStatus;

import java.util.Optional;

public interface AssetRepository extends JpaRepository<Asset, Long> {

    Optional<Asset> findByAssetCode(String assetCode);

    boolean existsByAssetCode(String assetCode);

    boolean existsBySerialNumber(String serialNumber);

    long countByStatus(AssetStatus status);
}
