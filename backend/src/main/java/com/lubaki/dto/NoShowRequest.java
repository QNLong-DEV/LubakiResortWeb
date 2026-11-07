package com.lubaki.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NoShowRequest(
        @NotNull Integer cancelledBy,
        @Size(max = 500) String note
) {}
