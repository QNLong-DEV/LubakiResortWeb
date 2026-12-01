package com.lubaki.security;

import com.lubaki.entity.Account;
import com.lubaki.enums.AccountRole;
import com.lubaki.enums.AccountStatus;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Getter
public class CustomUserDetails implements UserDetails {

    private final Account account;
    private final Integer accountId;
    private final String username;
    private final String password;
    private final AccountRole role;
    private final boolean enabled;
    private final Collection<? extends GrantedAuthority> authorities;

    public CustomUserDetails(Account account) {
        this.account = account;
        this.accountId = account.getId();
        this.username = account.getUserName();
        this.password = account.getPassWord();
        this.role = account.getRole();
        this.enabled = account.getStatus() == AccountStatus.ACTIVE;
        this.authorities = List.of(new SimpleGrantedAuthority("ROLE_" + account.getRole().name()));
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return enabled;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}