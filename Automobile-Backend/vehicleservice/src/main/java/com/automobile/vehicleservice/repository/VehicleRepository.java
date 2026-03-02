package com.automobile.vehicleservice.repository;

import com.automobile.vehicleservice.model.FuelType;
import com.automobile.vehicleservice.model.TransmissionType;
import com.automobile.vehicleservice.model.Vehicle;
import com.automobile.vehicleservice.model.VehicleStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    Optional<Vehicle> findByVin(String vin);

    boolean existsByVin(String vin);

    List<Vehicle> findByStatus(VehicleStatus status);

    List<Vehicle> findByMakeIgnoreCase(String make);

    List<Vehicle> findByMakeIgnoreCaseAndModelIgnoreCase(String make, String model);

    List<Vehicle> findByYear(Integer year);

    List<Vehicle> findByFuelType(FuelType fuelType);

    List<Vehicle> findByTransmission(TransmissionType transmission);

    List<Vehicle> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);

    // Full-text search across make, model, description, body type
    @Query("SELECT v FROM Vehicle v WHERE " +
            "LOWER(v.make) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(v.model) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(v.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(v.bodyType) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(v.color) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Vehicle> searchVehicles(@Param("keyword") String keyword, Pageable pageable);

    // Filter with multiple optional criteria
    @Query("SELECT v FROM Vehicle v WHERE " +
            "(:make IS NULL OR LOWER(v.make) = LOWER(:make)) AND " +
            "(:model IS NULL OR LOWER(v.model) = LOWER(:model)) AND " +
            "(:minPrice IS NULL OR v.price >= :minPrice) AND " +
            "(:maxPrice IS NULL OR v.price <= :maxPrice) AND " +
            "(:fuelType IS NULL OR v.fuelType = :fuelType) AND " +
            "(:transmission IS NULL OR v.transmission = :transmission) AND " +
            "(:status IS NULL OR v.status = :status) AND " +
            "(:year IS NULL OR v.year = :year)")
    Page<Vehicle> filterVehicles(
            @Param("make") String make,
            @Param("model") String model,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("fuelType") FuelType fuelType,
            @Param("transmission") TransmissionType transmission,
            @Param("status") VehicleStatus status,
            @Param("year") Integer year,
            Pageable pageable);

    Page<Vehicle> findByStatus(VehicleStatus status, Pageable pageable);
}