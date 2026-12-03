package com.lubaki.account.service.impl;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lubaki.account.service.RecaptchaService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.List;

@Service
public class RecaptchaServiceImpl implements RecaptchaService {

    private static final Logger log = LoggerFactory.getLogger(RecaptchaServiceImpl.class);

    private static final String VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
    private static final String MSG_MISSING = "Vui lòng xác nhận bạn không phải người máy.";
    private static final String MSG_INVALID = "Xác nhận reCAPTCHA không hợp lệ hoặc đã hết hạn, vui lòng tick lại.";

    /** Kết quả Google trả về */
    record VerifyResponse(boolean success,
                          String hostname,
                          @JsonProperty("error-codes") List<String> errorCodes) {}

    private final boolean enabled;
    private final String secret;
    private final RestClient restClient;

    public RecaptchaServiceImpl(@Value("${recaptcha.enabled:true}") boolean enabled,
                                @Value("${recaptcha.secret:}") String secret) {
        this.enabled = enabled;
        this.secret = secret;

        // Google trả lời chậm thì báo lỗi sau 5 giây thay vì treo request đăng nhập
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(5));
        this.restClient = RestClient.builder().requestFactory(factory).build();

        if (!enabled) {
            log.warn("reCAPTCHA đang TẮT (recaptcha.enabled=false): đăng nhập, đăng ký, đổi thông tin không kiểm tra người máy.");
        }
    }

    @Override
    public void verify(String token) {
        if (!enabled) return;
        askGoogle(token);
    }

    /** Gửi token và secret lên Google, Google xác nhận thì cho qua, không thì báo lỗi 400 */
    private void askGoogle(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, MSG_MISSING);
        }

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("secret", secret);
        form.add("response", token);

        VerifyResponse result;
        try {
            result = restClient.post()
                    .uri(VERIFY_URL)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(VerifyResponse.class);
        } catch (RestClientException ex) {
            log.warn("Không gọi được Google reCAPTCHA: {}", ex.getMessage());
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Không kiểm tra được reCAPTCHA lúc này, vui lòng thử lại sau.");
        }

        if (result == null || !result.success()) {
            log.info("reCAPTCHA bị từ chối: {}", result == null ? "không có phản hồi" : result.errorCodes());
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, MSG_INVALID);
        }
    }

}
