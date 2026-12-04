package com.lubaki.account.service.impl;


import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.entity.Account;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.account.service.AccountService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.UUID;
import com.lubaki.account.dto.AccountResponse;
import com.lubaki.account.dto.ChangePasswordRequest;
import com.lubaki.account.dto.LoginRequest;
import com.lubaki.account.dto.RegisterRequest;
import com.lubaki.account.dto.UploadProfileRequest;

@Service
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    /** Ảnh đại diện lưu ở {app.upload-dir}/avatars, phục vụ tại /uploads/avatars (UploadResourceConfig) */
    private static final String AVATAR_URL_PREFIX = "/uploads/avatars/";
    private final Path avatarDir;

    public AccountServiceImpl(AccountRepository accountRepository, PasswordEncoder passwordEncoder,
                              @Value("${app.upload-dir:uploads}") String uploadDir) {
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
        this.avatarDir = Path.of(uploadDir, "avatars").toAbsolutePath().normalize();
    }

    @Override
    @Transactional
    public AccountResponse register(RegisterRequest request) {
        return createAccountWithRole(request, AccountRole.CUSTOMER);
    }

    @Override
    @Transactional
    public AccountResponse createManagerAccount(RegisterRequest request) {
        return createAccountWithRole(request, AccountRole.MANAGER);
    }

    private AccountResponse createAccountWithRole(RegisterRequest request, AccountRole role) {
        if (accountRepository.existsByUserName(request.getUserName())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tên đăng nhập đã tồn tại: " + request.getUserName());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && accountRepository.existsByEmail(request.getEmail().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã được sử dụng: " + request.getEmail());
        }

        Account account = new Account();
        account.setUserName(request.getUserName().trim());
        // Mật khẩu được băm bằng BCryptPasswordEncoder trước khi lưu database
        account.setPassWord(passwordEncoder.encode(request.getPassWord()));
        account.setRole(role);
        account.setStatus(AccountStatus.ACTIVE);
        account.setFirstName(request.getFirstName());
        account.setLastName(request.getLastName());
        account.setPhone(request.getPhone());
        account.setEmail(request.getEmail() != null ? request.getEmail().trim() : null);
        account.setDateBorn(request.getDateBorn());
        account.setGender(request.getGender());

        Account saved = accountRepository.save(account);
        return AccountResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse login(LoginRequest request) {
        Account account = accountRepository.findByUserName(request.getUserName())
                .orElseThrow(() -> new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không chính xác"));

        // Sử dụng passwordEncoder.matches để kiểm tra mật khẩu đã băm
        if (!passwordEncoder.matches(request.getPassWord(), account.getPassWord())) {
            throw new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không chính xác");
        }

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new IllegalStateException("Tài khoản đang bị khóa hoặc ngưng hoạt động");
        }

        return AccountResponse.fromEntity(account);
    }

    @Override
    @Transactional
    public void changePassword(Integer accountId, ChangePasswordRequest request) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản với id: " + accountId));

        if (!passwordEncoder.matches(request.getOldPassword(), account.getPassWord())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không chính xác");
        }
        if (passwordEncoder.matches(request.getNewPassword(), account.getPassWord())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        // Băm mật khẩu mới bằng BCrypt trước khi cập nhật
        account.setPassWord(passwordEncoder.encode(request.getNewPassword()));
        accountRepository.save(account);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse getById(Integer id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản với id: " + id));
        return AccountResponse.fromEntity(account);
    }

    @Override
    @Transactional
    public AccountResponse updateProfile(Integer accountId, UploadProfileRequest request) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản với id: " + accountId));

        String email = request.getEmail().trim();

        // Chỉ báo trùng khi email đang thuộc về một tài khoản KHÁC.
        // Khách giữ nguyên email của mình thì vẫn lưu bình thường.
        accountRepository.findByEmail(email)
                .filter(other -> !other.getId().equals(accountId))
                .ifPresent(other -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã được sử dụng: " + email);
                });

        // Đổi tên đăng nhập: chỉ báo trùng khi tên đó đang thuộc về tài khoản KHÁC
        String userName = request.getUserName() == null ? null : request.getUserName().trim();
        if (userName != null && !userName.isEmpty() && !userName.equals(account.getUserName())) {
            accountRepository.findByUserName(userName)
                    .filter(other -> !other.getId().equals(accountId))
                    .ifPresent(other -> {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Tên đăng nhập đã được sử dụng: " + userName);
                    });
            account.setUserName(userName);
        }

        account.setFirstName(request.getFirstName().trim());
        account.setLastName(request.getLastName().trim());
        account.setPhone(blankToNull(request.getPhone()));
        account.setEmail(email);
        account.setDateBorn(request.getDateBorn());
        account.setGender(request.getGender());

        // Hai người đổi cùng lúc sang một tên / email: ràng buộc UNIQUE trong DB chặn lại, báo 409 thay vì lỗi 500
        try {
            Account saved = accountRepository.saveAndFlush(account);
            return AccountResponse.fromEntity(saved);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tên đăng nhập hoặc email đã được sử dụng");
        }
    }

    @Override
    @Transactional
    public AccountResponse updateAvatar(Integer accountId, MultipartFile file) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản với id: " + accountId));

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn ảnh đại diện");
        }
        // Xác định loại ảnh theo nội dung file, không tin phần đuôi hay Content-Type trình duyệt gửi lên
        String extension = detectImageExtension(file);
        if (extension == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ảnh đại diện chỉ nhận định dạng JPG, PNG hoặc WEBP");
        }

        String fileName = accountId + "-" + UUID.randomUUID() + "." + extension;
        try {
            Files.createDirectories(avatarDir);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, avatarDir.resolve(fileName));
            }
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không lưu được ảnh, vui lòng thử lại", e);
        }

        String oldAvatarUrl = account.getAvatarUrl();
        account.setAvatarUrl(AVATAR_URL_PREFIX + fileName);
        Account saved = accountRepository.save(account);
        deleteOldAvatar(oldAvatarUrl);
        return AccountResponse.fromEntity(saved);
    }

    /** Đọc vài byte đầu (magic number): JPG FF D8 FF, PNG 89 50 4E 47, WEBP "RIFF....WEBP" */
    private static String detectImageExtension(MultipartFile file) {
        byte[] head;
        try (InputStream in = file.getInputStream()) {
            head = in.readNBytes(12);
        } catch (IOException e) {
            return null;
        }
        if (head.length >= 3 && (head[0] & 0xFF) == 0xFF && (head[1] & 0xFF) == 0xD8 && (head[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (head.length >= 4 && (head[0] & 0xFF) == 0x89 && head[1] == 'P' && head[2] == 'N' && head[3] == 'G') {
            return "png";
        }
        if (head.length >= 12 && new String(Arrays.copyOfRange(head, 0, 4)).equals("RIFF")
                && new String(Arrays.copyOfRange(head, 8, 12)).equals("WEBP")) {
            return "webp";
        }
        return null;
    }

    /** Xóa file ảnh cũ sau khi đã lưu ảnh mới; chỉ xóa file nằm trong thư mục avatars */
    private void deleteOldAvatar(String oldAvatarUrl) {
        if (oldAvatarUrl == null || !oldAvatarUrl.startsWith(AVATAR_URL_PREFIX)) {
            return;
        }
        Path oldFile = avatarDir.resolve(oldAvatarUrl.substring(AVATAR_URL_PREFIX.length())).normalize();
        if (!oldFile.startsWith(avatarDir)) {
            return;
        }
        try {
            Files.deleteIfExists(oldFile);
        } catch (IOException ignored) {
            // Không xóa được file cũ thì chỉ để lại file thừa, không ảnh hưởng tài khoản
        }
    }

    // Chuỗi rỗng hoặc toàn khoảng trắng thì lưu NULL, tránh lưu "" vào database
    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

}
