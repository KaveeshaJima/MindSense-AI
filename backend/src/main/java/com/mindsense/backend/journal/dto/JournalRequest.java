package com.mindsense.backend.journal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class JournalRequest {

    @NotBlank(message = "Journal content cannot be empty")
    @Size(min = 10, message = "Please write at least 10 characters")
    private String content;
}