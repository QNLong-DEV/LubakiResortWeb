package com.lubaki.voucher.service;

import com.lubaki.voucher.entity.Voucher;
import java.util.List;

public interface VoucherService {
    List<Voucher> getAvailableVouchers(Integer accountId);

}
