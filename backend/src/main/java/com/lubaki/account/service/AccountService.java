package com.lubaki.account.service;


import org.springframework.web.multipart.MultipartFile;
import com.lubaki.account.dto.AccountResponse;
import com.lubaki.account.dto.ChangePasswordRequest;
import com.lubaki.account.dto.LoginRequest;
import com.lubaki.account.dto.RegisterRequest;
import com.lubaki.account.dto.UploadProfileRequest;


public interface AccountService {
    AccountResponse register(RegisterRequest request);
    AccountResponse createManagerAccount(RegisterRequest request);
    AccountResponse login(LoginRequest request);
    void changePassword(Integer accountId, ChangePasswordRequest request);
    AccountResponse getById(Integer id);
    AccountResponse updateProfile(Integer id, UploadProfileRequest uploadProfileRequest);
    AccountResponse updateAvatar(Integer id, MultipartFile file);
}
