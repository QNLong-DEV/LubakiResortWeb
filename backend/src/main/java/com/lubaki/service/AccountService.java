package com.lubaki.service;

import com.lubaki.dto.*;
import org.springframework.web.multipart.MultipartFile;


public interface AccountService {
    AccountResponse register(RegisterRequest request);
    AccountResponse login(LoginRequest request);
    void changePassword(Integer accountId, ChangePasswordRequest request);
    AccountResponse getById(Integer id);
    AccountResponse updateProfile(Integer id, UploadProfileRequest uploadProfileRequest);
    AccountResponse updateAvatar(Integer id, MultipartFile file);
}
