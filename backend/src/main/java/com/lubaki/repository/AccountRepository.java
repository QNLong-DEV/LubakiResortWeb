package com.lubaki.repository;

import com.lubaki.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Integer> {
    Optional<Account> findByUserName(String userName);
    Optional<Account> findByEmail(String email);
    boolean existsByUserName(String userName);
    boolean existsByEmail(String email);
}
