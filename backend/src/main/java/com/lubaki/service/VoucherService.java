package com.lubaki.service;

import com.lubaki.entity.Voucher;
import java.util.List;

public interface VoucherService {
    List<Voucher> getAvailableVouchers(Integer accountId);

}
