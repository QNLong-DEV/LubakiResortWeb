package com.lubaki.service;

import com.lubaki.dto.AccountResponse;
import com.lubaki.dto.ChangePasswordRequest;
import com.lubaki.dto.LoginRequest;
import com.lubaki.dto.RegisterRequest;

public interface AccountService {
    AccountResponse register(RegisterRequest request);
    AccountResponse login(LoginRequest request);
    void changePassword(Integer accountId, ChangePasswordRequest request);
    AccountResponse getById(Integer id);
}
