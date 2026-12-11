package com.teamforge.project;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JoinRequestRepository extends JpaRepository<JoinRequest, Long> {
    Optional<JoinRequest> findByProjectIdAndUserId(Long projectId, Long userId);
    List<JoinRequest> findByProjectIdOrderByIdDesc(Long projectId);
    List<JoinRequest> findByUserIdOrderByIdDesc(Long userId);
}
