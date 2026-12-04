package com.lubaki.service.service;

import com.lubaki.service.dto.CustomerServiceResponse;

import java.util.List;

/** Danh mục dịch vụ dành cho khách hàng. */
public interface ServiceCatalogService {

    /** Dịch vụ đang hoạt động (ACTIVE), sắp theo loại dịch vụ rồi theo tên. typeId = null: lấy tất cả loại. */
    List<CustomerServiceResponse> getActiveServices(Integer typeId);
}
