package com.assetmanagement.lifecycle.repository;

import com.assetmanagement.lifecycle.entity.AssetEvent;
import com.assetmanagement.lifecycle.entity.Asset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssetEventRepository extends JpaRepository<AssetEvent, Long> {

    List<AssetEvent> findByAssetOrderByCreatedAtDesc(Asset asset);
}