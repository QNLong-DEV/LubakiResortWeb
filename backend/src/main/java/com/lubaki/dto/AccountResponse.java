package com.lubaki.dto;

import com.lubaki.entity.Account;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class AccountResponse {

    private Integer accountID;
    private String userName;
    private String role;
    private String status;
    private String firstName;
    private String lastName;
    private String phone;
    private String email;
    private LocalDate dateBorn;
    private String gender;
    private LocalDateTime createdAt;

    public AccountResponse() {}

    public static AccountResponse fromEntity(Account account) {
        if (account == null) {
            return null;
        }
        AccountResponse response = new AccountResponse();
        response.setAccountID(account.getId());
        response.setUserName(account.getUserName());
        response.setRole(account.getRole());
        response.setStatus(account.getStatus());
        response.setFirstName(account.getFirstName());
        response.setLastName(account.getLastName());
        response.setPhone(account.getPhone());
        response.setEmail(account.getEmail());
        response.setDateBorn(account.getDateBorn());
        response.setGender(account.getGender());
        response.setCreatedAt(account.getCreatedAt());
        return response;
    }

    public Integer getAccountID() { return accountID; }
    public void setAccountID(Integer accountID) { this.accountID = accountID; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public LocalDate getDateBorn() { return dateBorn; }
    public void setDateBorn(LocalDate dateBorn) { this.dateBorn = dateBorn; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
