
package com.assetmanagement.lifecycle.dto;

public record EmployeeResponse(
        Long id,
        String employeeCode,
        String name,
        String email,
        String department,
        String designation,
        Boolean isActive
) {
}
