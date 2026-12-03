package com.lubaki.voucher.service;

import com.lubaki.voucher.entity.Voucher;

import java.util.List;

public interface VoucherManagerService {

    List<Voucher> getAll();
    Voucher update(Integer id,Voucher v);
    Voucher getById(Integer id);
    Voucher save(Voucher v);
    boolean disable(Integer id);
}
