import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import '../styles/RecaptchaBox.css';

/*
 * Ô "Tôi không phải người máy" (Google reCAPTCHA v2).
 * - Tick xong, Google trả token -> gọi onChange(token). Token hết hạn (~2 phút) hoặc bị reset -> onChange(null).
 * - Mỗi token chỉ dùng được 1 lần: sau mỗi lần gửi form, cha gọi ref.current.reset() để khách tick lại.
 * Site key lấy từ VITE_RECAPTCHA_SITE_KEY, chưa có thì dùng khóa THỬ NGHIỆM công khai của Google (luôn qua).
 */
const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';
const SCRIPT_URL = 'https://www.google.com/recaptcha/api.js?onload=__lubakiRecaptchaLoaded&render=explicit&hl=vi';

// Nạp script Google một lần cho cả trang, các ô reCAPTCHA dùng chung
let scriptPromise = null;
const loadRecaptcha = () => {
    if (window.grecaptcha?.render) return Promise.resolve(window.grecaptcha);
    if (!scriptPromise) {
        scriptPromise = new Promise((resolve, reject) => {
            window.__lubakiRecaptchaLoaded = () => resolve(window.grecaptcha);
            const script = document.createElement('script');
            script.src = SCRIPT_URL;
            script.async = true;
            script.defer = true;
            script.onerror = () => {
                scriptPromise = null; // lần sau thử nạp lại
                reject(new Error('Không tải được reCAPTCHA'));
            };
            document.head.appendChild(script);
        });
    }
    return scriptPromise;
};

const RecaptchaBox = forwardRef(({ onChange, className = '' }, ref) => {
    const containerRef = useRef(null);
    const widgetIdRef = useRef(null);
    const onChangeRef = useRef(onChange);
    const [loadError, setLoadError] = useState('');

    // Luôn gọi onChange mới nhất mà không phải vẽ lại ô reCAPTCHA
    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useImperativeHandle(ref, () => ({
        reset: () => {
            if (widgetIdRef.current !== null) window.grecaptcha?.reset(widgetIdRef.current);
            onChangeRef.current?.(null);
        },
    }), []);

    useEffect(() => {
        let cancelled = false;
        // Tạo một div con riêng cho mỗi lần gắn: Google không cho vẽ 2 lần vào cùng một phần tử (StrictMode gắn 2 lần)
        const holder = document.createElement('div');
        containerRef.current?.appendChild(holder);

        loadRecaptcha()
            .then((grecaptcha) => {
                if (cancelled) return;
                widgetIdRef.current = grecaptcha.render(holder, {
                    sitekey: SITE_KEY,
                    theme: 'dark',
                    callback: (token) => onChangeRef.current?.(token),
                    'expired-callback': () => onChangeRef.current?.(null),
                    'error-callback': () => onChangeRef.current?.(null),
                });
            })
            .catch(() => {
                if (!cancelled) setLoadError('Không tải được ô xác nhận reCAPTCHA. Kiểm tra mạng rồi tải lại trang.');
            });

        return () => {
            cancelled = true;
            widgetIdRef.current = null;
            holder.remove();
        };
    }, []);

    return (
        <div className={`recaptcha-widget ${className}`}>
            <div ref={containerRef} />
            {loadError && <span className="recaptcha-load-error" role="alert">{loadError}</span>}
        </div>
    );
});

RecaptchaBox.displayName = 'RecaptchaBox';

export default RecaptchaBox;
