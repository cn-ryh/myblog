package com.blog.server.dto.request;

import jakarta.validation.constraints.NotBlank;

public class VisitorActionRequest {

    @NotBlank(message = "Visitor ID is required")
    private String visitorId;

    public String getVisitorId() { return visitorId; }
    public void setVisitorId(String visitorId) { this.visitorId = visitorId; }
}
