package com.lubaki.account.dto;

import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.enums.Gender;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class AccountResponse {

    private Integer accountID;
    private String userName;
    private AccountRole role;
    private AccountStatus status;
    private String firstName;
    private String lastName;
    private String phone;
    private String email;
    private LocalDate dateBorn;
    private Gender gender;
    private String avatarUrl;
    private LocalDateTime createdAt;
    private String accessToken;
    private String tokenType;
    private Long expiresIn;

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public Long getExpiresIn() { return expiresIn; }
    public void setExpiresIn(Long expiresIn) { this.expiresIn = expiresIn; }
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
        response.setAvatarUrl(account.getAvatarUrl());
        response.setCreatedAt(account.getCreatedAt());
        return response;
    }

    public Integer getAccountID() { return accountID; }
    public void setAccountID(Integer accountID) { this.accountID = accountID; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public AccountRole getRole() { return role; }
    public void setRole(AccountRole role) { this.role = role; }

    public AccountStatus getStatus() { return status; }
    public void setStatus(AccountStatus status) { this.status = status; }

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

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
