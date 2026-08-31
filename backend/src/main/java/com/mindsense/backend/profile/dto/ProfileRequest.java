package com.mindsense.backend.profile.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class ProfileRequest {

    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private String gender;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String bio;
    private Boolean emergencyContactAlertEnabled;
    private Boolean emailNotificationsEnabled;
}
